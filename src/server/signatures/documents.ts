import { createHash } from "node:crypto";
import fs from "node:fs";
import { PDFDocument, PDFTextField, rgb, StandardFonts } from "pdf-lib";
import { ContentType } from "@/utils/contentTypes";
import { getPresignedGetUrl, getPresignedPutUrl } from "@/server/s3/s3";

export const sha256 = (value: Uint8Array | string) =>
  createHash("sha256").update(value).digest("hex");

export const uploadPdf = async (organizationId: string, folder: string, bytes: Uint8Array) => {
  const { key, url } = await getPresignedPutUrl({ organizationId, folder, mime: ContentType.PDF });
  const body = new Uint8Array(bytes.byteLength);
  body.set(bytes);
  const response = await fetch(url, { method: "PUT", headers: { "Content-Type": ContentType.PDF }, body: body.buffer });
  if (!response.ok) throw new Error("PDF konnte nicht gespeichert werden");
  return { key, hash: sha256(bytes) };
};

export const downloadBytes = async (key: string) => {
  const response = await fetch(await getPresignedGetUrl({ key }));
  if (!response.ok) throw new Error("Dokument konnte nicht geladen werden");
  return new Uint8Array(await response.arrayBuffer());
};

export const createHealthDraft = async ({ name, dateOfBirth, street, city }: {
  name: string; dateOfBirth: string; street: string; city: string;
}) => {
  const file = fs.readFileSync("public/forms/M3_002_17_Merkblatt_Gesundheitszustand_Seite_2.pdf");
  const bytes = new Uint8Array(file.byteLength);
  bytes.set(file);
  const pdf = await PDFDocument.load(bytes);
  const form = pdf.getForm();
  try {
    form.removeField(form.getButton("Löschen"));
  } catch {
    // Older or adjusted template variants may not contain the reset button.
  }
  (form.getField("Vor und Zuname") as PDFTextField).setText(name);
  (form.getField("Geburtsdatum") as PDFTextField).setText(dateOfBirth);
  (form.getField("Straße und Hausnummer") as PDFTextField).setText(street);
  (form.getField("Postleitzahl und Wohnor t") as PDFTextField).setText(city);
  form.flatten();
  const page = pdf.getPages()[0]!;
  page.drawRectangle({ x: 344, y: 793, width: 107, height: 23, color: rgb(1, 1, 1) });
  return pdf.save();
};

const dataUrlBytes = (dataUrl: string) => Uint8Array.from(Buffer.from(dataUrl.split(",")[1] ?? "", "base64"));

const drawSignature = async (pdf: PDFDocument, dataUrl: string, box: { x: number; y: number; width: number; height: number }) => {
  const image = await pdf.embedPng(dataUrlBytes(dataUrl));
  const scale = Math.min(box.width / image.width, box.height / image.height);
  pdf.getPages()[0]!.drawImage(image, {
    x: box.x + (box.width - image.width * scale) / 2,
    y: box.y + (box.height - image.height * scale) / 2,
    width: image.width * scale,
    height: image.height * scale,
  });
};

export const bakeSignedDocuments = async ({ startBytes, healthBytes, athleteSignature, guardianSignature, signerDate, restrictions }: {
  startBytes: Uint8Array; healthBytes: Uint8Array; athleteSignature: string; guardianSignature?: string;
  signerDate: string; restrictions: string | null;
}) => {
  const start = await PDFDocument.load(startBytes);
  const font = await start.embedFont(StandardFonts.Helvetica);
  const startPage = start.getPages()[0]!;
  // The template already renders the selected "Tauglich" radio option. Only
  // add the date above its existing form-field line.
  startPage.drawText(signerDate, { x: 435, y: 386, size: 9, font });

  // Both signature lines start with the signing date, followed by the drawn
  // signature. Keep the images above the labels printed below the line.
  startPage.drawText(signerDate, { x: 32, y: 82, size: 9, font });
  await drawSignature(start, athleteSignature, { x: 92, y: 80, width: 183, height: 54 });
  if (guardianSignature) {
    startPage.drawText(signerDate, { x: 300, y: 82, size: 9, font });
    await drawSignature(start, guardianSignature, { x: 360, y: 80, width: 195, height: 54 });
  }

  const health = await PDFDocument.load(healthBytes);
  const healthPage = health.getPages()[0]!;
  const healthFont = await health.embedFont(StandardFonts.Helvetica);
  healthPage.drawText("X", { x: 62, y: restrictions ? 531 : 550, size: 13, font: healthFont });
  if (restrictions) healthPage.drawText(restrictions.slice(0, 170), { x: 63, y: 505, size: 8, maxWidth: 500, lineHeight: 10, font: healthFont });
  healthPage.drawText(signerDate, { x: 61, y: 64, size: 8, font: healthFont });
  await drawSignature(health, athleteSignature, { x: 240, y: 49, width: 155, height: 42 });
  if (guardianSignature) await drawSignature(health, guardianSignature, { x: 410, y: 49, width: 145, height: 42 });
  return { start: await start.save(), health: await health.save() };
};

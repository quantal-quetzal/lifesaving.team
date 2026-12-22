import { PDFDocument, PDFDropdown, PDFRadioGroup, PDFTextField } from "pdf-lib";
import type { Organization } from "@/features/organizations/model";
import type { Athlete, AthleteCertificate } from "./model";
import type { StartAuthorizationCertificate } from "./startAuthorization";

export type StartAuthorizationPdfInput = {
  athlete: Athlete;
  organization: Organization;
  year: number;
  qualifyingCertificate: StartAuthorizationCertificate;
};

export type StartAuthorizationPdfFields = {
  name: string;
  street: string;
  district: string;
  organization: string;
  year: string;
  postalCode: string;
  city: string;
  dateOfBirth: string;
  entryDate: string;
  badgeType: string;
  badgeDate: string;
  combinedExerciseDate: string;
  landesverband: string;
};

export function getStartAuthorizationPdfFields({
  athlete,
  organization,
  year,
  qualifyingCertificate,
}: StartAuthorizationPdfInput): StartAuthorizationPdfFields {
  const certificate = qualifyingCertificate.certificate;
  return {
    name: athlete.name,
    street: [athlete.address?.addressLine1, athlete.address?.addressLine2]
      .filter(Boolean)
      .join(", "),
    district: organization.bezirk,
    organization: organization.gliederung,
    year: String(year),
    postalCode: athlete.address?.zipCode ?? "",
    city: [athlete.address?.city, athlete.address?.country]
      .filter(Boolean)
      .join(", "),
    dateOfBirth: formatGermanDate(athlete.dateOfBirth),
    entryDate: formatGermanDate(athlete.organizationEntryDate),
    badgeType: getPdfBadgeType(certificate),
    badgeDate: formatGermanDate(certificate.date),
    combinedExerciseDate: formatGermanDate(
      qualifyingCertificate.combinedExercise?.date ?? null,
    ),
    landesverband: organization.landesverband,
  };
}

export async function createStartAuthorizationPdf(
  templateBytes: Uint8Array,
  input: StartAuthorizationPdfInput,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(templateBytes);
  const form = pdf.getForm();
  const values = getStartAuthorizationPdfFields(input);
  const textValues: Record<string, string> = {
    Name: values.name,
    Straße: values.street,
    Bezirk: values.district,
    Gliederung: values.organization,
    Wettkampfjahr: values.year,
    Vorname: "",
    PLZ: values.postalCode,
    Ort: values.city,
    "geb. am_af_date": values.dateOfBirth,
    Eintritt_af_date: values.entryDate,
    "abgelegt am_af_date": values.badgeDate,
    "Kombinierte Übung am_af_date": values.combinedExerciseDate,
    "Datum der Untersuchung / Erklärung_af_date": "",
  };

  for (const [fieldName, value] of Object.entries(textValues)) {
    const field = form.getField(fieldName);
    if (field instanceof PDFTextField && value) field.setText(value);
  }

  const badgeField = form.getField("Abzeichen");
  if (badgeField instanceof PDFRadioGroup) badgeField.select(values.badgeType);

  const healthField = form.getField("Tauglich");
  if (healthField instanceof PDFRadioGroup) healthField.select("ja");

  const federationField = form.getField("Landesverband");
  if (federationField instanceof PDFDropdown) {
    federationField.select(values.landesverband);
  }

  form.flatten();
  if (input.athlete.passportPhotoUrl && input.athlete.passportPhotoMimeType) {
    const response = await fetch(input.athlete.passportPhotoUrl);
    if (!response.ok) throw new Error("Passfoto konnte nicht geladen werden.");
    const imageBytes = new Uint8Array(await response.arrayBuffer());
    const image =
      input.athlete.passportPhotoMimeType === "image/jpeg"
        ? await pdf.embedJpg(imageBytes)
        : await pdf.embedPng(imageBytes);
    const page = pdf.getPages()[0];
    const box = {
      x: page.getWidth() - 138,
      y: page.getHeight() - 250,
      width: 120,
      height: 160,
    };
    const scale = Math.min(box.width / image.width, box.height / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    page.drawImage(image, {
      x: box.x + (box.width - width) / 2,
      y: box.y + (box.height - height) / 2,
      width,
      height,
    });
  }
  return pdf.save();
}

export async function createCombinedStartAuthorizationPdf(
  templateBytes: Uint8Array,
  inputs: StartAuthorizationPdfInput[],
): Promise<Uint8Array> {
  if (!inputs.length)
    throw new Error("Mindestens eine Athletenauswahl ist nötig.");

  const combinedPdf = await PDFDocument.create();
  for (const input of inputs) {
    const singlePdfBytes = await createStartAuthorizationPdf(
      templateBytes,
      input,
    );
    const singlePdf = await PDFDocument.load(singlePdfBytes);
    const pages = await combinedPdf.copyPages(
      singlePdf,
      singlePdf.getPageIndices(),
    );
    pages.forEach((page) => combinedPdf.addPage(page));
  }
  return combinedPdf.save();
}

function getPdfBadgeType(certificate: AthleteCertificate): string {
  if (certificate.type === "DRSA Silber Kombi") return "DRSA Silber";
  if (certificate.type === "DRSA Gold Kombi") return "DRSA Gold";
  return certificate.type;
}

function formatGermanDate(value: string | null): string {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

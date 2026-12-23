import {
  PDFDocument,
  PDFDropdown,
  PDFRadioGroup,
  PDFTextField,
  rgb,
  StandardFonts,
} from "pdf-lib";
import type { Organization } from "@/features/organizations/model";
import type { Athlete, AthleteCertificate } from "./model";
import type { AthleteHealthDeclaration } from "./healthDeclarationModel";
import {
  getStartAuthorizationProfileChecks,
  type StartAuthorizationCertificate,
} from "./startAuthorization";

export type StartAuthorizationPdfInput = {
  athlete: Athlete;
  organization: Organization;
  year: number;
  qualifyingCertificate: StartAuthorizationCertificate;
  healthDeclarationValid: boolean;
  healthDeclaration?: Pick<
    AthleteHealthDeclaration,
    "fileUrl" | "fileName" | "mimeType" | "signedAt"
  >;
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
  healthDeclarationDate: string;
  landesverband: string;
};

export function getStartAuthorizationPdfFields(
  input: StartAuthorizationPdfInput,
): StartAuthorizationPdfFields {
  const { athlete, organization, year, qualifyingCertificate } = input;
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
    healthDeclarationDate: formatGermanDate(
      input.healthDeclaration?.signedAt ?? null,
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
    "Datum der Untersuchung / Erklärung_af_date": values.healthDeclarationDate,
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
  if (input.healthDeclaration) {
    await appendHealthDeclaration(pdf, input.healthDeclaration);
  }
  return pdf.save();
}

async function appendHealthDeclaration(
  target: PDFDocument,
  declaration: NonNullable<StartAuthorizationPdfInput["healthDeclaration"]>,
) {
  const response = await fetch(declaration.fileUrl);
  if (!response.ok) {
    throw new Error("Gesundheitsdeklaration konnte nicht geladen werden.");
  }
  const bytes = new Uint8Array(await response.arrayBuffer());

  if (declaration.mimeType === "application/pdf") {
    const source = await PDFDocument.load(bytes);
    const pages = await target.copyPages(source, source.getPageIndices());
    pages.forEach((page) => target.addPage(page));
    return;
  }

  const image =
    declaration.mimeType === "image/jpeg"
      ? await target.embedJpg(bytes)
      : await target.embedPng(bytes);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const scale = Math.min(pageWidth / image.width, pageHeight / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  const page = target.addPage([pageWidth, pageHeight]);
  page.drawImage(image, {
    x: (pageWidth - width) / 2,
    y: (pageHeight - height) / 2,
    width,
    height,
  });
}

export async function createCombinedStartAuthorizationPdf(
  templateBytes: Uint8Array,
  inputs: StartAuthorizationPdfInput[],
  title: string,
): Promise<Uint8Array> {
  if (!inputs.length)
    throw new Error("Mindestens eine Athletenauswahl ist nötig.");

  const combinedPdf = await PDFDocument.create();
  await addStartAuthorizationCoverPages(combinedPdf, title, inputs);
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

export async function addStartAuthorizationCoverPages(
  target: PDFDocument,
  title: string,
  inputs: StartAuthorizationPdfInput[],
) {
  if (!inputs.length)
    throw new Error("Deckblatt benötigt mindestens eine Person.");

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 36;
  const titleY = 796;
  const tableTop = 746;
  const headerHeight = 42;
  const rowHeight = 24;
  const rowsPerPage = 27;
  const pageCount = Math.ceil(inputs.length / rowsPerPage);
  const font = await target.embedFont(StandardFonts.Helvetica);
  const boldFont = await target.embedFont(StandardFonts.HelveticaBold);
  const columns = [
    { key: "name", label: "Name", width: 165 },
    { key: "dateOfBirth", label: "Geburtsdatum", width: 72 },
    { key: "entryDate", label: "Eintritt", width: 55 },
    { key: "address", label: "Adresse", width: 55 },
    { key: "photo", label: "Foto", width: 48 },
    { key: "certificate", label: "Abzeichen", width: 63 },
    { key: "health", label: "Gesundheit", width: 65 },
  ] as const;
  const tableWidth = columns.reduce((total, column) => total + column.width, 0);

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
    const page = target.addPage([pageWidth, pageHeight]);
    const pageInputs = inputs.slice(
      pageIndex * rowsPerPage,
      (pageIndex + 1) * rowsPerPage,
    );
    page.drawText("Startberechtigungen", {
      x: margin,
      y: titleY,
      size: 18,
      font: boldFont,
      color: rgb(0.05, 0.05, 0.04),
    });
    page.drawText(
      truncateText(title.replace(/\s+/g, " ").trim(), font, 10, tableWidth),
      {
        x: margin,
        y: titleY - 20,
        size: 10,
        font,
        color: rgb(0.2, 0.2, 0.18),
      },
    );
    page.drawText(
      `${inputs.length} ${inputs.length === 1 ? "Person" : "Personen"}`,
      {
        x: margin,
        y: titleY - 36,
        size: 9,
        font,
        color: rgb(0.2, 0.2, 0.18),
      },
    );
    if (pageCount > 1) {
      const pageLabel = `${pageIndex + 1} / ${pageCount}`;
      page.drawText(pageLabel, {
        x: pageWidth - margin - font.widthOfTextAtSize(pageLabel, 9),
        y: titleY,
        size: 9,
        font,
      });
    }

    const tableBottom = tableTop - headerHeight - pageInputs.length * rowHeight;
    page.drawRectangle({
      x: margin,
      y: tableTop - headerHeight,
      width: tableWidth,
      height: headerHeight,
      color: rgb(0.89, 0.96, 0.48),
    });
    let columnX = margin;
    for (const column of columns) {
      page.drawLine({
        start: { x: columnX, y: tableBottom },
        end: { x: columnX, y: tableTop },
        thickness: 0.5,
        color: rgb(0.1, 0.1, 0.08),
      });
      drawCenteredText(
        page,
        column.label,
        columnX,
        tableTop - headerHeight / 2 - 3,
        column.width,
        8,
        boldFont,
      );
      columnX += column.width;
    }
    page.drawLine({
      start: { x: columnX, y: tableBottom },
      end: { x: columnX, y: tableTop },
      thickness: 0.5,
      color: rgb(0.1, 0.1, 0.08),
    });
    for (let rowIndex = 0; rowIndex <= pageInputs.length; rowIndex++) {
      const y = tableTop - headerHeight - rowIndex * rowHeight;
      page.drawLine({
        start: { x: margin, y },
        end: { x: margin + tableWidth, y },
        thickness: 0.5,
        color: rgb(0.1, 0.1, 0.08),
      });
    }

    pageInputs.forEach((input, rowIndex) => {
      const rowTop = tableTop - headerHeight - rowIndex * rowHeight;
      const textY = rowTop - 16;
      const profileChecks = getStartAuthorizationProfileChecks(
        input.athlete.address,
        input.athlete.organizationEntryDate,
      );
      const values = [
        input.athlete.name,
        formatGermanDate(input.athlete.dateOfBirth) || "–",
      ];
      let x = margin;
      for (let index = 0; index < values.length; index++) {
        const column = columns[index];
        page.drawText(
          truncateText(
            values[index],
            index === 0 ? boldFont : font,
            8,
            column.width - 8,
          ),
          {
            x: x + 4,
            y: textY,
            size: 8,
            font: index === 0 ? boldFont : font,
          },
        );
        x += column.width;
      }

      const checks = [
        profileChecks.organizationEntryDateSet,
        profileChecks.addressComplete,
        Boolean(input.athlete.passportPhotoUrl),
        Boolean(input.qualifyingCertificate),
        input.healthDeclarationValid,
      ];
      checks.forEach((checked, index) => {
        const column = columns[index + 2];
        const boxSize = 9;
        const boxX = x + (column.width - boxSize) / 2;
        const boxY = rowTop - 17;
        page.drawRectangle({
          x: boxX,
          y: boxY,
          width: boxSize,
          height: boxSize,
          color: rgb(1, 1, 1),
          borderColor: rgb(0.1, 0.1, 0.08),
          borderWidth: 0.6,
        });
        if (checked) {
          page.drawLine({
            start: { x: boxX + 1, y: boxY + 1 },
            end: { x: boxX + boxSize - 1, y: boxY + boxSize - 1 },
            thickness: 1,
          });
          page.drawLine({
            start: { x: boxX + 1, y: boxY + boxSize - 1 },
            end: { x: boxX + boxSize - 1, y: boxY + 1 },
            thickness: 1,
          });
        }
        x += column.width;
      });
    });
  }
}

function drawCenteredText(
  page: ReturnType<PDFDocument["addPage"]>,
  text: string,
  x: number,
  y: number,
  width: number,
  size: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
) {
  page.drawText(text, {
    x: x + (width - font.widthOfTextAtSize(text, size)) / 2,
    y,
    size,
    font,
  });
}

function truncateText(
  text: string,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  size: number,
  maxWidth: number,
) {
  let truncated = text;
  while (
    truncated.length &&
    font.widthOfTextAtSize(`${truncated}...`, size) > maxWidth
  ) {
    truncated = truncated.slice(0, -1);
  }
  return truncated.length < text.length ? `${truncated}...` : text;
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

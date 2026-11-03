import { StartberechtigungCertificateType } from "@/utils/athletes";
import { Landesverband } from "@/utils/landesverband";
import * as fs from "fs";
import Jimp from "jimp";
import {
  ColorTypes,
  degrees,
  PDFDocument,
  PDFDropdown,
  PDFRadioGroup,
  PDFTextField,
  rgb,
  StandardFonts,
} from "pdf-lib";
import { getPresignedGetUrl } from "../s3/s3";

export type PdfFieldValues = {
  Name: string;
  Straße: string;
  Bezirk: string;
  Gliederung: string;
  Wettkampfjahr: string;
  Vorname: string;
  PLZ: string;
  Ort: string;
  "geb. am_af_date": string;
  Foto_af_image: string;
  "abgelegt am_af_date"?: string;
  Eintritt_af_date: string;
  "Kombinierte Übung am_af_date"?: string;
  "Datum der Untersuchung / Erklärung_af_date": string;
  // Keep in sync with type "CertificateType"
  Abzeichen?: StartberechtigungCertificateType;
  Tauglich: "ja" | "nein";
  Landesverband: " " | Landesverband;
};

const IMAGE_HEIGHT_PX = 400; //160;
const IMAGE_WIDTH_PX = 300; //120;

export const fillPdf = async ({
  fieldValues,
}: {
  fieldValues: PdfFieldValues | PdfFieldValues[];
}) => {
  if (Array.isArray(fieldValues)) {
    const pdfDocs = await fillPdfDocuments({ fieldValues });

    const mergedPdf = await PDFDocument.create();
    for (const docBytes of pdfDocs) {
      const doc = await PDFDocument.load(docBytes);
      const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    return await mergedPdf.save();
  } else {
    const buffer = await getPdfTemplate();
    return _fillPdf({
      fieldValues,
      buffer,
    });
  }
};

export const fillPdfDocuments = async ({
  fieldValues,
}: {
  fieldValues: PdfFieldValues[];
}) => {
  const buffer = await getPdfTemplate();

  return await Promise.all(
    fieldValues.map((singleFieldValue) =>
      _fillPdf({
        fieldValues: singleFieldValue,
        buffer: buffer.slice(0),
      }),
    ),
  );
};

const getPdfTemplate = async () => {
  const url = await getPresignedGetUrl({
    key: "system/Auszug_aus_dem_Mitgliedsbuch.pdf",
  });
  const file = await fetch(url, { method: "GET" });
  if (!file.ok) throw new Error("Failed to download PDF template");

  return await file.arrayBuffer();
};

export const appendDocumentToPdf = async ({
  target,
  documentBytes,
}: {
  target: PDFDocument;
  documentBytes: Uint8Array;
}) => {
  try {
    const document = await PDFDocument.load(documentBytes);
    const pages = await target.copyPages(document, document.getPageIndices());
    pages.forEach((page) => target.addPage(page));
    return;
  } catch {
    // Uploaded health declarations may also be scans or photos.
  }

  const image = await Jimp.read(Buffer.from(documentBytes));
  const imageBytes = await image.getBufferAsync(Jimp.MIME_JPEG);
  const jpegBytes = new Uint8Array(imageBytes.byteLength);
  jpegBytes.set(imageBytes);
  const embeddedImage = await target.embedJpg(jpegBytes);
  const { width, height } = embeddedImage.scale(1);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const scale = Math.min(pageWidth / width, pageHeight / height);
  const renderedWidth = width * scale;
  const renderedHeight = height * scale;
  const page = target.addPage([pageWidth, pageHeight]);

  page.drawImage(embeddedImage, {
    x: (pageWidth - renderedWidth) / 2,
    y: (pageHeight - renderedHeight) / 2,
    width: renderedWidth,
    height: renderedHeight,
  });
};

export type StartberechtigungenCoverRow = {
  name: string;
  dateOfBirth: string;
  checks: {
    orgEntryDate: boolean;
    address: boolean;
    dateOfBirth: boolean;
    photo: boolean;
    certificate: boolean;
    healthDeclaration: boolean;
  };
  signatures?: {
    athlete: boolean;
    parent: boolean | null;
    complete: boolean;
  };
};

export const addStartberechtigungenCoverPages = async ({
  target,
  title,
  rows,
  oddPageCountFooter,
  blankPageAfterOddPageCount = false,
}: {
  target: PDFDocument;
  title: string;
  rows: StartberechtigungenCoverRow[];
  oddPageCountFooter?: string;
  blankPageAfterOddPageCount?: boolean;
}) => {
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 24;
  const tableTop = 780;
  const headerHeight = 96;
  const rowHeight = 24;
  const rowsPerPage = Math.min(
    25,
    Math.floor((tableTop - headerHeight - margin) / rowHeight),
  );
  const pageCount = Math.ceil(rows.length / rowsPerPage);
  const shouldInsertBlankPage =
    blankPageAfterOddPageCount && pageCount % 2 === 1;
  const font = await target.embedFont(StandardFonts.Helvetica);
  const boldFont = await target.embedFont(StandardFonts.HelveticaBold);
  const nameColumnWidth = 187;
  const dateOfBirthColumnWidth = 58;
  const checkColumnWidth = 24;
  const columns = [
    { key: "name", label: "Name", width: nameColumnWidth },
    {
      key: "dateOfBirth",
      label: "Geburtsdatum",
      width: dateOfBirthColumnWidth,
    },
    {
      key: "orgEntryDate",
      label: "Eintrittsdatum",
      width: checkColumnWidth,
    },
    {
      key: "address",
      label: "Adresse vollständig",
      width: checkColumnWidth,
    },
    {
      key: "dateOfBirthCheck",
      label: "Geburtsdatum gesetzt",
      width: checkColumnWidth,
    },
    {
      key: "photo",
      label: "Foto vorhanden",
      width: checkColumnWidth,
    },
    {
      key: "certificate",
      label: "Abzeichen vorhanden",
      width: checkColumnWidth,
    },
    {
      key: "healthDeclaration",
      label: "Selbsterklärung gültig",
      width: checkColumnWidth,
    },
    {
      key: "athleteSignature",
      label: "Athlet:in unterschrieben",
      width: 50,
    },
    {
      key: "parentSignature",
      label: "Elternteil unterschrieben",
      width: 53,
    },
    { key: "complete", label: "Vollständig / Fertig", width: 55 },
  ] as const;

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
    const page = target.addPage([pageWidth, pageHeight]);
    const pageRows = rows.slice(
      pageIndex * rowsPerPage,
      (pageIndex + 1) * rowsPerPage,
    );
    page.drawText(truncateText(title, boldFont, 16, pageWidth - margin * 2), {
      x: margin,
      y: 808,
      size: 16,
      font: boldFont,
    });
    if (pageCount > 1) {
      const pageLabel = `${pageIndex + 1} / ${pageCount}`;
      page.drawText(pageLabel, {
        x: pageWidth - margin - font.widthOfTextAtSize(pageLabel, 8),
        y: 810,
        size: 8,
        font,
      });
    }

    const tableBottom = tableTop - headerHeight - pageRows.length * rowHeight;
    page.drawRectangle({
      x: margin,
      y: tableTop - headerHeight,
      width: pageWidth - margin * 2,
      height: headerHeight,
      color: rgb(0.94, 0.94, 0.94),
    });

    let columnX = margin;
    for (const column of columns) {
      page.drawLine({
        start: { x: columnX, y: tableBottom },
        end: { x: columnX, y: tableTop },
        thickness: 0.5,
      });

      if (
        column.width === checkColumnWidth ||
        ["athleteSignature", "parentSignature", "complete"].includes(column.key)
      ) {
        page.drawText(column.label, {
          x: columnX + column.width / 2 + 4,
          y: tableTop - headerHeight + 5,
          size: 7,
          font: boldFont,
          rotate: degrees(90),
        });
      } else {
        const headerLines = [column.label];
        headerLines.forEach((line, lineIndex) => {
          page.drawText(line, {
            x: columnX + 4,
            y: tableTop - 16 - lineIndex * 11,
            size: 8,
            font: boldFont,
          });
        });
      }
      columnX += column.width;
    }
    page.drawLine({
      start: { x: columnX, y: tableBottom },
      end: { x: columnX, y: tableTop },
      thickness: 0.5,
    });

    const horizontalLines = pageRows.length + 2;
    for (let lineIndex = 0; lineIndex < horizontalLines; lineIndex++) {
      const y =
        lineIndex === 0
          ? tableTop
          : tableTop - headerHeight - (lineIndex - 1) * rowHeight;
      page.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 0.5,
      });
    }

    pageRows.forEach((row, rowIndex) => {
      const rowTop = tableTop - headerHeight - rowIndex * rowHeight;
      const textY = rowTop - 15;
      page.drawText(truncateText(row.name, boldFont, 8, nameColumnWidth - 8), {
        x: margin + 4,
        y: textY,
        size: 8,
        font: boldFont,
      });
      page.drawText(row.dateOfBirth, {
        x: margin + nameColumnWidth + 4,
        y: textY,
        size: 8,
        font,
      });

      const checks = [
        row.checks.orgEntryDate,
        row.checks.address,
        row.checks.dateOfBirth,
        row.checks.photo,
        row.checks.certificate,
        row.checks.healthDeclaration,
      ];
      checks.forEach((checked, checkIndex) => {
        const boxX =
          margin +
          nameColumnWidth +
          dateOfBirthColumnWidth +
          checkIndex * checkColumnWidth +
          (checkColumnWidth - 8) / 2;
        const boxY = rowTop - 16;
        page.drawRectangle({
          x: boxX,
          y: boxY,
          width: 8,
          height: 8,
          color: rgb(1, 1, 1),
          borderColor: rgb(0, 0, 0),
          borderWidth: 0.5,
        });
        if (checked) {
          page.drawLine({
            start: { x: boxX + 1, y: boxY + 1 },
            end: { x: boxX + 7, y: boxY + 7 },
            thickness: 1,
          });
          page.drawLine({
            start: { x: boxX + 1, y: boxY + 7 },
            end: { x: boxX + 7, y: boxY + 1 },
            thickness: 1,
          });
        }
      });

      const manualColumns = [
        { offset: 0, width: 50, checked: row.signatures?.athlete ?? false },
        { offset: 50, width: 53, checked: row.signatures?.parent ?? false, notRequired: row.signatures?.parent === null },
        { offset: 103, width: 55, checked: false },
      ];
      const manualColumnsX =
        margin +
        nameColumnWidth +
        dateOfBirthColumnWidth +
        checks.length * checkColumnWidth;
      manualColumns.forEach((column) => {
        const boxX = manualColumnsX + column.offset + (column.width - 8) / 2;
        page.drawRectangle({
          x: boxX,
          y: rowTop - 16,
          width: 8,
          height: 8,
          color: rgb(1, 1, 1),
          borderColor: rgb(0, 0, 0),
          borderWidth: 0.5,
        });
        if (column.checked) {
          page.drawLine({ start: { x: boxX + 1, y: rowTop - 15 }, end: { x: boxX + 7, y: rowTop - 9 }, thickness: 1 });
          page.drawLine({ start: { x: boxX + 1, y: rowTop - 9 }, end: { x: boxX + 7, y: rowTop - 15 }, thickness: 1 });
        } else if (column.notRequired) {
          page.drawLine({ start: { x: boxX + 1, y: rowTop - 12 }, end: { x: boxX + 7, y: rowTop - 12 }, thickness: 0.7 });
        }
      });
    });

    if (
      pageIndex === pageCount - 1 &&
      shouldInsertBlankPage &&
      oddPageCountFooter
    ) {
      const footerSize = 8;
      page.drawText(
        truncateText(
          oddPageCountFooter,
          font,
          footerSize,
          pageWidth - margin * 2,
        ),
        {
          x: margin,
          y: 18,
          size: footerSize,
          font,
          color: rgb(0.35, 0.35, 0.35),
        },
      );
    }
  }

  if (shouldInsertBlankPage) {
    target.addPage([pageWidth, pageHeight]);
  }
};

const truncateText = (
  text: string,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  size: number,
  maxWidth: number,
) => {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;

  let truncated = text;
  while (
    truncated.length &&
    font.widthOfTextAtSize(`${truncated}...`, size) > maxWidth
  ) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}...`;
};

const _fillPdf = async ({
  fieldValues,
  buffer,
}: {
  fieldValues: PdfFieldValues;
  buffer: ArrayBuffer;
}) => {
  const pdfDoc = await PDFDocument.load(buffer);
  const form = pdfDoc.getForm();

  // Loop through the keys (field names) of fieldValues
  for (const key in fieldValues) {
    const field = form.getField(key);

    if (field) {
      if (key.endsWith("_af_image")) {
        // Images will be handled below, after flattening the doc.
      } else if (field instanceof PDFRadioGroup) {
        const radioButton = field as PDFRadioGroup;
        const value = fieldValues[key as keyof PdfFieldValues];
        if (value) radioButton.select(value);
      } else if (field instanceof PDFTextField) {
        const value = fieldValues[key as keyof PdfFieldValues];
        if (value) field.setText(value);
      } else if (field instanceof PDFDropdown) {
        const value = fieldValues[key as keyof PdfFieldValues];
        if (value) field.select(value);
      }
    }
  }

  form.flatten();

  // Handle image field
  const imageSrc = fieldValues.Foto_af_image;
  let imageBytes;

  if (!!imageSrc.trim()) {
    if (imageSrc.startsWith("http://") || imageSrc.startsWith("https://")) {
      // Fetch image from URL
      const response: Response = await fetch(imageSrc);
      const blob = await response.arrayBuffer();
      imageBytes = await scaleImage(
        Buffer.from(blob),
        IMAGE_WIDTH_PX,
        IMAGE_HEIGHT_PX,
      );
    } else {
      // Load image from local file
      const buffer = fs.readFileSync(imageSrc);
      imageBytes = await scaleImage(buffer, IMAGE_WIDTH_PX, IMAGE_HEIGHT_PX);
    }
    const image = await pdfDoc.embedJpg(new Uint8Array(imageBytes));

    const page = pdfDoc.getPages()[0];

    const marginRight = 18;
    const marginTop = 90;

    // original x and y values from top left corner
    const x = page!.getWidth() - 120 - marginRight;
    const y = page!.getHeight() - 160 - marginTop;

    if (!page) throw Error("'page' is undefined. That's weird.");
    page.drawImage(image, {
      x,
      y,
      width: 120,
      height: 160,
    });

    page.drawRectangle({
      x: 0,
      y: 0,
      width: 400,
      height: 40,
      color: {
        type: ColorTypes.Grayscale,
        gray: 1,
      },
    });
  }

  // Serialize the PDFDocument to bytes (a Uint8Array)
  return await pdfDoc.save();
};

export const scaleImage = async (
  imageBuffer: Buffer,
  width: number,
  height: number,
): Promise<Uint8Array> => {
  let image = await Jimp.read(imageBuffer);

  const h = image.bitmap.height;
  const w = image.bitmap.width;

  let startx = 0;
  let starty = 0;

  // determine the dimension to crop by comparing the aspect ratios
  if (w / h > width / height) {
    // crop horizontally
    const cropWidth = h * (width / height);
    startx = (w - cropWidth) / 2;
    image.crop(startx, starty, cropWidth, h);
  } else {
    // crop vertically
    const cropHeight = w * (height / width);
    starty = (h - cropHeight) / 2;
    image.crop(startx, starty, w, cropHeight);
  }

  // resize image
  image.resize(width, height);

  const buffer = await image.getBufferAsync(Jimp.MIME_JPEG);
  return new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
};

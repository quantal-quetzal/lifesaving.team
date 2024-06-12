import { StartberechtigungCertificateType } from "@/utils/athletes";
import { Landesverband } from "@/utils/landesverband";
import * as fs from "fs";
import Jimp from "jimp";
import {
  ColorTypes,
  PDFDocument,
  PDFDropdown,
  PDFRadioGroup,
  PDFTextField,
} from "pdf-lib";
import { getPresignedGetUrl } from "../s3/s3";

type PdfFieldValues = {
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
  const url = await getPresignedGetUrl({
    key: "system/Auszug_aus_dem_Mitgliedsbuch.pdf",
  });
  const file = await fetch(url, { method: "GET" });
  const buffer = await file.arrayBuffer();

  if (Array.isArray(fieldValues)) {
    const pdfDocs = await Promise.all(
      fieldValues.map((singleFieldValue) =>
        _fillPdf({
          fieldValues: singleFieldValue,
          buffer: buffer.slice(0), // Clone the buffer for each document
        }),
      ),
    );

    const mergedPdf = await PDFDocument.create();
    for (const docBytes of pdfDocs) {
      const doc = await PDFDocument.load(docBytes);
      const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    return await mergedPdf.save();
  } else {
    return _fillPdf({
      fieldValues,
      buffer,
    });
  }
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

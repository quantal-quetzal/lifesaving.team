import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type DeliveryNoteData = {
  sender: string;
  customerName: string;
  customerAddress: string;
  customerCity: string;
  customerNumber: string;
  orderDate: string;
  date: string;
  items: { position: number; description: string; quantity: number }[];
};

export const fillPDF = async (
  data: DeliveryNoteData[],
): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.create();
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const XLARGE = 24;
  const DEFAULT = 12;
  const SMALL = 10;
  const DEFAULT_COLOR = rgb(0, 0, 0);
  const LIGHT_COLOR = rgb(0.4, 0.4, 0.4);

  const textOptions = {
    size: DEFAULT,
    font: helveticaFont,
    color: DEFAULT_COLOR,
    x: 50,
  };

  // Erstellen Sie für jeden Lieferschein eine neue Seite
  for (const entry of data) {
    const page = pdfDoc.addPage();

    // Ersetzen Sie die Platzhaltertexte durch die tatsächlichen Daten
    page.drawText(entry.sender, {
      ...textOptions,
      size: SMALL,
      color: LIGHT_COLOR,
      y: 700,
    });
    page.drawText(entry.customerName, { ...textOptions, y: 680 });
    page.drawText(entry.customerAddress, { ...textOptions, y: 665 });
    page.drawText(entry.customerCity, { ...textOptions, y: 650 });

    page.drawText("Kundennr.", {
      ...textOptions,
      size: SMALL,
      color: LIGHT_COLOR,
      y: 620,
      x: 270,
    });
    page.drawText(entry.customerNumber, {
      ...textOptions,
      size: SMALL,
      y: 605,
      x: 270,
    });
    page.drawText("Bestelldatum", {
      ...textOptions,
      size: SMALL,
      color: LIGHT_COLOR,
      y: 620,
      x: 360,
    });
    page.drawText(entry.orderDate, {
      ...textOptions,
      size: SMALL,
      y: 605,
      x: 360,
    });
    page.drawText("Lieferdatum", {
      ...textOptions,
      size: SMALL,
      color: LIGHT_COLOR,
      y: 620,
      x: 440,
    });
    page.drawText(entry.date, {
      ...textOptions,
      size: SMALL,
      y: 605,
      x: 440,
    });

    page.drawText("Lieferschein", {
      ...textOptions,
      size: XLARGE,
      y: 540,
    });
    page.drawLine({ start: { x: 50, y: 525 }, end: { x: 500, y: 525 } });
    page.drawText("Pos.", {
      ...textOptions,
      size: SMALL,
      y: 514,
    });
    page.drawText("Menge", {
      ...textOptions,
      size: SMALL,
      x: 90,
      y: 514,
    });
    page.drawText("Bezeichnung", {
      ...textOptions,
      size: SMALL,
      x: 150,
      y: 514,
    });
    page.drawLine({ start: { x: 50, y: 510 }, end: { x: 500, y: 510 } });

    entry.items.forEach((item, index) => {
      const itemY = 490 - index * 15;
      page.drawText(item.position + "", {
        ...textOptions,
        size: SMALL,
        y: itemY,
      });
      page.drawText(`${item.quantity} Stk.`, {
        ...textOptions,
        size: SMALL,
        x: 90,
        y: itemY,
      });
      page.drawText(item.description, {
        ...textOptions,
        size: SMALL,
        x: 150,
        y: itemY,
      });
    });

    page.drawText("DLRG Neuenkirchen/", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      y: 100,
    });
    page.drawText("Wettringen e.V", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      y: 90,
    });
    page.drawText("Tulpenstraße 2", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      y: 80,
    });
    page.drawText("48485 Neuenkirchen", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      y: 70,
    });
    page.drawText("info@neuenkirchen.dlrg.de", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      y: 60,
    });

    const secondBlockX = 220;

    page.drawText("Kreissparkasse Steinfurt", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      x: secondBlockX,
      y: 80,
    });
    page.drawText("IBAN: DE61 4035 1060 0006 5408 27", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      x: secondBlockX,
      y: 70,
    });
    page.drawText("BIC: WELADED1STF", {
      ...textOptions,
      color: LIGHT_COLOR,
      size: SMALL,
      x: secondBlockX,
      y: 60,
    });
  }

  return pdfDoc.save();
};

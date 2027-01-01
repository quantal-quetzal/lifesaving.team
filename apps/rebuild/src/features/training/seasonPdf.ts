import { PDFDocument, PageSizes } from "pdf-lib";

import { appendMacroSheets } from "./load/macroPdf";
import type { MacroSheet } from "./load/macroSheets";
export async function downloadSeason(
  name: string,
  overview: boolean,
  group: string,
  macros: MacroSheet[],
  report: (step: string) => void,
) {
  const sheets = overview
    ? document.querySelectorAll<HTMLElement>(".season-print > article")
    : [];
  if (overview && !sheets.length) {
    report("Saisonübersicht vorbereiten");
    throw Error("Missing season");
  }
  const pdf = await PDFDocument.create();
  pdf.setTitle(name);
  pdf.setAuthor("lifesaving.team - Felix Gehring, 2027");
  const [height, width] = PageSizes.A4;
  if (overview) {
    report("Darstellung der Saisonübersicht laden");
    const { default: capture } = await import("html2canvas-pro");
    report("Saisonübersicht zeichnen");
    await document.fonts.ready;
    for (const sheet of sheets) {
      const canvas = await capture(sheet, {
        windowWidth: 1200,
        windowHeight: 850,
        scale: 2,
        logging: false,
        backgroundColor: "#ffffff",
        onclone: (_, copy) => {
          const number = copy.querySelector("[data-page-number]");
          if (number)
            number.textContent =
              pdf.getPageCount() + 1 + " / " + (sheets.length + macros.length);
          const root = copy.parentElement!;
          root.style.cssText =
            "display:block;width:277mm;position:absolute;left:0;top:0;background:white";
        },
      });
      const image = await pdf.embedPng(canvas.toDataURL());
      const page = pdf.addPage([width, height]);
      const size = image.scaleToFit((width * 277) / 297, (height * 190) / 210);
      page.drawImage(image, {
        x: (width - size.width) / 2,
        y: (height - size.height) / 2,
        ...size,
      });
      canvas.width = 0;
    }
  }
  if (macros.length) {
    report("Arbeitsbögen zeichnen");
    await appendMacroSheets(pdf, group, macros);
  }
  report("PDF speichern");
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name.replace(/[^\p{L}\p{N} ._-]/gu, "-") + ".pdf";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

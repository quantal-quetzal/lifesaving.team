import capture from "html2canvas-pro";
import { PDFDocument, PageSizes } from "pdf-lib";

export async function downloadSeason(name: string) {
  const sheets = document.querySelectorAll<HTMLElement>(
    ".season-print > article",
  );
  if (!sheets.length) throw Error("Missing season");
  const pdf = await PDFDocument.create();
  pdf.setTitle(name);
  pdf.setAuthor("lifesaving.team - Felix Gehring, 2027");
  const [height, width] = PageSizes.A4;
  await document.fonts.ready;
  for (const sheet of sheets) {
    const canvas = await capture(sheet, {
      windowWidth: 1200,
      windowHeight: 850,
      scale: 2,
      logging: false,
      backgroundColor: "#ffffff",
      onclone: (_, copy) => {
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

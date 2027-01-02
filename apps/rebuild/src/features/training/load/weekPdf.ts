import { focusLabels } from "../catalog";
import { PDFDocument, PageSizes, StandardFonts, rgb } from "pdf-lib";
import { meters } from "./model";
import { proposal } from "./series";
import type { distribute } from "./week";
import { phaseLabel } from "../planningModel";
import { plainDay, plainDate } from "../planningDates";
type Week = ReturnType<typeof distribute>;
const date = (day: string) => day.split("-").reverse().join(".");
const ink = rgb(0.08, 0.16, 0.22),
  accent = rgb(0.19, 0.39, 0.2),
  soft = rgb(0.3, 0.37, 0.42);

export async function weekPdf(
  group: string,
  monday: string,
  week: Week,
  provisional: boolean,
) {
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const chars = new Set(normal.getCharacterSet());
  const name = Array.from(group.normalize())
    .map((c) => (chars.has(c.codePointAt(0)!) ? c : " "))
    .join("")
    .trim();
  doc.setTitle(group + " · Hauptserien · " + monday);
  const sessions = week.sessions
    .slice()
    .sort((a, b) =>
      (a.slot.date + a.slot.time).localeCompare(b.slot.date + b.slot.time),
    );
  const profile = sessions[0].params;
  const [width, height] = PageSizes.A4;
  let y = 0;
  function pageHeader() {
    const page = doc.addPage(PageSizes.A4);
    page.drawText(
      "LIFESAVING.TEAM   /   " +
        (provisional ? "NORMALWOCHE" : "TRAININGSWOCHE"),
      { x: 36, y: height - 44, font: bold, size: 10, color: accent },
    );
    let heading = name || "Wassertraining";
    while (bold.widthOfTextAtSize(heading, 20) > width - 90)
      heading = heading.slice(0, -1);
    page.drawText(heading + (heading.length < name.length ? "…" : ""), {
      x: 36,
      y: height - 75,
      font: bold,
      size: 20,
      color: ink,
    });
    page.drawText(
      date(monday) +
        " – " +
        date(plainDate(plainDay(monday) + 6)) +
        "    /    " +
        phaseLabel(profile.type, profile.occurrence) +
        " · Woche " +
        (profile.index + 1) +
        "/" +
        profile.count +
        "    /    " +
        week.minutes +
        " Min." +
        (week.total !== undefined ? " · " + meters(week.total) : ""),
      { x: 36, y: height - 97, font: normal, size: 11, color: soft },
    );
    page.drawText(
      "Vorschläge für Hauptserien   ·   P. = Pause   ·   BZ = Belastungszone   ·   • Plantext gespeichert",
      { x: 36, y: 30, font: normal, size: 9, color: soft },
    );
    page.drawText(String(doc.getPageCount()), {
      x: width - 48,
      y: 30,
      font: bold,
      size: 10,
      color: ink,
    });
    y = height - 124;
    return page;
  }
  let page = pageHeader();
  for (const rec of sessions) {
    const { slot } = rec;
    const { target, rows, balance, notes } = proposal(rec);
    const tags = slot.focuses ?? [];
    const needed =
      (tags.length ? 19 : 0) +
      52 +
      rows.length * 41 +
      (balance ? 16 : 0) +
      notes.length * 15;
    if (y - needed < 46) page = pageHeader();
    page.drawRectangle({
      x: 36,
      y: y - 26,
      width: width - 72,
      height: 26,
      color: rgb(0.93, 0.96, 0.91),
    });
    page.drawText(
      (slot.hasPlan ? "• " : "") +
        date(slot.date) +
        "   " +
        slot.time +
        " Uhr   /   " +
        slot.minutes +
        " Min.   /   " +
        rec.label,
      { x: 44, y: y - 17, font: bold, size: 11, color: ink },
    );
    const right = (text: string, top: number) =>
      page.drawText(text, {
        x: width - 45 - bold.widthOfTextAtSize(text, 11),
        y: top,
        font: bold,
        size: 11,
        color: accent,
      });
    right(target, y - 17);
    if (tags.length) {
      let x = 44;
      for (const tag of tags) {
        const label = focusLabels[tag];
        const w = bold.widthOfTextAtSize(label, 9) + 12;
        page.drawRectangle({
          x,
          y: y - 43,
          width: w,
          height: 14,
          color: accent,
        });
        page.drawText(label, {
          x: x + 6,
          y: y - 39,
          font: bold,
          size: 9,
          color: rgb(1, 1, 1),
        });
        x += w + 5;
      }
      y -= 19;
    }
    y -= 43;
    for (const row of rows) {
      page.drawText(row.title, { x: 44, y, size: 11, font: bold, color: ink });
      right(row.volume, y);
      page.drawText(row.detail, {
        x: 44,
        y: y - 15,
        font: normal,
        size: 11,
        color: ink,
      });
      y -= 41;
    }
    if (balance) {
      page.drawText(balance, { x: 44, y, font: bold, size: 10, color: soft });
      y -= 16;
    }
    for (const note of notes) {
      page.drawText(note, { x: 44, y, font: normal, size: 10, color: soft });
      y -= 15;
    }
    y -= 9;
  }
  return doc.save();
}
export async function downloadWeek(...args: Parameters<typeof weekPdf>) {
  const bytes = await weekPdf(...args);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
  );
  link.download = "Hauptserien-" + args[1] + ".pdf";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

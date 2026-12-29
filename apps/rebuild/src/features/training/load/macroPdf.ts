import { PageSizes, StandardFonts, rgb, type PDFDocument } from "pdf-lib";
import { isoWeekLabel } from "../planningDates";
import { phaseLabel } from "../planningModel";
import { colors } from "../phaseColors";
import { offsetDate, weekdays } from "../weekModel";
import { meters } from "./model";
import { orderedSets, range, seriesAdvice, type SetProposal } from "./series";
import type { MacroSheet } from "./macroSheets";

const ink = rgb(0.08, 0.15, 0.21),
  muted = rgb(0.31, 0.39, 0.45),
  line = rgb(0.82, 0.86, 0.88),
  green = rgb(0.04, 0.39, 0.31),
  blue = rgb(0.11, 0.35, 0.64),
  paper = rgb(0.95, 0.97, 0.98);
const short = (d: string) => d.slice(8) + "." + d.slice(5, 7) + ".";
const full = (d: string) => short(d) + d.slice(0, 4);
const percent = (v: number) => Math.round(v * 100) + " %";
const patterns = {
  pyramidal: "PYR",
  polarized: "POL",
  threshold: "SW",
  recovery: "REG",
};
function compact(s: SetProposal) {
  const work = s.sprint?.fast ?? s.length;
  const distance = work ? work.toLocaleString("de-DE") : range(s.distance);
  const rest =
    s.reps === 1
      ? "am Stück"
      : !s.rest
        ? "P. je WK"
        : s.rest[1]
          ? "P. " + range(s.rest) + " s"
          : "ohne Pause";
  return {
    work: (s.reps && s.reps > 1 ? s.reps + " × " : "") + distance + " m",
    rest,
  };
}

export async function appendMacroSheets(
  doc: PDFDocument,
  group: string,
  sheets: MacroSheet[],
) {
  const pageCount = doc.getPageCount() + sheets.length;
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const chars = new Set(regular.getCharacterSet());
  const [h, w] = PageSizes.A4;
  const left = 29,
    right = w - left,
    grid = 123;
  for (const {
    weeks,
    number,
    reference,
    season,
    rows,
    offset,
    times,
  } of sheets) {
    const page = doc.addPage([w, h]);
    const col = (right - grid) / weeks.length;
    const center = (i: number) => grid + (i + 0.5) * col;
    function text(
      value: string,
      x: number,
      y: number,
      size = 9,
      strong = false,
      color = ink,
      align: "left" | "center" | "right" = "left",
      max = right - left,
    ) {
      const font = strong ? bold : regular;
      let str = Array.from(value.normalize())
        .filter((c) => chars.has(c.charCodeAt(0)))
        .join("");
      const width = () => font.widthOfTextAtSize(str, size);
      if (width() > max) size = Math.max(7, (size * max) / width());
      if (width() > max) {
        while (str.length && font.widthOfTextAtSize(str + "…", size) > max)
          str = str.slice(0, -1);
        str += "…";
      }
      page.drawText(str, {
        x:
          x -
          (align === "center" ? width() / 2 : align === "right" ? width() : 0),
        y: h - y,
        font,
        size,
        color,
      });
    }
    const cell = (
      value: string,
      i: number,
      y: number,
      size = 9,
      strong = false,
      color = ink,
    ) => text(value, center(i), y, size, strong, color, "center", col - 4);
    function rule(
      x: number,
      y: number,
      end: number,
      bottom = y,
      color = line,
      thickness = 0.55,
    ) {
      page.drawLine({
        start: { x, y: h - y },
        end: { x: end, y: h - bottom },
        color,
        thickness,
      });
    }
    function box(
      x: number,
      y: number,
      width: number,
      height: number,
      color = paper,
    ) {
      page.drawRectangle({ x, y: h - y - height, width, height, color });
    }
    text(group, left, 32, 10, true, ink, "left", 395);
    text("Makrozyklus " + number, left, 57, 23, true);
    text(
      full(weeks[0].date) +
        " – " +
        full(offsetDate(weeks[weeks.length - 1].date, 6)),
      right,
      32,
      11,
      true,
      ink,
      "right",
    );
    text(
      [
        season.trainingStage,
        "Normalwoche",
        reference
          ? meters(reference.distanceMeters) +
            " / " +
            reference.durationMinutes +
            " min"
          : "Referenz fehlt",
      ]
        .filter(Boolean)
        .join("   ·   "),
      right,
      54,
      10,
      false,
      muted,
      "right",
    );
    rule(left, 68, right, 68, ink, 1.8);
    text("Wochenbeginn", left, 87, 9, true);
    text("Phase", left, 107, 9, true);
    const bottom = 184;
    const plot = (v: number) => bottom - v * 58;
    for (const v of [0, 0.5, 1]) {
      rule(grid, plot(v), right);
      text(percent(v), grid - 8, plot(v) + 3, 8, false, muted, "right");
    }
    text("Umfang", left, 143, 10, true, green);
    text("HS-Anteil", left, 164, 10, true, blue);
    text("BZ der HS", left + 4, 199, 9, true);
    box(left, 207, right - left, 18);
    box(left, 243, right - left, 18);
    text("Umfang", left + 4, 219, 9, true, green);
    text("HS-Anteil", left + 4, 237, 9, true, blue);
    text("Charakter", left + 4, 255, 9, true);
    text("Wettkampf", left + 4, 273, 9, true);
    const rowH = Math.min(81, 248 / rows);
    const rowY = 285;
    const multi = rows === 4;
    const step = multi ? 16 : 21;
    const first = multi ? 20 : 26;
    const counts = Array.from({ length: rows }, (_, j) =>
      Math.max(
        1,
        ...weeks.map((w) => {
          const session = w.byTime.get(times[j]);
          return session ? seriesAdvice(session).sets.length : 0;
        }),
      ),
    );

    for (let j = 0; j < rows; j++) {
      const y = rowY + j * rowH;
      box(left, y, right - left, multi ? 12 : 17);
      text(
        times[j]
          ? weekdays[Number(times[j][0])].slice(0, 2) +
              " · " +
              times[j].slice(2)
          : "Wasser",
        left + 4,
        y + (multi ? 9 : 12),
        9,
        true,
      );
      for (let k = 0; k < counts[j]; k++)
        text(
          "HS " + (k + 1),
          left + 4,
          y + first + k * step + 3,
          8.5,
          false,
          muted,
        );
    }
    weeks.forEach(({ date, p, sessions, races, byTime }, i) => {
      const x = grid + col * i;
      rule(x, 74, x, rowY + rows * rowH);
      cell(
        isoWeekLabel(date).slice(0, 5) + " · " + short(date),
        i,
        87,
        9,
        true,
      );
      if (!p) {
        cell("offen", i, 107);
        return;
      }
      const c = colors[p.type];
      box(
        x + 0.5,
        94,
        col - 1,
        18,
        rgb(
          ...([1, 3, 5].map((j) => parseInt(c.slice(j, j + 2), 16) / 255) as [
            number,
            number,
            number,
          ]),
        ),
      );
      cell(
        phaseLabel(p.type, p.occurrence) +
          " · " +
          (p.index + 1) +
          "/" +
          p.count,
        i,
        106,
        9,
        true,
      );
      box(
        x + 1,
        plot(p.volume),
        col - 2,
        bottom - plot(p.volume),
        rgb(0.84, 0.94, 0.89),
      );
      const zones = [
        ...new Set(
          sessions.flatMap((rec) =>
            seriesAdvice(rec).sets.map((set) => set.zone),
          ),
        ),
      ].sort();
      const badge = Math.min(13, (col - 4) / zones.length);
      zones.forEach((zone, k) => {
        const bx = center(i) + (k - zones.length / 2) * badge;
        box(
          bx,
          189,
          badge - 1,
          13,
          zone === 8 ? blue : zone >= 5 ? rgb(0.69, 0.24, 0.08) : green,
        );
        text(
          String(zone),
          bx + (badge - 1) / 2,
          198.5,
          8,
          true,
          rgb(1, 1, 1),
          "center",
        );
      });
      cell(percent(p.volume), i, 219, 10, true, green);
      cell(percent(p.share), i, 237, 10, true, blue);
      cell(patterns[p.pattern], i, 255, 8, true);
      cell(
        races.length
          ? races.map((e) => e.kind + " " + short(e.date)).join(" / ")
          : "–",
        i,
        273,
        8,
        !!races.length,
        races.length ? rgb(0.7, 0.2, 0.08) : muted,
      );
      if (!sessions.length && !offset)
        cell("kein Wasser", i, rowY + 12, 8, false, muted);
      times.forEach((key, j) => {
        const rec = byTime.get(key);
        if (!rec) return;
        const y = rowY + j * rowH;
        const s = rec.slot;

        cell(
          s.minutes +
            " min · " +
            (rec.meters === undefined ? "–" : meters(rec.meters)),
          i,
          y + (multi ? 9 : 12),
          8.4,
          true,
        );
        const sets = orderedSets(seriesAdvice(rec).sets);
        if (!sets.length)
          cell(
            rec.params.share ? "prüfen" : "Erholung",
            i,
            y + 30,
            8,
            false,
            muted,
          );
        sets.forEach((set, k) => {
          const { work, rest } = compact(set);
          const base = y + first + k * step;
          const accent =
            set.zone === 8
              ? blue
              : set.zone >= 5
                ? rgb(0.69, 0.24, 0.08)
                : green;
          cell(work, i, base, multi ? 8 : 9, true);
          cell(
            "BZ " + set.zone + " · " + rest,
            i,
            base + (multi ? 7 : 9),
            multi ? 7 : 8,
            false,
            accent,
          );
        });
      });
    });
    for (const key of ["volume", "share"] as const) {
      const color = key === "volume" ? green : blue;
      weeks.forEach(({ p }, i) => {
        if (!p) return;
        const y = plot(p[key]);
        const prev = weeks[i - 1]?.p;
        if (prev)
          rule(center(i - 1), plot(prev[key]), center(i), y, color, 1.9);
        page.drawCircle({ x: center(i), y: h - y, size: 2.9, color });
      });
    }
    const end = rowY + rows * rowH;
    rule(left, end, right);
    if (end < 480) {
      text("Notizen", left, end + 16, 9, true, muted);
      for (let y = end + 24; y < 526; y += 21) rule(left, y, right);
    }
    rule(left, 537, right, 537, ink, 1);
    text(
      "HS = Hauptserie   ·   Strecke in m   ·   BZ = Belastungszone   ·   P. = Pause   ·   WK = wettkampfspezifisch   ·   BZ 8 = schnelle Meter je Bahn, Rest locker, vollständig erholen",
      left,
      550,
      8,
    );
    text(
      "PYR pyramidal    /    POL polarisiert    /    SW Schwelle    /    REG regenerativ     ·     Vorschau mit Sonderwochen und Sperren",
      left,
      565,
      8,
      false,
      muted,
    );
    text(
      "lifesaving.team     ·     " + doc.getPageCount() + " / " + pageCount,
      right,
      565,
      8,
      true,
      ink,
      "right",
    );
  }
}

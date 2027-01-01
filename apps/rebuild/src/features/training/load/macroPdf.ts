import { PageSizes, StandardFonts, rgb, type PDFDocument } from "pdf-lib";
import { color, priority } from "../eventStyle";
import { displayEvents } from "../holidayDisplay";
import {
  competitions,
  endOf,
  seasonEvents,
  intersects,
  eventName,
} from "../seasonEvents";
import { isoWeekLabel, plainDay } from "../planningDates";
import { phaseLabel } from "../planningModel";
import { colors } from "../phaseColors";
import { offsetDate, weekdays } from "../weekModel";
import { meters } from "./model";
import { sprintBlockRest } from "./rules";
import { blockRest, range, type SetProposal } from "./series";
import { maxWeeks, sessionHeight, type MacroSheet } from "./macroSheets";

const ink = rgb(0.08, 0.15, 0.21),
  muted = rgb(0.31, 0.39, 0.45),
  line = rgb(0.82, 0.86, 0.88),
  green = rgb(0.04, 0.39, 0.31),
  blue = rgb(0.11, 0.35, 0.64),
  paper = rgb(0.95, 0.97, 0.98);
const short = (d: string) => d.slice(8) + "." + d.slice(5, 7) + ".";
const full = (d: string) => short(d) + d.slice(0, 4);
const percent = (v: number) => Math.round(v * 100) + " %";
function fromHex(hex: string) {
  const channel = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
  return rgb(channel(1), channel(3), channel(5));
}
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
    work:
      s.blocks && s.reps
        ? s.blocks + "×" + s.reps / s.blocks + "×" + distance + " m"
        : (s.reps && s.reps > 1 ? s.reps + " × " : "") + distance + " m",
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
    grid = 105;
  for (const {
    weeks,
    number,
    reference,
    season,
    counts,
    offset,
    times,
  } of sheets) {
    const page = doc.addPage([w, h]);
    const col = (right - grid) / maxWeeks;
    const edge = grid + weeks.length * col;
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
      if (width() > max) size = Math.max(7, (size * (max - 0.1)) / width());
      if (width() > max + 0.01) {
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
        weeks.some((w) => w.planned) ? "* geplante Woche" : "Normalwoche",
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
    text("Termine", left, 102, 9, true);
    text("Phase", left, 120, 9, true);
    text("Umfang", left, 156, 10, true, green);
    text("BZ der HS", left + 4, 199, 9, true);
    const plot = (volume: number) => 183 - (volume - 0.5) * 80;
    const rowY = 208;
    const units = counts.reduce((sum, n) => sum + 1 + n, 0);
    const step = Math.min(22, sessionHeight / units);
    const multi = step < 20;
    const dense = step < 16;
    const first = step + (dense ? step * 0.7 : step * 0.38);
    let end = rowY;
    const tops = counts.map((n) => {
      const y = end;
      end += (n + 1) * step;
      return y;
    });
    for (let j = 0; j < times.length; j++) {
      const y = tops[j];
      box(left, y, edge - left, step - 1);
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
          y + first + k * step + (dense ? 0 : 3),
          8.5,
          false,
          muted,
        );
    }
    weeks.forEach(({ date, p, sessions, byTime, planned }, i) => {
      const x = grid + col * i;
      rule(x, 74, x, end);
      cell(
        isoWeekLabel(date).slice(0, 5) +
          " · " +
          short(date) +
          (planned ? " *" : ""),
        i,
        87,
        9,
        true,
      );
      if (!p) {
        cell("offen", i, 120);
        return;
      }
      const c = fromHex(colors[p.type]);
      box(x + 0.4, 109, col - 0.8, 16, c);
      page.drawRectangle({
        x: x + 0.4,
        y: h - 183,
        width: col - 0.8,
        height: 58,
        color: c,
        opacity: 0.32,
      });
      cell(
        phaseLabel(p.type, p.occurrence) +
          " · " +
          (p.index + 1) +
          "/" +
          p.count,
        i,
        120,
        9,
        true,
      );
      const zones = [
        ...new Set(
          Array.from(byTime.values()).flatMap((rec) =>
            rec.sets.map((set) => set.zone),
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
      if (!sessions.length && !offset)
        cell("kein Wasser", i, rowY + (multi ? 9 : 12), 8, false, muted);
      times.forEach((key, j) => {
        const rec = byTime.get(key);
        if (!rec) return;
        const y = tops[j];
        const s = rec.slot;

        if (s.focuses?.length) {
          const tag = s.focuses.join("·");
          const tagWidth = bold.widthOfTextAtSize(tag, 7) + 4;
          const baseline = y + (multi ? 9 : 12);
          box(x + col - tagWidth - 2, baseline - 7, tagWidth, 9, green);
          text(tag, x + col - 4, baseline, 7, true, rgb(1, 1, 1), "right");
          text(
            s.minutes +
              "' " +
              (rec.meters === undefined ? "–" : String(rec.meters)),
            x + 2,
            baseline,
            8,
            true,
            ink,
            "left",
            col - tagWidth - 6,
          );
        } else
          cell(
            s.minutes +
              " min · " +
              (rec.meters === undefined ? "–" : meters(rec.meters)),
            i,
            y + (multi ? 9 : 12),
            8.4,
            true,
          );
        const sets = rec.sets;
        if (!sets.length)
          cell(
            rec.params.share ? "prüfen" : "Erholung",
            i,
            y + first,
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
          const start =
            set.sprint?.start === "Block" ? "B" : set.sprint ? "W" : "";
          if (dense) {
            const distance = work.replaceAll(" ", "").replace("m", "");
            const pause =
              set.reps === 1 ? "" : set.rest ? range(set.rest) : "WK";
            cell(
              [distance, "BZ" + set.zone + start, pause].join(" "),
              i,
              base,
              8,
              false,
              accent,
            );
            return;
          }
          cell(work, i, base, multi ? 8 : 9, true);
          cell(
            "BZ " + set.zone + start + " · " + rest,
            i,
            base + (multi ? 7 : 9),
            multi ? 7 : 8,
            false,
            accent,
          );
        });
      });
    });
    rule(edge, 74, edge, end);
    for (const level of [0.5, 0.75, 1, 1.2]) {
      const y = plot(level);
      rule(grid, y, edge);
      text(percent(level), grid - 7, y + 3, 8, false, muted, "right");
    }
    weeks.forEach(({ p }, i) => {
      if (!p) return;
      const y = plot(p.volume);
      const prev = weeks[i - 1]?.p;
      if (prev)
        rule(center(i - 1), plot(prev.volume), center(i), y, green, 1.7);
      page.drawCircle({ x: center(i), y: h - y, size: 2.6, color: green });
      cell(percent(p.volume), i, y - 5, 8.5, true, green);
    });
    const period = {
      start: weeks[0].date,
      end: offsetDate(weeks[weeks.length - 1].date, 6),
    };
    const events = displayEvents(
      seasonEvents(season),
      season.holidayState,
      period,
      season.publicHolidayState,
    )
      .filter((e) => intersects(e, period))
      .sort((a, b) => priority(b) - priority(a));
    const at = (d: string) =>
      grid + ((plainDay(d) - plainDay(period.start)) * col) / 7;
    // Keep dates exact. Only labels compete for the single caption line.
    const markers: { x: number; shade: ReturnType<typeof rgb> }[] = [];
    const occupied: [number, number][] = [];
    for (const e of events) {
      const race = e.kind in competitions;
      const a = Math.max(grid, at(e.date)),
        b = Math.min(edge, at(endOf(e)) + col / 7);
      const mid = (a + b) / 2;
      if (!race) rule(a + 0.5, 104, b - 0.5, 104, fromHex(color(e)), 2.5);
      else markers.push({ x: mid, shade: fromHex(color(e)) });
      const prefix = race ? e.kind + " " + short(e.date) : "";
      const names = race
        ? [prefix + " " + e.title, prefix, e.kind]
        : [eventName(e)];
      for (const name of names) {
        const label = Array.from(name.trim())
          .filter((c) => chars.has(c.charCodeAt(0)))
          .join("");
        const width = bold.widthOfTextAtSize(label, 7.5);
        const x = Math.min(
          edge - width - 2,
          Math.max(grid + 2, mid - width / 2),
        );
        if (
          !label ||
          x < grid ||
          occupied.some(([l, r]) => x < r + 5 && x + width > l - 5)
        )
          continue;
        text(label, x, 99, 7.5, true, fromHex(color(e)));
        occupied.push([x, x + width]);
        break;
      }
    }
    for (const { x, shade } of markers.reverse())
      page.drawCircle({
        x,
        y: h - 104,
        size: 3,
        color: shade,
        borderColor: rgb(1, 1, 1),
        borderWidth: 0.6,
      });
    rule(left, end, edge);
    if (end < 504) {
      text("Notizen", left, end + 13, 9, true, muted);
      for (let y = end + 21; y < 530; y += 20) rule(left, y, edge);
    }
    if (weeks.length < maxWeeks) {
      text("Notizen", edge + 10, 86, 9, true, muted);
      for (let y = 107; y < 530; y += 20) rule(edge + 10, y, right);
    }
    rule(left, 537, right, 537, ink, 1);
    text(
      "HS Hauptserie · m je Wdh. · P. in s · WK wettkampfspezifisch · BZ 8B Block / 8W Wasserstart · Rest der Bahn locker · vollständig erholen",
      left,
      548,
      8,
    );
    text(
      "Blockpausen in min · BZ 7: " +
        range(blockRest) +
        " · BZ 8 bis 15 m: " +
        range(sprintBlockRest) +
        " · 25 m: 5     |     A Ausdauer · S Schnelligkeit · SA Schnelligkeitsausdauer · KA Kraftausdauer",
      left,
      560,
      8,
      false,
      muted,
    );
    text(
      "Punkte = Wettkämpfe · Linien = Zeiträume" +
        (season.holidayState
          ? "    ·    Ferien " +
            season.holidayState +
            " / OpenHolidays API (ODbL)"
          : ""),
      left,
      572,
      8,
      false,
      muted,
    );
    text(
      "lifesaving.team     ·     " + doc.getPageCount() + " / " + pageCount,
      right,
      572,
      8,
      true,
      ink,
      "right",
    );
  }
}

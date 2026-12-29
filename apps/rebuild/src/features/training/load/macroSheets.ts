import { plainDay, weekMonday } from "../planningDates";
import type { PlanNode } from "../planningModel";
import { competitions, intersects, seasonEvents } from "../seasonEvents";
import { candidates, offsetDate, type Slot } from "../weekModel";
import { profileAt, type Reference } from "./model";
import { distribute } from "./week";

export type Template = { slots: Slot[]; referenceVolume?: Reference };
export function macroSheets(
  season: PlanNode,
  nodes: PlanNode[],
  macro: PlanNode,
  template: Template,
) {
  const events = seasonEvents(season);
  const first = weekMonday(macro.startDate);
  const count = Math.floor((plainDay(macro.endDate) - plainDay(first)) / 7) + 1;
  const weeks = Array.from({ length: count }, (_, index) => {
    const date = offsetDate(first, index * 7);
    const p = profileAt(nodes, date);
    const active = events.filter((e) =>
      intersects(e, { start: date, end: offsetDate(date, 6) }),
    );
    const slots = candidates(template.slots, date, { date, time: "" }, active)
      .map((s) => ({ ...s, id: s.sourceSlot }))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const sessions = p
      ? distribute(p, slots, active, template.referenceVolume).sessions
      : [];
    const races = active.filter((e) => e.kind in competitions);
    const byTime = new Map(
      sessions.map((rec) => [
        String(plainDay(rec.slot.date) - plainDay(date)) + " " + rec.slot.time,
        rec,
      ]),
    );
    return { date, p, sessions, races, byTime };
  });
  const sheets = [];
  // Keep the minimum page count and prefer a phase boundary near the midpoint.
  for (let start = 0; start < count;) {
    const left = count - start;
    const pages = Math.ceil(left / 10);
    const ideal = Math.round(left / pages);
    let size = ideal;
    if (pages > 1) {
      const cuts = Array.from({ length: 10 }, (_, i) => i + 1).filter(
        (n) =>
          n >= left - 10 * (pages - 1) &&
          Math.abs(n - ideal) <= 2 &&
          weeks[start + n]?.p?.index === 0,
      );
      size =
        cuts.sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))[0] ??
        ideal;
    }
    const block = weeks.slice(start, start + size);
    const times = Array.from(
      new Set(block.flatMap((w) => Array.from(w.byTime.keys()))),
    ).sort();
    const rows = Math.max(1, times.length);
    for (let offset = 0; offset < rows; offset += 4)
      sheets.push({
        weeks: block,
        offset,
        rows: Math.min(4, rows - offset),
        times: times.slice(offset, offset + 4),
        season,
        reference: template.referenceVolume,
        number:
          nodes
            .filter((n) => n.kind === "MACRO")
            .findIndex((n) => n.id === macro.id) + 1,
      });
    start += size;
  }
  return sheets;
}
export type MacroSheet = ReturnType<typeof macroSheets>[number];

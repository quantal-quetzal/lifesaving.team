import { plainDay, weekMonday } from "../planningDates";
import type { PlanNode } from "../planningModel";
import { seriesAdvice, orderedSets } from "./series";
import { intersects, seasonEvents } from "../seasonEvents";
import { offsetDate, type Slot } from "../weekModel";
import { profileAt, type Reference } from "./model";
import { availableSlots, distribute, type WaterSlot } from "./week";

export const maxWeeks = 10;
export const sessionHeight = 324;
const minLineHeight = 11.5;
export type Template = {
  slots: Slot[];
  referenceVolume?: Reference;
  weeks?: Record<string, WaterSlot[]>;
  events?: ReturnType<typeof seasonEvents>;
  pools?: Record<string, 25 | 50>;
};
export function macroSheets(
  season: PlanNode,
  nodes: PlanNode[],
  macro: PlanNode,
  template: Template,
) {
  const events = template.events ?? seasonEvents(season);
  const first = weekMonday(macro.startDate);
  const count = Math.floor((plainDay(macro.endDate) - plainDay(first)) / 7) + 1;
  const weeks = Array.from({ length: count }, (_, index) => {
    const date = offsetDate(first, index * 7);
    const p = profileAt(nodes, date);
    const active = events.filter((e) =>
      intersects(e, { start: date, end: offsetDate(date, 6) }),
    );
    const planned = template.weeks?.[date];
    const slots = availableSlots(
      {
        slots: template.slots,
        sessions: planned ?? [],
        protectedWeek: planned !== undefined,
        events: active,
      },
      date,
      { date, time: "" },
    )
      .slots.map((s) => ({
        ...s,
        poolMeters:
          s.poolMeters ?? (s.venueId ? template.pools?.[s.venueId] : undefined),
      }))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const sessions = p
      ? distribute(p, slots, active, template.referenceVolume).sessions
      : [];

    const byTime = new Map(
      sessions.map((rec) => [
        String(plainDay(rec.slot.date) - plainDay(date)) + " " + rec.slot.time,
        { ...rec, sets: orderedSets(seriesAdvice(rec).sets) },
      ]),
    );
    return { date, p, sessions, byTime, planned: !!planned };
  });
  const sheets = [];
  // Keep the minimum page count and prefer a phase boundary near the midpoint.
  for (let start = 0; start < count;) {
    const left = count - start;
    const pages = Math.ceil(left / maxWeeks);
    const ideal = Math.round(left / pages);
    let size = ideal;
    if (pages > 1) {
      const cuts = Array.from({ length: maxWeeks }, (_, i) => i + 1).filter(
        (n) =>
          n >= left - maxWeeks * (pages - 1) &&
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
    if (!times.length) times.push("");
    const counts = times.map((key) =>
      Math.max(1, ...block.map((w) => w.byTime.get(key)?.sets.length ?? 0)),
    );
    for (let offset = 0; offset < times.length;) {
      let end = offset,
        height = 0;
      // Reserve one line for the time slot and one per HS before allocating notes.
      while (
        end < times.length &&
        height + minLineHeight * (1 + counts[end]) <= sessionHeight
      ) {
        height += minLineHeight * (1 + counts[end++]);
      }
      sheets.push({
        weeks: block,
        offset,
        counts: counts.slice(offset, end),
        times: times.slice(offset, end),
        season,
        reference: template.referenceVolume,
        number:
          nodes
            .filter((n) => n.kind === "MACRO")
            .findIndex((n) => n.id === macro.id) + 1,
      });
      offset = end;
    }
    start += size;
  }
  return sheets;
}
export type MacroSheet = ReturnType<typeof macroSheets>[number];

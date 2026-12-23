import { plainDate, plainDay } from "./planningDates";
import type { SeasonHighlight } from "@/features/training/planningModel";

export type MacroRange = { startDate: string; endDate: string };

const mondayOf = (day: number) => day - ((((day + 3) % 7) + 7) % 7);

export function proposeMacroRanges(
  seasonStart: string,
  seasonEnd: string,
  highlights: SeasonHighlight[],
): MacroRange[] {
  const seasonStartDay = plainDay(seasonStart);
  const seasonEndDay = plainDay(seasonEnd);
  if (
    !Number.isFinite(seasonStartDay) ||
    !Number.isFinite(seasonEndDay) ||
    seasonStartDay > seasonEndDay
  )
    throw new Error("INVALID_SEASON_RANGE");
  const issues = validateHighlights(seasonStart, seasonEnd, highlights);
  if (issues)
    throw new Error(
      issues === "Pro Datum kann nur ein Highlight angelegt werden."
        ? "DUPLICATE_HIGHLIGHT_DATE"
        : "INVALID_HIGHLIGHTS",
    );
  const events = highlights
    .map((highlight) => ({ date: plainDay(highlight.date) }))
    .sort((a, b) => a.date - b.date);
  if (!events.length) return [];

  // Match the homepage planner: begin with a 15-week build-up, keep every
  // highlight inside one cycle, and place shared boundaries on Sundays.
  const first = events[0]!.date;
  const last = events.at(-1)!.date;
  const frameStart = mondayOf(first - 105);
  const frameEnd = mondayOf(last + 14) + 6;
  const ranges: MacroRange[] = [];
  let start = frameStart;
  for (const [index, event] of events.entries()) {
    let nextMonday = mondayOf(event.date + 1);
    if (nextMonday <= event.date) nextMonday += 7;
    const nextEvent = events[index + 1];
    const cutLimit = nextEvent?.date ?? frameEnd;
    const boundary = nextMonday <= cutLimit ? nextMonday - 1 : event.date;
    if (boundary >= start) {
      ranges.push({ startDate: plainDate(start), endDate: plainDate(boundary) });
      start = boundary + 1;
    }
  }
  if (start <= frameEnd)
    ranges.push({ startDate: plainDate(start), endDate: plainDate(frameEnd) });
  return ranges;
}

export function validateHighlights(
  seasonStart: string,
  seasonEnd: string,
  highlights: SeasonHighlight[],
) {
  const seasonStartDay = plainDay(seasonStart);
  const seasonEndDay = plainDay(seasonEnd);
  if (
    !Number.isFinite(seasonStartDay) ||
    !Number.isFinite(seasonEndDay) ||
    seasonStartDay > seasonEndDay
  )
    return "Der Saisonzeitraum ist ungültig.";
  if (
    highlights.some(
      ({ title, date }) =>
        !title.trim() ||
        !Number.isFinite(plainDay(date)) ||
        date < seasonStart ||
        date > seasonEnd,
    )
  )
    return "Jedes Highlight braucht Name und gültigen Stichtag innerhalb der Saison.";
  const sorted = [...highlights].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  if (
    sorted.some(
      (highlight, index) =>
        index > 0 && sorted[index - 1]!.date === highlight.date,
    )
  )
    return "Pro Datum kann nur ein Highlight angelegt werden.";
  return null;
}

export function validateMacroRanges(
  ranges: MacroRange[],
  highlights: SeasonHighlight[],
) {
  const sorted = [...ranges].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  );
  if (
    sorted.some(
      (range, index) =>
        !Number.isFinite(plainDay(range.startDate)) ||
        !Number.isFinite(plainDay(range.endDate)) ||
        range.startDate > range.endDate ||
        (index > 0 && sorted[index - 1]!.endDate >= range.startDate),
    )
  )
    return "Makrozyklen müssen gültige, getrennte Zeiträume haben.";
  if (
    highlights.some(
      (highlight) =>
        !sorted.some(
          (range) =>
            range.startDate <= highlight.date &&
            range.endDate >= highlight.date,
        ),
    )
  )
    return "Jedes Highlight muss in einem Makrozyklus liegen.";
  return null;
}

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
      issues === "Highlights überschneiden sich."
        ? "OVERLAPPING_HIGHLIGHTS"
        : "INVALID_HIGHLIGHTS",
    );
  const events = highlights
    .map((highlight) => ({
      start: plainDay(highlight.startDate),
      end: plainDay(highlight.endDate),
    }))
    .sort((a, b) => a.start - b.start);
  if (!events.length) return [];

  const ranges: MacroRange[] = [];
  for (const event of events) {
    const start = mondayOf(event.start - 105);
    const end = mondayOf(event.end + 14) + 6;
    const previous = ranges.at(-1);
    if (previous && start <= plainDay(previous.endDate)) {
      previous.endDate = plainDate(Math.max(plainDay(previous.endDate), end));
    } else {
      ranges.push({ startDate: plainDate(start), endDate: plainDate(end) });
    }
  }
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
      ({ title, startDate, endDate }) =>
        !title.trim() ||
        !Number.isFinite(plainDay(startDate)) ||
        !Number.isFinite(plainDay(endDate)) ||
        startDate > endDate ||
        startDate < seasonStart ||
        endDate > seasonEnd,
    )
  )
    return "Jedes Highlight braucht Name und gültigen Zeitraum innerhalb der Saison.";
  const sorted = [...highlights].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  );
  if (
    sorted.some(
      (highlight, index) =>
        index > 0 && sorted[index - 1]!.endDate >= highlight.startDate,
    )
  )
    return "Highlights überschneiden sich.";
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
            range.startDate <= highlight.startDate &&
            range.endDate >= highlight.endDate,
        ),
    )
  )
    return "Jedes Highlight muss vollständig in einem Makrozyklus liegen.";
  return null;
}

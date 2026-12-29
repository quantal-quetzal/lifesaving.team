import { adjustEvents, type EventCode, type SeasonEvent } from "./seasonEvents";
import { plainDate as toDate, plainDay as toDay } from "./planningDates";
export type LocalDate = string;
export type DateRange = { start: LocalDate; end: LocalDate };
export type MesocycleType =
  "INTRODUCTION" | "BASE" | "PREPARATION" | "COMPETITION" | "TRANSITION";

export type PeriodizationConfig = {
  start: LocalDate;
  highlights: LocalDate[];
  trainingStage?: "GLT" | "ABT" | "AST" | "HLT";
  distanceProfile?: "SPRINT" | "MIDDLE" | "LONG" | "ALLROUND";
};

export type Microcycle = DateRange;
export type Mesocycle = DateRange & {
  type: MesocycleType;
  occurrence: number;
  microcycles: Microcycle[];
};
export type Macrocycle = DateRange & {
  highlight: LocalDate;
  transitionWeeks: number;
  mesocycles: Mesocycle[];
};
export type Season = DateRange & {
  config: PeriodizationConfig;
  macrocycles: Macrocycle[];
};

export type FeedbackCode =
  | EventCode
  | "OPTIMAL"
  | "SHORT_MACROCYCLE"
  | "LONG_MACROCYCLE"
  | "ADDITIONAL_HIGHLIGHT_RECOMMENDED"
  | "INSUFFICIENT_DURATION"
  | "INTRODUCTION_SKIPPED"
  | "TRANSITION_SHORTENED"
  | "TRANSITION_SKIPPED"
  | "PREPARATION_SHORTENED"
  | "MULTIPLE_BASE_PHASES"
  | "NO_HIGHLIGHTS"
  | "INVALID_HIGHLIGHT"
  | "MULTIPLE_HIGHLIGHTS_SAME_WEEK"
  | "SEASON_START_NORMALIZED";
export type PlanningFeedback = {
  severity: "success" | "info" | "warning" | "error";
  code: FeedbackCode;
  scope: "SEASON" | "MACROCYCLE" | "MESOCYCLE" | "MICROCYCLE";
  range?: DateRange;
  suggestedRange?: DateRange;
  parameters?: Record<string, string | number>;
};
export type PlanningResult<T> = {
  data: T | null;
  feedback: PlanningFeedback[];
};

export const PERIODIZATION_DEFAULTS = {
  minimumMacrocycleWeeks: 4,
  transition: { regular: 1, seasonEnd: 2 },
  introduction: { minimum: 2, maximum: 3 },
  base: { minimum: 6, target: 8, splitThreshold: 8, maximumSplitDuration: 6 },
  preparation: { minimum: 2, maximum: 4 },
  competition: { minimum: 2, maximum: 3 },
  feedback: {
    shortWarningBelow: 9,
    regularFrom: 13,
    longFrom: 21,
    additionalHighlightFrom: 25,
  },
} as const;

export type SeasonConfig = PeriodizationConfig;
const rules = PERIODIZATION_DEFAULTS;
const mondayOf = (day: number) => day - ((((day + 3) % 7) + 7) % 7);
const sundayOf = (day: number) => mondayOf(day) + 6;
const weeksBetween = (start: number, end: number) => (end - start + 1) / 7;
const range = (start: number, end: number): DateRange => ({
  start: toDate(start),
  end: toDate(end),
});

function resultError<T>(feedback: PlanningFeedback[]): PlanningResult<T> {
  return { data: null, feedback };
}

function feedback(
  severity: PlanningFeedback["severity"],
  code: FeedbackCode,
  scope: PlanningFeedback["scope"],
  extra: Omit<PlanningFeedback, "severity" | "code" | "scope"> = {},
): PlanningFeedback {
  return { severity, code, scope, ...extra };
}

export function getMicrocycles(mesocycle: DateRange): Microcycle[] {
  const start = toDay(mesocycle.start);
  const end = toDay(mesocycle.end);
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start > end ||
    start !== mondayOf(start) ||
    end !== sundayOf(end)
  )
    return [];
  const weeks: Microcycle[] = [];
  for (let cursor = start; cursor <= end; cursor += 7)
    weeks.push(range(cursor, cursor + 6));
  return weeks;
}

export function splitBasePhase(weeks: number): number[] {
  if (!Number.isInteger(weeks) || weeks < 1) return [];
  if (weeks < PERIODIZATION_DEFAULTS.base.splitThreshold) return [weeks];
  const count = Math.ceil(
    weeks / PERIODIZATION_DEFAULTS.base.maximumSplitDuration,
  );
  const duration = Math.floor(weeks / count);
  const remainder = weeks % count;
  return Array.from(
    { length: count },
    (_, index) => duration + (index < remainder ? 1 : 0),
  );
}

export type WeekAllocation = {
  introduction: number;
  base: number;
  preparation: number;
  competition: number;
};

export function allocateMesocycleWeeks(
  availableWeeks: number,
): WeekAllocation | null {
  if (
    !Number.isInteger(availableWeeks) ||
    availableWeeks < rules.minimumMacrocycleWeeks
  )
    return null;
  if (availableWeeks < 12) {
    const table: Record<number, WeekAllocation> = {
      4: { introduction: 0, base: 2, preparation: 1, competition: 1 },
      5: { introduction: 0, base: 2, preparation: 1, competition: 2 },
      6: { introduction: 0, base: 3, preparation: 1, competition: 2 },
      7: { introduction: 0, base: 4, preparation: 1, competition: 2 },
      8: { introduction: 0, base: 5, preparation: 1, competition: 2 },
      9: { introduction: 0, base: 6, preparation: 1, competition: 2 },
      10: { introduction: 0, base: 6, preparation: 2, competition: 2 },
      11: { introduction: 1, base: 6, preparation: 2, competition: 2 },
    };
    return table[availableWeeks] ?? null;
  }

  const allocation: WeekAllocation = {
    introduction: rules.introduction.minimum,
    base: rules.base.minimum,
    preparation: rules.preparation.minimum,
    competition: rules.competition.minimum,
  };
  let remaining = availableWeeks - 12;
  const priorities: [keyof WeekAllocation, number][] = [
    ["base", rules.base.target],
    ["preparation", 3],
    ["competition", rules.competition.maximum],
    ["introduction", rules.introduction.maximum],
    ["preparation", rules.preparation.maximum],
  ];
  for (const [phase, target] of priorities) {
    const extra = Math.min(remaining, target - allocation[phase]);
    allocation[phase] += extra;
    remaining -= extra;
  }
  allocation.base += remaining;
  return allocation;
}

export function getMesocycles(
  macrocycle: Omit<Macrocycle, "mesocycles">,
): PlanningResult<Mesocycle[]> {
  const start = toDay(macrocycle.start);
  const end = toDay(macrocycle.end);
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start > end ||
    start !== mondayOf(start) ||
    end !== sundayOf(end)
  )
    return resultError([
      feedback("error", "INVALID_HIGHLIGHT", "MACROCYCLE", {
        range: { start: macrocycle.start, end: macrocycle.end },
      }),
    ]);
  if (
    !Number.isInteger(macrocycle.transitionWeeks) ||
    macrocycle.transitionWeeks < 0 ||
    sundayOf(toDay(macrocycle.highlight)) !==
      end - macrocycle.transitionWeeks * 7
  )
    return resultError([feedback("error", "INVALID_HIGHLIGHT", "MACROCYCLE")]);
  const totalWeeks = weeksBetween(start, end);
  if (!Number.isInteger(totalWeeks))
    return resultError([
      feedback("error", "INSUFFICIENT_DURATION", "MACROCYCLE", {
        range: range(start, end),
      }),
    ]);
  const availableWeeks = totalWeeks - macrocycle.transitionWeeks;
  const allocation = allocateMesocycleWeeks(availableWeeks);
  if (!allocation)
    return resultError([
      feedback("error", "INSUFFICIENT_DURATION", "MACROCYCLE", {
        range: range(start, end),
        parameters: { availableWeeks },
      }),
    ]);

  const phases: { type: MesocycleType; weeks: number }[] = [];
  if (allocation.introduction > 0)
    phases.push({ type: "INTRODUCTION", weeks: allocation.introduction });
  const baseSplits = splitBasePhase(allocation.base);
  for (const weeks of baseSplits) phases.push({ type: "BASE", weeks });
  if (allocation.preparation > 0)
    phases.push({ type: "PREPARATION", weeks: allocation.preparation });
  if (allocation.competition > 0)
    phases.push({ type: "COMPETITION", weeks: allocation.competition });
  if (macrocycle.transitionWeeks > 0)
    phases.push({ type: "TRANSITION", weeks: macrocycle.transitionWeeks });

  const occurrences = new Map<MesocycleType, number>();
  let cursor = start;
  const mesocycles = phases.map(({ type, weeks }) => {
    const occurrence = (occurrences.get(type) ?? 0) + 1;
    occurrences.set(type, occurrence);
    const item = {
      ...range(cursor, cursor + weeks * 7 - 1),
      type,
      occurrence,
      microcycles: [] as Microcycle[],
    };
    item.microcycles = getMicrocycles(item);
    cursor += weeks * 7;
    return item;
  });

  const messages: PlanningFeedback[] = [];
  if (allocation.introduction === 0)
    messages.push(
      feedback("info", "INTRODUCTION_SKIPPED", "MACROCYCLE", {
        range: range(start, end),
      }),
    );
  if (allocation.preparation < PERIODIZATION_DEFAULTS.preparation.minimum)
    messages.push(
      feedback("warning", "PREPARATION_SHORTENED", "MACROCYCLE", {
        range: range(start, end),
      }),
    );
  if (baseSplits.length > 1)
    messages.push(
      feedback("info", "MULTIPLE_BASE_PHASES", "MACROCYCLE", {
        range: range(start, end),
        parameters: { count: baseSplits.length },
      }),
    );
  return { data: mesocycles, feedback: messages };
}

export function getMacrocycles(
  startDate: LocalDate,
  highlights: LocalDate[],
): PlanningResult<Omit<Macrocycle, "mesocycles">[]> {
  const startDay = toDay(startDate);
  if (!Number.isFinite(startDay))
    return resultError([feedback("error", "INVALID_HIGHLIGHT", "SEASON")]);
  if (!highlights.length)
    return resultError([feedback("error", "NO_HIGHLIGHTS", "SEASON")]);
  const parsed = highlights.map((date) => ({ date, day: toDay(date) }));
  if (parsed.some(({ day }) => !Number.isFinite(day)))
    return resultError([feedback("error", "INVALID_HIGHLIGHT", "SEASON")]);
  parsed.sort((a, b) => a.day - b.day);
  const normalizedStart = mondayOf(startDay);
  const feedbackRows: PlanningFeedback[] = [];
  if (normalizedStart !== startDay)
    feedbackRows.push(
      feedback("info", "SEASON_START_NORMALIZED", "SEASON", {
        range: range(normalizedStart, normalizedStart),
      }),
    );
  if (parsed.some(({ day }) => day < startDay))
    return resultError([
      ...feedbackRows,
      feedback("error", "INVALID_HIGHLIGHT", "SEASON"),
    ]);
  const weekStarts = parsed.map(({ day }) => mondayOf(day));
  if (
    weekStarts.some(
      (week, index) => index > 0 && week === weekStarts[index - 1],
    )
  )
    return resultError([
      ...feedbackRows,
      feedback("error", "MULTIPLE_HIGHLIGHTS_SAME_WEEK", "SEASON"),
    ]);

  let cursor = normalizedStart;
  const macros: Omit<Macrocycle, "mesocycles">[] = [];
  for (const [index, highlight] of parsed.entries()) {
    const highlightWeek = mondayOf(highlight.day);
    const availableWeeks = (highlightWeek - cursor) / 7 + 1;
    if (availableWeeks < rules.minimumMacrocycleWeeks)
      return resultError([
        ...feedbackRows,
        feedback("error", "INSUFFICIENT_DURATION", "MACROCYCLE", {
          range: range(Math.min(cursor, highlightWeek), highlightWeek + 6),
          parameters: { availableWeeks },
        }),
      ]);

    // Finalize this boundary before rating it or starting the next cycle.
    const next = weekStarts[index + 1];
    const planned =
      next === undefined
        ? rules.transition.seasonEnd
        : rules.transition.regular;
    const spare =
      next === undefined
        ? planned
        : (next - highlightWeek) / 7 - rules.minimumMacrocycleWeeks;
    const transitionWeeks =
      availableWeeks === rules.minimumMacrocycleWeeks
        ? 0
        : Math.max(0, Math.min(planned, spare));
    const end = highlightWeek + 6 + transitionWeeks * 7;
    const dates = range(cursor, end);
    if (
      !Number.isFinite(toDay(dates.start)) ||
      !Number.isFinite(toDay(dates.end))
    )
      return resultError([feedback("error", "INVALID_HIGHLIGHT", "SEASON")]);
    if (transitionWeeks < planned)
      feedbackRows.push(
        feedback(
          availableWeeks === rules.minimumMacrocycleWeeks ? "info" : "warning",
          transitionWeeks ? "TRANSITION_SHORTENED" : "TRANSITION_SKIPPED",
          "MACROCYCLE",
          { range: dates },
        ),
      );
    const totalWeeks = availableWeeks + transitionWeeks;
    if (totalWeeks < rules.feedback.shortWarningBelow)
      feedbackRows.push(
        feedback("warning", "SHORT_MACROCYCLE", "MACROCYCLE", {
          range: dates,
          parameters: { durationWeeks: totalWeeks },
        }),
      );
    else if (totalWeeks < rules.feedback.regularFrom)
      feedbackRows.push(
        feedback("info", "SHORT_MACROCYCLE", "MACROCYCLE", {
          range: dates,
          parameters: { durationWeeks: totalWeeks },
        }),
      );
    else if (totalWeeks < rules.feedback.longFrom)
      feedbackRows.push(
        feedback("success", "OPTIMAL", "MACROCYCLE", {
          range: dates,
          parameters: { durationWeeks: totalWeeks },
        }),
      );
    else if (totalWeeks < rules.feedback.additionalHighlightFrom)
      feedbackRows.push(
        feedback("info", "LONG_MACROCYCLE", "MACROCYCLE", {
          range: dates,
          parameters: { durationWeeks: totalWeeks },
        }),
      );
    else {
      const midpoint = mondayOf(Math.floor((cursor + end) / 2));
      const suggestedStart = Math.max(cursor, midpoint - 14);
      const suggestedEnd = Math.min(end, midpoint + 20);
      feedbackRows.push(
        feedback("warning", "ADDITIONAL_HIGHLIGHT_RECOMMENDED", "MACROCYCLE", {
          range: dates,
          suggestedRange: range(suggestedStart, suggestedEnd),
          parameters: { durationWeeks: totalWeeks },
        }),
      );
    }
    macros.push({ ...dates, highlight: highlight.date, transitionWeeks });
    cursor = end + 1;
  }
  return { data: macros, feedback: feedbackRows };
}

export function generateSeason(
  config: PeriodizationConfig,
): PlanningResult<Season> {
  const macroResult = getMacrocycles(config.start, config.highlights);
  if (!macroResult.data) return resultError(macroResult.feedback);
  const feedbackRows = [...macroResult.feedback];
  const macros: Macrocycle[] = [];
  for (const candidate of macroResult.data) {
    const mesoResult = getMesocycles(candidate);
    feedbackRows.push(...mesoResult.feedback);
    if (!mesoResult.data) return resultError(feedbackRows);
    macros.push({ ...candidate, mesocycles: mesoResult.data });
  }
  const seasonStart = toDate(mondayOf(toDay(config.start)));
  return {
    data: {
      start: seasonStart,
      end: macros.at(-1)!.end,
      config: {
        ...config,
        start: seasonStart,
        highlights: [...config.highlights].sort(),
      },
      macrocycles: macros,
    },
    feedback: feedbackRows,
  };
}

export function planSeason(
  start: string,
  events: SeasonEvent[],
  profile: Pick<SeasonConfig, "trainingStage" | "distanceProfile"> = {},
) {
  const base = generateSeason({
    start,
    highlights: events.filter((e) => e.kind === "A").map((e) => e.date),
    ...profile,
  });
  if (!base.data) return { ...base, adjustments: [] };
  const adjusted = adjustEvents(base.data, events);
  return {
    ...base,
    adjustments: adjusted.segments,
    feedback: [...base.feedback, ...adjusted.feedback],
  };
}

export function distanceLabel(
  distance: PeriodizationConfig["distanceProfile"],
) {
  return (
    distance &&
    {
      SPRINT: "Rettungssport (Sprint)",
      MIDDLE: "Mittelstrecke",
      LONG: "Langstrecke",
      ALLROUND: "Allround",
    }[distance]
  );
}

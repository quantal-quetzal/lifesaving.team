import { plainDay, plainDate } from "./planningDates";
import type { DateRange, PlanningFeedback } from "./seasonPeriodization";
import type { Slot } from "./weekModel";

export const competitions = {
  A: "Saisonhighlight",
  B: "Qualifikationswettkampf",
  C: "Testwettkampf",
  D: "Trainingswettkampf",
};
export const periods = {
  holidays: "Schulferien",
  camp: "Trainingslager",
  break: "Trainingsausfall",
  pool: "Bäderschließung",
  holiday: "Feiertag",
  exams: "Prüfungsphase",
  course: "Lehrgang",
  custom: "Individueller Zeitraum",
};
export const availabilityLabels = {
  none: "Kein Training",
  less: "Eingeschränkt",
  more: "Zusätzliche Zeiten möglich",
};
export const loadLabels = {
  reduce: "Belastung reduzieren",
  increase: "Belastung erhöhen",
};
export type SeasonEvent = {
  calendar?: string;
  kind: keyof typeof competitions | keyof typeof periods;
  title: string;
  date: string;
  endDate?: string;
  availability?: keyof typeof availabilityLabels;
  load?: keyof typeof loadLabels;
  week?: Slot[];
};
export type AdditionalEvent = SeasonEvent & {
  kind: Exclude<SeasonEvent["kind"], "A">;
};
export type Highlight = { date: string; title: string; endDate?: string };
export const eventLabels = { ...competitions, ...periods };
export const eventFeedback = {
  INVALID_EVENT: "Datum oder Zeitraum prüfen",
  OUTSIDE_SEASON: "Außerhalb der Saison ohne Wirkung",
  EVENT_CLIPPED: "Nur innerhalb der Saison wirksam",
  WEEK_CONFLICT:
    "Abweichende Wochen widersprechen sich. Keine automatische Übernahme",
  AVAILABILITY_CONFLICT: "Einschränkung hat Vorrang vor zusätzlichen Zeiten",
  LOAD_CONFLICT: "Belastungserhöhung entfällt",
  RACE_CONFLICT: "Wettkampf bleibt trotz Trainingsausfall bestehen",
  SESSION_PROTECTED: "Bestehender Termin bleibt erhalten. Bitte prüfen",
};
export type EventCode = keyof typeof eventFeedback;
export function eventName(e: SeasonEvent) {
  return e.title.trim() || eventLabels[e.kind];
}
export function eventEffect(e: SeasonEvent) {
  if (e.calendar)
    return eventLabels[e.kind] + " · " + e.calendar + " · Nur Anzeige";
  if (e.kind === "A") return "Makrogrenze";
  if (e.kind === "B")
    return e.load === "reduce" ? loadLabels.reduce : "Qualifikation";
  if (e.kind === "C") return "Test im laufenden Zyklus";
  if (e.kind === "D") return "Regulärer Trainingsreiz";
  if (e.availability === "none") return availabilityLabels.none;
  return (
    [
      e.availability && availabilityLabels[e.availability],
      e.week && "Eigene Woche",
      e.load && loadLabels[e.load],
    ]
      .filter(Boolean)
      .join(" · ") || "Ohne Planänderung"
  );
}
export const endOf = (e: SeasonEvent) => e.endDate || e.date;
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
export function chronological(events: SeasonEvent[]) {
  return [...events].sort(
    (a, b) =>
      compare(a.date, b.date) ||
      compare(endOf(a), endOf(b)) ||
      compare(a.kind, b.kind) ||
      compare(a.title, b.title) ||
      compare(JSON.stringify(a), JSON.stringify(b)),
  );
}
export function seasonEvents(season: {
  highlights?: Highlight[];
  events?: SeasonEvent[];
}) {
  return chronological([
    ...(season.highlights ?? []).map((h) => ({ ...h, kind: "A" as const })),
    ...(season.events ?? []),
  ]);
}
export function intersects(e: SeasonEvent, r: DateRange) {
  return e.date <= r.end && endOf(e) >= r.start;
}
export function validEvent(e: SeasonEvent) {
  return (
    e.title.length <= 255 &&
    [e.date, endOf(e)].every(
      (d) =>
        Number.isFinite(plainDay(d)) && d >= "1899-01-01" && d <= "2202-12-31",
    ) &&
    endOf(e) >= e.date &&
    (!(e.kind in competitions) ||
      (!e.week &&
        !e.availability &&
        (!e.load || (e.kind === "B" && e.load === "reduce"))))
  );
}
export function dayEffects(events: SeasonEvent[], date: string) {
  const sources = chronological(
    events.filter((e) => e.date <= date && endOf(e) >= date),
  );
  const has = (v: SeasonEvent["availability"]) =>
    sources.some((e) => e.availability === v);
  const none = has("none"),
    less = has("less"),
    more = has("more");
  const reduce = sources.some((e) => e.load === "reduce"),
    increase = sources.some((e) => e.load === "increase");
  const weeks = sources.flatMap((e) => (e.week ? [e.week] : []));
  const weekday = new Date(date + "T00:00:00Z").getUTCDay() || 7;
  const signature = (week: Slot[]) =>
    JSON.stringify(
      week
        .filter((s) => s.weekday === weekday)
        .sort((a, b) => compare(a.time, b.time))
        .map((s) =>
          Object.entries(s)
            .filter(([k, v]) => k !== "id" && v !== undefined)
            .sort(([a], [b]) => compare(a, b)),
        ),
    );
  const conflict = new Set(weeks.map(signature)).size > 1;
  const codes: EventCode[] = [];
  if (conflict) codes.push("WEEK_CONFLICT");
  if ((less || none) && more) codes.push("AVAILABILITY_CONFLICT");
  if ((reduce || none || conflict) && increase) codes.push("LOAD_CONFLICT");
  if (none && sources.some((e) => e.kind in competitions))
    codes.push("RACE_CONFLICT");
  const blocked = none || conflict;
  return {
    sources,
    codes,
    blocked,
    availability: blocked ? "none" : less ? "less" : more ? "more" : undefined,
    week: blocked ? [] : weeks[0],
    load: blocked
      ? undefined
      : reduce
        ? "reduce"
        : increase
          ? "increase"
          : undefined,
    races: sources.filter((e) => e.kind in competitions).map((e) => e.kind),
  };
}
export function adjustEvents(range: DateRange, events: SeasonEvent[]) {
  const feedback: PlanningFeedback[] = [];
  const valid = chronological(events).filter((e) => {
    if (!validEvent(e)) {
      feedback.push({
        code: "INVALID_EVENT",
        severity: "error",
        scope: "SEASON",
      });
      return false;
    }
    const inside = intersects(e, range);
    if (!inside || e.date < range.start || endOf(e) > range.end)
      feedback.push({
        code: inside ? "EVENT_CLIPPED" : "OUTSIDE_SEASON",
        severity: "warning",
        scope: "SEASON",
        range: { start: e.date, end: endOf(e) },
        parameters: { cause: eventName(e) },
      });
    return inside;
  });
  const cuts = [
    ...new Set(
      valid.flatMap((e) => [
        Math.max(plainDay(e.date), plainDay(range.start)),
        Math.min(plainDay(endOf(e)), plainDay(range.end)) + 1,
      ]),
    ),
  ].sort((a, b) => a - b);
  const segments = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const start = plainDate(cuts[i]),
      end = plainDate(cuts[i + 1] - 1);
    const effects = dayEffects(valid, start);
    if (!effects.sources.length) continue;
    const multiple = effects.sources.filter((e) => e.week).length > 1;
    const dates = multiple
      ? Array.from({ length: Math.min(7, cuts[i + 1] - cuts[i]) }, (_, n) =>
          plainDate(cuts[i] + n),
        )
      : [start];
    const resolved = dates.map((date) => ({
      date,
      ...dayEffects(effects.sources, date),
    }));
    const codes = new Set(resolved.flatMap((r) => r.codes));
    for (const code of codes)
      feedback.push({
        scope: "MICROCYCLE",
        severity: "warning",
        code,
        range: {
          start: resolved.find((r) => r.codes.includes(code))!.date,
          end,
        },
        parameters: { cause: effects.sources.map(eventName).join(", ") },
      });
    // Weekday-specific alternatives repeat after seven days.
    segments.push({
      start,
      end,
      sources: effects.sources,
      instructions: resolved.map(
        ({ date, blocked, availability, load, races, week }) => ({
          from: date,
          ...(multiple
            ? { weekday: new Date(date + "T00:00:00Z").getUTCDay() || 7 }
            : {}),
          blocked,
          availability,
          load,
          races,
          week,
        }),
      ),
    });
  }
  return { feedback, segments, events: valid };
}

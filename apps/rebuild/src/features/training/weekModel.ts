import { dayEffects, type SeasonEvent } from "./seasonEvents";
import { plainDay, plainDate, weekMonday } from "./planningDates";
import type { Doc } from "../../../convex/_generated/dataModel";

export type Session = Doc<"trainingSessions">;
export type Slot = NonNullable<Doc<"trainingGroups">["normalWeek"]>[number];
export type Timing = Omit<Slot, "weekday" | "id">;
export const weekdays = [
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
  "Sonntag",
];
export const offsetDate = (start: string, days: number) =>
  plainDate(plainDay(start) + days);
export function berlinNow(timestamp: number) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(timestamp);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return {
    date: get("year") + "-" + get("month") + "-" + get("day"),
    time: get("hour") + ":" + get("minute"),
  };
}
export function validTiming(t: Timing) {
  return (
    /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time) &&
    Number.isInteger(t.minutes) &&
    t.minutes > 0 &&
    minute(t) + t.minutes <= 1440 &&
    (!t.focuses || new Set(t.focuses).size === t.focuses.length) &&
    (t.objective?.length ?? 0) <= 120 &&
    t.location.length <= 120
  );
}
const minute = (t: Timing) =>
  Number(t.time.slice(0, 2)) * 60 + Number(t.time.slice(3));
export function overlaps(a: Timing, b: Timing) {
  return minute(a) < minute(b) + b.minutes && minute(b) < minute(a) + a.minutes;
}
export function candidates(
  slots: Slot[],
  monday: string,
  now: ReturnType<typeof berlinNow>,
  events: SeasonEvent[] = [],
) {
  if (monday < weekMonday(now.date)) return [];
  const actual = events.length
    ? Array.from({ length: 7 }, (_, i) =>
        (dayEffects(events, offsetDate(monday, i)).week ?? slots).filter(
          (s) => s.weekday === i + 1,
        ),
      ).flat()
    : slots;
  return actual.flatMap(({ weekday, id, ...timing }) => {
    const date = offsetDate(monday, weekday - 1);
    return date > now.date || (date === now.date && timing.time > now.time)
      ? [{ ...scheduleFields(timing), date, sourceSlot: id }]
      : [];
  });
}

export function entryWeek(year: number) {
  const { date } = berlinNow(Date.now());
  const current = Number(date.slice(0, 4));
  return weekMonday(
    year === current ? date : year + (year > current ? "-01-01" : "-12-31"),
  );
}
export function scheduleError(error: unknown) {
  const code = String(error);
  if (code.includes("VENUE_USED"))
    return "Diese Trainingsstätte wird noch verwendet und bleibt im Archiv.";
  if (code.includes("INVALID_RESOURCE"))
    return "Bitte die Anzahl der Bahnen prüfen.";
  if (code.includes("INVALID_TRAINER"))
    return "Bitte eine aktive Trainingsleitung wählen.";
  if (code.includes("INVALID_VENUE")) return "Trainingsstätte prüfen.";
  if (code.includes("PROTECTED_PLAN"))
    return "Begonnene Termine und gespeicherte Pläne verhindern das Zurücksetzen.";
  if (code.includes("OVERLAP")) return "Zu dieser Zeit ist bereits Training.";
  if (code.includes("CONFLICT"))
    return "Die Planung hat sich geändert. Bitte erneut öffnen.";
  if (code.includes("INVALID_SLOT"))
    return "Uhrzeit und Dauer prüfen. Die Einheit muss am selben Tag enden.";
  return "Änderung konnte nicht gespeichert werden.";
}

export const transferable = {
  objective: "Notiz",
  focuses: "Konditionelle Schwerpunkte",
  location: "Ort",
  poolMeters: "Bahnlänge",
  venueId: "Trainingsstätte",
  lanes: "Bahnen",
};
export type TransferField = keyof typeof transferable;
export const transferFields = Object.keys(transferable) as TransferField[];
export function templateDifferences(
  row: Session,
  slots: Slot[],
  now: ReturnType<typeof berlinNow>,
) {
  if (row.date < now.date || (row.date === now.date && row.time <= now.time))
    return [];
  const monday = weekMonday(row.date);
  const slot = slots.find(
    (s) =>
      s.activity === row.activity &&
      offsetDate(monday, s.weekday - 1) === row.date &&
      (row.sourceSlot ? s.id === row.sourceSlot : s.time === row.time),
  );
  if (!slot) return [];
  return transferFields.flatMap((field) => {
    const value = slot[field];
    if (
      value === undefined ||
      JSON.stringify(value) === JSON.stringify(row[field]) ||
      value === ""
    )
      return [];
    const previous =
      field === "location" || field === "venueId"
        ? (row.venueId ?? row.location)
        : (row[field] ?? "");
    return [{ field, value, previous }];
  });
}
export type TransferRow = {
  id: Session["_id"];
  revision: number;
  date: string;
  time: string;
  changes: {
    field: TransferField;
    value: NonNullable<Slot[TransferField]>;
    previous: NonNullable<Slot[TransferField]>;
  }[];
};
export function transferKey(row: TransferRow, field: TransferField) {
  return [row.id, row.revision, field].join("/");
}
export function selectedChanges(rows: TransferRow[], selected: string[]) {
  return rows.flatMap((row) => {
    const fields = row.changes
      .filter((c) => selected.includes(transferKey(row, c.field)))
      .map((c) => c.field);
    return fields.length
      ? [{ id: row.id, revision: row.revision, fields }]
      : [];
  });
}

export function scheduleFields(t: Timing) {
  const {
    activity,
    time,
    minutes,
    location,
    venueId,
    trainerId,
    objective,
    focuses,
    lanes,
    poolMeters,
  } = t;
  return {
    activity,
    time,
    minutes,
    location,
    venueId,
    trainerId,
    objective,
    focuses,
    ...(activity === "Wasser" ? { lanes, poolMeters } : {}),
  };
}
export function cleanSlot(s: Slot) {
  return { ...scheduleFields(s), id: s.id, weekday: s.weekday };
}

export function missingSessions(
  slots: Slot[],
  monday: string,
  now: ReturnType<typeof berlinNow>,
  events: SeasonEvent[],
  sessions: Session[],
) {
  return candidates(slots, monday, now, events).filter(
    (row) =>
      !sessions.some(
        (s) =>
          s.sourceSlot === row.sourceSlot ||
          (s.date === row.date && overlaps(s, row)),
      ),
  );
}

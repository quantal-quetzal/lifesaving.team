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
    (t.equipment?.length ?? 0) <= 200 &&
    (t.objective?.length ?? 0) <= 80 &&
    (t.preferredMeters === undefined ||
      (Number.isInteger(t.preferredMeters) &&
        t.preferredMeters > 0 &&
        t.preferredMeters <= 10000)) &&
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
) {
  if (monday < weekMonday(now.date)) return [];
  return slots.flatMap(({ weekday, id, ...timing }) => {
    const date = offsetDate(monday, weekday - 1);
    if (timing.materials !== undefined) delete timing.equipment;
    delete timing.preferredMeters;
    delete timing.objective;
    return date > now.date || (date === now.date && timing.time > now.time)
      ? [{ ...timing, date, sourceSlot: id }]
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
  if (code.includes("INVALID_MATERIAL"))
    return "Material unbekannt, inaktiv oder bereits vorhanden.";
  if (code.includes("VENUE_USED"))
    return "Diese Trainingsstätte wird noch verwendet und bleibt im Archiv.";
  if (code.includes("INVALID_RESOURCE"))
    return "Bahnen oder Material prüfen. Zusätzliches Material als mitgebracht markieren.";
  if (code.includes("INVALID_PREFERENCE"))
    return "Eine Auswahl kann nicht zugleich bevorzugt und vermieden werden.";
  if (code.includes("INVALID_TRAINER"))
    return "Bitte eine aktive Trainingsleitung wählen.";
  if (code.includes("INVALID_VENUE"))
    return "Trainingsstätte und Ausstattung prüfen.";
  if (code.includes("OVERLAP")) return "Zu dieser Zeit ist bereits Training.";
  if (code.includes("CONFLICT"))
    return "Die Planung hat sich geändert. Bitte erneut öffnen.";
  if (code.includes("INVALID_SLOT"))
    return "Uhrzeit und Dauer prüfen. Die Einheit muss am selben Tag enden.";
  return "Änderung konnte nicht gespeichert werden.";
}

export const transferable = {
  location: "Ort",
  poolMeters: "Bahnlänge",
  occupancy: "Bahnbelegung",
  equipment: "Material (Altbestand)",

  venueId: "Trainingsstätte",
  lanes: "Bahnen",
  materials: "Material",
  poolUnknown: "Bahnlänge",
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
      field === "equipment" &&
      (slot.materials !== undefined || row.materials !== undefined)
    )
      return [];
    if (
      value === undefined ||
      JSON.stringify(value) === JSON.stringify(row[field]) ||
      value === ""
    )
      return [];
    return [{ field, value, previous: row[field] ?? "" }];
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
export const occupancyLabels = {
  LOW: "Gering",
  MEDIUM: "Mittel",
  HIGH: "Hoch",
};

import { plainDay, plainDate, weekMonday } from "./planningDates";
import type { Doc } from "../../../convex/_generated/dataModel";

export type Session = Doc<"trainingSessions">;
export type Slot = NonNullable<Doc<"trainingGroups">["normalWeek"]>[number];
export type Timing = Pick<
  Slot,
  | "activity"
  | "time"
  | "minutes"
  | "location"
  | "poolMeters"
  | "occupancy"
  | "equipment"
  | "preferredMeters"
  | "objective"
>;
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
  if (code.includes("OVERLAP")) return "Zu dieser Zeit ist bereits Training.";
  if (code.includes("CONFLICT"))
    return "Die Planung hat sich geändert. Bitte erneut öffnen.";
  if (code.includes("INVALID_SLOT"))
    return "Uhrzeit und Dauer prüfen. Die Einheit muss am selben Tag enden.";
  return "Änderung konnte nicht gespeichert werden.";
}

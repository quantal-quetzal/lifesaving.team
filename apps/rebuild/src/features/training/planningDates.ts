export function plainDay(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Number.NaN;
  const parsed = Date.parse(`${date}T00:00:00.000Z`);
  return Number.isFinite(parsed) &&
    new Date(parsed).toISOString().slice(0, 10) === date
    ? Math.floor(parsed / 86_400_000)
    : Number.NaN;
}

export function plainDate(day: number) {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

export function isoWeekLabel(date: string) {
  const day = plainDay(date);
  if (!Number.isFinite(day)) return "";
  const value = new Date(day * 86_400_000);
  const weekday = value.getUTCDay() || 7;
  value.setUTCDate(value.getUTCDate() + 4 - weekday);
  const year = value.getUTCFullYear();
  const firstThursday = new Date(Date.UTC(year, 0, 4));
  firstThursday.setUTCDate(
    firstThursday.getUTCDate() + 4 - (firstThursday.getUTCDay() || 7),
  );
  const week =
    1 +
    Math.round((value.getTime() - firstThursday.getTime()) / (7 * 86_400_000));
  return `KW ${String(week).padStart(2, "0")} · ${year}`;
}

const formatter = new Intl.DateTimeFormat("de-DE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export function dateLabel(date: string) {
  const day = plainDay(date);
  return Number.isFinite(day)
    ? formatter.format(day * 86_400_000)
    : "Zeitraum offen";
}

export function weekMonday(date: string) {
  const d = plainDay(date);
  return plainDate(d - ((((d + 3) % 7) + 7) % 7));
}

export const days = (r: { start: string; end: string }) =>
  plainDay(r.end) - plainDay(r.start) + 1;
export function duration(r: { start: string; end: string }) {
  const count = days(r);
  return count % 7
    ? count + " Tage"
    : count / 7 + (count === 7 ? " Woche" : " Wochen");
}

export function monthStarts(range: { start: string; end: string }) {
  const starts = [range.start];
  for (let day = plainDay(range.start) + 1; day <= plainDay(range.end); day++) {
    const date = plainDate(day);
    if (date.endsWith("-01")) starts.push(date);
  }
  return starts;
}

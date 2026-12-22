export function parseDateInput(
  rawValue: string,
  today = new Date(),
): string | null {
  const value = rawValue.trim();
  if (!value) return null;

  let day: number;
  let month: number;
  let year: number;
  let match: RegExpMatchArray | null;

  if ((match = value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/))) {
    [, day, month, year] = match.map(Number) as [
      number,
      number,
      number,
      number,
    ];
  } else if ((match = value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2})$/))) {
    [, day, month, year] = match.map(Number) as [
      number,
      number,
      number,
      number,
    ];
    year += year > 50 ? 1900 : 2000;
  } else if ((match = value.match(/^(\d{2})(\d{2})(\d{4})$/))) {
    [, day, month, year] = match.map(Number) as [
      number,
      number,
      number,
      number,
    ];
  } else if ((match = value.match(/^(\d{2})(\d{2})(\d{2})$/))) {
    [, day, month, year] = match.map(Number) as [
      number,
      number,
      number,
      number,
    ];
    year += year > 50 ? 1900 : 2000;
  } else {
    return null;
  }

  if (year < 1 || month < 1 || month > 12 || day < 1) return null;

  const parsed = new Date(0);
  parsed.setUTCHours(0, 0, 0, 0);
  parsed.setUTCFullYear(year, month - 1, day);
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  const date = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return date <= getCurrentLocalDate(today) ? date : null;
}

export function formatDateInput(date: string | null): string {
  if (!date) return "";
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return date;

  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function getCurrentLocalDate(now = new Date()): string {
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

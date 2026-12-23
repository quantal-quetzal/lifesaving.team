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

  const date = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return isCalendarDate(date) && date <= getCurrentLocalDate(today) ? date : null;
}

export function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

export function formatDateInput(date: string | null): string {
  if (!date) return "";
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return date;

  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function formatPlainDate(date: string | null): string {
  if (!date) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;
  return `${Number(match[3])}.${Number(match[2])}.${match[1]}`;
}

export function getCurrentLocalDate(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function isValidPlainDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export function isIsoWeekRange(startDate: string, endDate: string) {
  if (!isValidPlainDate(startDate) || !isValidPlainDate(endDate)) return false;
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);
  return (
    start.getUTCDay() === 1 &&
    end.getTime() - start.getTime() === 6 * 86_400_000
  );
}

export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
) {
  return aStart <= bEnd && aEnd >= bStart;
}

export function containsRange(
  parentStart: string,
  parentEnd: string,
  childStart: string,
  childEnd: string,
) {
  return childStart >= parentStart && childEnd <= parentEnd;
}

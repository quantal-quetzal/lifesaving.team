import type { SeasonEvent } from "./seasonEvents";
export const color = (e: SeasonEvent) =>
  e.calendar
    ? e.kind === "holiday"
      ? "#086554"
      : "#295ea1"
    : e.kind === "A"
      ? "#962712"
      : e.kind === "B"
        ? "#af4808"
        : e.kind === "C"
          ? "#663cb8"
          : e.kind === "D"
            ? "#79542b"
            : e.availability === "none"
              ? "#b72135"
              : "#016b87";
export function priority(e: SeasonEvent) {
  return (
    (
      { A: 8, B: 7, C: 6, D: 5, holidays: 0, holiday: 1, camp: 4 } as Partial<
        Record<SeasonEvent["kind"], number>
      >
    )[e.kind] ?? 3
  );
}

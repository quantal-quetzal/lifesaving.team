// Adapted from OpenHolidays API, ODbL 1.0, snapshot 2026-12-26.
// https://www.openholidaysapi.org/ — https://opendatacommons.org/licenses/odbl/1-0/
import { getHolidays } from "feiertagejs";
import dates from "./schoolHolidays.json";
import type { HolidayState } from "./holidayStates";
import { chronological, type SeasonEvent } from "./seasonEvents";
import type { DateRange } from "./seasonPeriodization";

// Presentation layer only. Never pass this projection to scheduling or persistence.
export function displayEvents(
  events: SeasonEvent[],
  state: HolidayState | undefined,
  range: DateRange,
  region?: HolidayState,
) {
  if (!state && !region) return events;
  const holidays: SeasonEvent[] = (state ? dates[state] : []).flatMap(
    ([date, endDate, title]) =>
      date && endDate && title && date <= range.end && endDate >= range.start
        ? [{ kind: "holidays" as const, date, endDate, title, calendar: state }]
        : [],
  );
  if (region) {
    const first = Number(range.start.slice(0, 4));
    const last = Number(range.end.slice(0, 4));
    for (let year = first; year <= last; year++) {
      for (const day of getHolidays(year, region)) {
        const date = day.dateString;
        if (date < range.start || date > range.end) continue;
        // Mariä Himmelfahrt gilt in Bayern nur in bestimmten Gemeinden.
        if (region === "BY" && day.name === "MARIAHIMMELFAHRT") continue;
        if (
          events.some(
            (e) =>
              e.kind === "holiday" &&
              e.date === date &&
              (!e.endDate || e.endDate === date),
          )
        )
          continue;
        holidays.push({
          kind: "holiday",
          date,
          title: day.translate("de") ?? "Feiertag",
          calendar: region,
        });
      }
    }
  }
  return chronological([...events, ...holidays]);
}

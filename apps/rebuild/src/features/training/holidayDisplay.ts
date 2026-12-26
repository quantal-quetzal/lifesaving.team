// Adapted from OpenHolidays API, ODbL 1.0, snapshot 2026-12-26.
// https://www.openholidaysapi.org/ — https://opendatacommons.org/licenses/odbl/1-0/
import dates from "./schoolHolidays.json";
import type { HolidayState } from "./holidayStates";
import { chronological, type SeasonEvent } from "./seasonEvents";
import type { DateRange } from "./seasonPeriodization";

// Presentation layer only. Never pass this projection to scheduling or persistence.
export function displayEvents(
  events: SeasonEvent[],
  state: HolidayState | undefined,
  range: DateRange,
) {
  if (!state) return events;
  const holidays: SeasonEvent[] = dates[state].flatMap(
    ([date, endDate, title]) =>
      date && endDate && title && date <= range.end && endDate >= range.start
        ? [{ kind: "holidays" as const, date, endDate, title, calendar: state }]
        : [],
  );
  return chronological([...events, ...holidays]);
}

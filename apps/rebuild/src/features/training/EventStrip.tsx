import { dateLabel, plainDay } from "./planningDates";
import {
  competitions,
  endOf,
  eventEffect,
  eventFeedback,
  type EventCode,
  eventName,
  intersects,
  type SeasonEvent,
} from "./seasonEvents";
import type { PlanningFeedback, DateRange } from "./seasonPeriodization";
const color = (e: SeasonEvent) =>
  e.kind === "A"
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
export function EventStrip({
  range,
  events,
}: {
  range: DateRange;
  events: SeasonEvent[];
}) {
  const visible = events.filter(
    (e) => intersects(e, range) && (e.kind !== "A" || endOf(e) !== e.date),
  );
  if (!visible.length) return null;
  const first = plainDay(range.start);
  const length = plainDay(range.end) - first + 1;
  return (
    <div className="relative h-4 overflow-hidden" aria-hidden>
      {visible.map((e, i) => {
        const start = Math.max(plainDay(e.date), first);
        const count = Math.min(plainDay(endOf(e)) + 1, first + length) - start;
        return (
          <span
            key={i}
            title={eventName(e) + " · " + eventEffect(e)}
            style={{
              position: "absolute",
              left: (100 * (start - first)) / length + "%",
              width: (100 * count) / length + "%",
              minWidth: 3,
              top: e.kind in competitions ? 0 : 6,
              height: e.kind in competitions ? 5 : 10,
              background: color(e),
              color: "white",
              fontSize: "9px",
              lineHeight: "10px",
              textAlign: "center",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            {count / length > 0.065 ? eventName(e) : ""}
          </span>
        );
      })}
    </div>
  );
}
export function EventNotices({ feedback }: { feedback: PlanningFeedback[] }) {
  return (
    <>
      {feedback
        .filter((f) => f.code in eventFeedback)
        .map((f, i) => (
          <p key={i} className="px-4 py-1 text-xs font-bold">
            {f.range && dateLabel(f.range.start) + " · "}
            {eventFeedback[f.code as EventCode]}
            {f.parameters?.cause && " · " + f.parameters.cause}
          </p>
        ))}
    </>
  );
}
export function EventList({ events }: { events: SeasonEvent[] }) {
  if (!events.length) return null;
  return (
    <ol className="divide-y divide-ink/10 px-4 text-xs">
      {events.map((e, i) => (
        <li className="flex items-center gap-2 py-2" key={i}>
          <span
            className="rounded px-1.5 py-1 font-bold text-white"
            style={{ background: color(e) }}
          >
            {e.kind in competitions ? e.kind : "◆"}
          </span>
          <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <strong>{eventName(e)}</strong> · {dateLabel(e.date)}
            {endOf(e) !== e.date && " – " + dateLabel(endOf(e))}
            <div className="text-ink-soft">{eventEffect(e)}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

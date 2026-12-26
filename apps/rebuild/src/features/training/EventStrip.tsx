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
const shortDate = (date: string) =>
  date.slice(8) + "." + date.slice(5, 7) + ".";
export function EventStrip({
  range,
  events,
  minWidth,
  print = false,
}: {
  range: DateRange;
  events: SeasonEvent[];
  minWidth: number;
  print?: boolean;
}) {
  const first = plainDay(range.start);
  const length = plainDay(range.end) - first + 1;
  const lanes: number[] = [];
  // Pack labels separately from the day coordinates. Clamping a caption never moves its marker.
  const items = events
    .filter(
      (e) =>
        intersects(e, range) &&
        Number.isFinite(plainDay(e.date)) &&
        Number.isFinite(plainDay(endOf(e))),
    )
    .map((e) => {
      const start = Math.max(0, plainDay(e.date) - first) / length;
      const end = Math.min(length, plainDay(endOf(e)) - first + 1) / length;
      const single = e.date === endOf(e);
      const anchor = (start + end) / 2;
      const label =
        (e.kind in competitions ? e.kind + " · " : "") +
        shortDate(e.date) +
        (single ? "" : "–" + shortDate(endOf(e))) +
        " " +
        eventName(e);
      const width = Math.min(
        1,
        (label.length * (print ? 5.8 : 6.9) + 14) / minWidth,
      );
      const left = Math.max(0, Math.min(anchor - width / 2, 1 - width));
      const right = Math.max(end, left + width);
      let lane = lanes.findIndex(
        (edge) => edge + 4 / minWidth <= Math.min(start, left),
      );
      if (lane === -1) lane = lanes.length;
      lanes[lane] = right;
      return { e, start, end, anchor, single, label, left, width, lane };
    });
  if (!items.length) return null;
  const row = print ? 20 : 25;
  return (
    <div
      className="relative"
      aria-hidden
      style={{
        height: row * lanes.length + 3,
        fontSize: print ? 10 : 12,
        lineHeight: 1.2,
      }}
    >
      {items.map(
        ({ e, start, end, anchor, single, label, left, width, lane }, i) => (
          <div
            key={i}
            title={label + " · " + eventEffect(e)}
            style={{
              position: "absolute",
              insetInline: 0,
              bottom: 3 + lane * row,
              height: row,
              color: color(e),
            }}
          >
            <span
              className="absolute truncate font-semibold"
              style={{
                left: left * 100 + "%",
                width: width * 100 + "%",
                textAlign:
                  anchor < width / 2
                    ? "left"
                    : anchor > 1 - width / 2
                      ? "right"
                      : "center",
              }}
            >
              {label}
            </span>
            <span
              data-event={e.kind}
              style={{
                position: "absolute",
                bottom: 1,
                background: "currentColor",
                left: (single ? anchor : start) * 100 + "%",
                width: single ? 7 : (end - start) * 100 + "%",
                height: single ? 7 : 4,
                borderRadius: single ? "50%" : 2,
                transform: single ? "translateX(-50%)" : undefined,
              }}
            />
          </div>
        ),
      )}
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

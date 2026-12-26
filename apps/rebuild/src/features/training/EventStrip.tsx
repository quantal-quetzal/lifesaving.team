import { Popover } from "radix-ui";
import { useLayoutEffect, useRef, useState } from "react";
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
function priority(e: SeasonEvent) {
  return (
    (
      { A: 8, B: 7, C: 6, D: 5, holidays: 0, holiday: 1, camp: 4 } as Partial<
        Record<SeasonEvent["kind"], number>
      >
    )[e.kind] ?? 3
  );
}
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
      return { e, start, end, anchor, single, label, left, width, lane: -1 };
    });
  if (!items.length) return null;
  // Captions can yield to higher priorities, but markers always keep their dates.
  const captionPriority = (e: SeasonEvent) =>
    e.kind === "holiday" ? -1 : priority(e);
  items.sort((a, b) => captionPriority(b.e) - captionPriority(a.e));
  const markers = (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {items
        .slice()
        .sort((a, b) => priority(a.e) - priority(b.e))
        .map(({ e, single, anchor, start, end }, i) => (
          <span
            key={i}
            data-event={e.kind}
            style={{
              position: "absolute",
              background: color(e),
              bottom: e.kind === "holidays" ? 0 : single ? 2 : 4,
              left: (single ? anchor : start) * 100 + "%",
              width: single ? 7 : (end - start) * 100 + "%",
              height: single ? 7 : 3,
              borderRadius: single ? "50%" : 2,
              transform: single ? "translateX(-50%)" : undefined,
            }}
          />
        ))}
    </span>
  );
  if (!print)
    return (
      <ScreenLabels items={items} minimum={minWidth}>
        {markers}
      </ScreenLabels>
    );
  const labels: { left: number; right: number }[][] = [[], []];
  for (const item of items) {
    const gap = 3 / minWidth;
    const right = item.left + item.width;
    item.lane = labels.findIndex((lane) =>
      lane.every((r) => right + gap <= r.left || item.left >= r.right + gap),
    );
    if (item.lane >= 0) labels[item.lane]!.push({ left: item.left, right });
  }
  return (
    <div
      aria-hidden
      className="relative"
      style={{
        height: 10 + 12 * labels.filter((l) => l.length).length,
        fontSize: 10,
        lineHeight: "12px",
      }}
    >
      {items.map(({ e, label, left, width, lane, anchor }, i) =>
        lane < 0 ? null : (
          <span key={i} style={{ color: color(e) }}>
            <span
              className="absolute truncate text-center font-semibold"
              style={{
                bottom: 10 + 12 * lane,
                left: left * 100 + "%",
                width: width * 100 + "%",
              }}
            >
              {label}
            </span>
            <span
              className="absolute"
              style={{
                bottom: 5,
                height: lane ? 15 : 5,
                left: anchor * 100 + "%",
                borderLeft: "1px solid",
                opacity: 0.35,
              }}
            />
          </span>
        ),
      )}
      {markers}
    </div>
  );
}

type Marker = { e: SeasonEvent; anchor: number; label: string };
function ScreenLabels({
  items,
  minimum,
  children,
}: {
  items: Marker[];
  minimum: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(minimum);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  // Reserve one tappable name per cluster, then divide spare space between neighbours.
  const groups: { main: Marker; members: Marker[] }[] = [];
  for (const item of items) {
    const distance = (m: Marker) => Math.abs(m.anchor - item.anchor) * width;
    let near = groups[0];
    for (const g of groups)
      if (distance(g.main) < distance(near.main)) near = g;
    if (near && distance(near.main) < 88) near.members.push(item);
    else groups.push({ main: item, members: [item] });
  }
  groups.sort((a, b) => a.main.anchor - b.main.anchor);
  return (
    <div ref={ref} className="relative h-10" data-event-strip>
      {groups.map(({ main, members }, index) => {
        const { e, anchor } = main;
        const left = index ? (groups[index - 1].main.anchor + anchor) / 2 : 0;
        const right =
          index === groups.length - 1
            ? 1
            : (groups[index + 1].main.anchor + anchor) / 2;
        const span = Math.min(right - left, 180 / Math.max(1, width));
        const offset = Math.min(
          right - span,
          Math.max(left, anchor - span / 2),
        );
        const full = members.map((m) => m.label).join(" · ");
        return (
          <Popover.Root key={e.date + e.kind + index}>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="absolute flex h-8 items-center justify-center gap-1 rounded px-1 text-[11px] font-semibold hover:bg-ink/5 focus-visible:outline-2 focus-visible:-outline-offset-2"
                style={{
                  left: offset * 100 + "%",
                  width: span * 100 + "%",
                  color: color(e),
                }}
                title={full}
                aria-label={full}
              >
                <span className="truncate">
                  {span * width >= 130 ? shortDate(e.date) + " " : ""}
                  {e.kind in competitions ? e.kind + " · " : ""}
                  {eventName(e)}
                </span>
                {members.length > 1 && (
                  <span className="shrink-0 text-ink-soft">
                    +{members.length - 1}
                  </span>
                )}
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                side="top"
                sideOffset={4}
                collisionPadding={10}
                aria-label="Termindetails"
                className="z-[70] max-h-[min(50dvh,var(--radix-popover-content-available-height))] w-72 max-w-[90vw] overflow-auto rounded-lg border bg-white py-1 shadow-lg"
              >
                <EventList
                  events={members
                    .map((m) => m.e)
                    .sort((a, b) => a.date.localeCompare(b.date))}
                />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        );
      })}
      {children}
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
export function EventList({
  events,
  compact,
}: {
  events: SeasonEvent[];
  compact?: boolean;
}) {
  if (!events.length) return null;
  if (compact)
    return (
      <details className="min-w-0">
        <summary className="cursor-pointer px-4 py-2 text-xs font-semibold text-ink-soft hover:text-ink">
          Termine und Zeiträume ({events.length})
        </summary>
        <EventList events={events} />
      </details>
    );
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

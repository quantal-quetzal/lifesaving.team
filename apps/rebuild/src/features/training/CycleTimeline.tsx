import { EventStrip } from "./EventStrip";
import type { SeasonEvent } from "./seasonEvents";
import { ChevronRight, Flag } from "lucide-react";
import type { ReactNode } from "react";
import {
  monthStarts,
  plainDay,
  dateLabel,
  duration,
  days,
} from "./planningDates";
import { phaseLabel, type MesocycleType } from "./planningModel";

type Range = { start: string; end: string };
type Phase = Range & {
  type?: MesocycleType;
  occurrence?: number;
  open?: () => void;
};
const colors = {
  INTRODUCTION: "bg-paper",
  BASE: "bg-lime/60",
  PREPARATION: "bg-lime",
  COMPETITION: "bg-coral/25",
  TRANSITION: "bg-ink/10",
};
export function CycleTimeline({
  range,
  number,
  longest = days(range),
  events = [],
  highlight,
  title,
  phases,
  open,
  actions,
}: {
  range: Range;
  number: number;
  longest?: number;
  events?: SeasonEvent[];
  highlight?: string;
  title?: string;
  phases: Phase[];
  open?: () => void;
  actions?: ReactNode;
}) {
  const offset = (date: string, mid = 0) =>
    (100 * (plainDay(date) - plainDay(range.start) + mid)) / days(range) + "%";
  const months = monthStarts(range);
  const heading = (
    <>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-xs font-bold text-ink-soft">Makro {number}</span>
        <strong className="min-w-0 [overflow-wrap:anywhere]">
          {title || (highlight ? "Hauptwettkampf" : "")}
        </strong>
        {highlight && (
          <span className="inline-flex items-center gap-1 text-sm font-bold">
            <Flag className="size-3.5 fill-coral" aria-hidden />
            {dateLabel(highlight)}
          </span>
        )}
      </span>
      <span className="mt-1 block text-xs text-ink-soft sm:text-sm">
        {dateLabel(range.start)} – {dateLabel(range.end)} · {duration(range)}
      </span>
    </>
  );
  return (
    <article className="min-w-0 space-y-3 p-4 sm:p-5">
      <div className="flex items-center gap-1">
        {open ? (
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded text-left hover:underline"
            onClick={open}
          >
            <span className="min-w-0">{heading}</span>
            <ChevronRight aria-hidden className="size-4 shrink-0" />
          </button>
        ) : (
          <div className="min-w-0 flex-1">{heading}</div>
        )}
        {actions}
      </div>
      {phases.length > 0 && (
        <div className="max-w-full overflow-x-auto pb-1">
          <div style={{ minWidth: (longest / 7) * 39 }}>
            <div style={{ width: (100 * days(range)) / longest + "%" }}>
              <EventStrip
                range={range}
                events={events}
                minWidth={(days(range) * 39) / 7}
              />
              <div className="relative h-5 text-[11px] text-ink-soft">
                {months.map((date, i) => (
                  <span
                    key={date}
                    className="absolute border-l border-ink/50 pl-1"
                    style={{ left: offset(date) }}
                  >
                    {(months[i + 1]
                      ? plainDay(months[i + 1])
                      : plainDay(range.end) + 1) -
                      plainDay(date) >=
                    7
                      ? dateLabel(date).split(" ")[1]
                      : ""}
                  </span>
                ))}
              </div>
              <div className="relative h-12 bg-paper">
                {phases.map((p, i) => {
                  const text = p.type
                    ? phaseLabel(p.type, p.occurrence)
                    : "Phase " + (i + 1);
                  const label =
                    text +
                    " · " +
                    dateLabel(p.start) +
                    " – " +
                    dateLabel(p.end);
                  const props = {
                    className:
                      "absolute h-full border-r border-white overflow-hidden whitespace-nowrap py-1.5 text-center text-xs " +
                      (p.type ? colors[p.type] : "bg-paper"),
                    style: {
                      left: offset(p.start),
                      width: (100 * days(p)) / days(range) + "%",
                    },
                    title: label,
                  };
                  const content = (
                    <>
                      <strong className="block">{text}</strong>
                      {duration(p).replace(/ Wochen?$/, " Wo.")}
                    </>
                  );
                  return p.open ? (
                    <button
                      key={i}
                      type="button"
                      {...props}
                      aria-label={label}
                      onClick={p.open}
                      className={
                        props.className + " hover:ring-1 hover:ring-ink"
                      }
                    >
                      {content}
                    </button>
                  ) : (
                    <span key={i} {...props}>
                      {content}
                    </span>
                  );
                })}
                {months.slice(1).map((date) => (
                  <span
                    key={date}
                    style={{ left: offset(date) }}
                    className="pointer-events-none absolute inset-y-0 border-l border-dashed border-ink/40"
                  />
                ))}
                {highlight && (
                  <span
                    style={{ left: offset(highlight, 0.5) }}
                    className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-red-900 pointer-events-none"
                  >
                    <span className="absolute top-0 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-red-900" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

import { ChevronRight, Flag } from "lucide-react";
import type { ReactNode } from "react";
import { dateLabel, duration, days } from "./planningDates";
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
  highlight,
  title,
  phases,
  open,
  actions,
}: {
  range: Range;
  number: number;
  highlight?: string;
  title?: string;
  phases: Phase[];
  open?: () => void;
  actions?: ReactNode;
}) {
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
        <div className="flex flex-wrap gap-1">
          {phases.map((p, i) => {
            const text = p.type
              ? phaseLabel(p.type, p.occurrence)
              : "Phase " + (i + 1);
            const label =
              text + " · " + dateLabel(p.start) + " – " + dateLabel(p.end);
            const props = {
              className:
                "min-w-11 rounded px-1 py-1.5 text-center text-xs " +
                (p.type ? colors[p.type] : "bg-paper"),
              style: { flex: days(p) + " 1 2.75rem" },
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
                className={props.className + " hover:ring-1 hover:ring-ink"}
              >
                {content}
              </button>
            ) : (
              <span key={i} {...props}>
                {content}
              </span>
            );
          })}
        </div>
      )}
    </article>
  );
}

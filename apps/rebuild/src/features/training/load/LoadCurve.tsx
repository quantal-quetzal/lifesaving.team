import type { PlanNode } from "../planningModel";
import { plainDay, plainDate, isoWeekLabel } from "../planningDates";
import { profileAt } from "./model";
export const loadEnabled = import.meta.env.VITE_LOAD_PLANNING !== "off";
export function LoadCurve({
  nodes,
  selected,
}: {
  nodes: PlanNode[];
  selected: PlanNode;
}) {
  const start = plainDay(selected.startDate),
    end = plainDay(selected.endDate);
  if (!loadEnabled || selected.kind === "MICRO" || end - start > 3653)
    return null;
  const weeks = Array.from(
    { length: Math.floor((end - start + 1) / 7) },
    (_, i) => {
      const date = plainDate(start + i * 7);
      const p = profileAt(nodes, date);
      return p && { date, value: Math.round(p.volume * 100) };
    },
  );
  if (!weeks.length || weeks.some((w) => !w)) return null;
  const data = weeks.filter((w) => !!w);
  const values = data.map((w) => w.value);
  return (
    <details className="border-b border-ink/15 px-4 py-2 text-xs">
      <summary className="cursor-pointer font-semibold">
        Umfang · {Math.min(...values)}–{Math.max(...values)} %
        <svg
          aria-hidden
          className="mt-1 h-10 w-full"
          viewBox={`0 0 ${data.length} 120`}
          preserveAspectRatio="none"
        >
          <path
            d={`M0 20 H${data.length}`}
            stroke="currentColor"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
            opacity=".4"
          />
          <polyline
            fill="none"
            stroke="#548000"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            points={data
              .flatMap(({ value }, i) => [
                [i, 120 - value],
                [i + 1, 120 - value],
              ])
              .join(" ")}
          />
        </svg>
      </summary>
      <p className="my-2">
        100 % entsprechen einer regulären Trainingseinheit gleicher Dauer.
      </p>
      <div className="flex flex-wrap gap-2">
        {data.map((w) => (
          <span key={w.date}>
            {isoWeekLabel(w.date)} · <b>{w.value} %</b>
          </span>
        ))}
      </div>
    </details>
  );
}

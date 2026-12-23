import { labelPlanNode, planLabels } from "@/features/training/planningModel";
import type { PlanNode } from "@/features/training/planningModel";
import { plainDate, plainDay } from "@/features/training/planningDates";

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(plainDay(value) * 86_400_000);

export function PlanningTimeline({
  selected,
  children,
  nodes,
  onSelect,
}: {
  selected: PlanNode | undefined;
  children: PlanNode[];
  nodes: PlanNode[];
  onSelect: (nodeId: string) => void;
}) {
  if (!selected) return null;
  if (children.length) {
    const min = Math.min(
      plainDay(selected.startDate),
      ...children.map((node) => plainDay(node.startDate)),
    );
    const max = Math.max(
      plainDay(selected.endDate),
      ...children.map((node) => plainDay(node.endDate)),
    );
    const span = Math.max(1, max - min + 1);
    const cursor = new Date(min * 86_400_000);
    cursor.setUTCDate(1);
    const ticks: { day: number; left: number; label: string }[] = [];
    while (cursor.getTime() / 86_400_000 <= max) {
      const monthDay = cursor.getTime() / 86_400_000;
      const tickDay = Math.max(min, monthDay);
      ticks.push({
        day: monthDay,
        left: ((tickDay - min) / span) * 100,
        label: new Intl.DateTimeFormat("de-DE", {
          month: "short",
          year: "2-digit",
          timeZone: "UTC",
        }).format(cursor),
      });
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
    return (
      <div
        className="mt-7"
        aria-label={`Zeitachse der ${planLabels[selected.kind]}`}
      >
        <div className="mb-2 flex justify-between text-xs font-bold text-ink-soft">
          <span>{dateLabel(plainDate(min))}</span>
          <span>{dateLabel(plainDate(min + span - 1))}</span>
        </div>
        <div
          className="overflow-x-auto pb-2"
          role="region"
          aria-label="Planungszeitachse"
          tabIndex={0}
        >
          <div style={{ minWidth: `${Math.max(420, ticks.length * 64)}px` }}>
            <div className="relative mb-1 h-5 text-[10px] font-bold text-ink-soft">
              {ticks.map((tick) => (
                <span
                  key={tick.day}
                  className="absolute -translate-x-1/2 whitespace-nowrap"
                  style={{ left: `${tick.left}%` }}
                >
                  {tick.label}
                </span>
              ))}
            </div>
            <div className="relative h-16 rounded-lg border-2 border-ink/20 bg-paper">
              {selected.kind === "SEASON" && (
                <div
                  aria-hidden="true"
                  title={`Saison · ${dateLabel(selected.startDate)} – ${dateLabel(selected.endDate)}`}
                  className="absolute inset-y-0 border-x border-dashed border-ink/50 bg-lime/20"
                  style={{
                    left: `${((plainDay(selected.startDate) - min) / span) * 100}%`,
                    width: `${((plainDay(selected.endDate) - plainDay(selected.startDate) + 1) / span) * 100}%`,
                  }}
                />
              )}
              {ticks.map((tick) => (
                <i
                  key={tick.day}
                  aria-hidden="true"
                  className="absolute inset-y-0 border-l border-ink/15"
                  style={{ left: `${tick.left}%` }}
                />
              ))}
              <div className="absolute inset-x-0 top-1/2 border-t border-ink/20" />
              {children.map((node) => {
                const left = ((plainDay(node.startDate) - min) / span) * 100;
                const width = Math.max(
                  0.8,
                  ((plainDay(node.endDate) - plainDay(node.startDate) + 1) /
                    span) *
                    100,
                );
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={`${labelPlanNode(node, nodes)}, ${dateLabel(node.startDate)} bis ${dateLabel(node.endDate)}`}
                    aria-pressed={selected.id === node.id}
                    className={`absolute top-3 h-9 min-w-2 overflow-hidden rounded border-2 border-ink px-2 text-left text-xs font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${selected.id === node.id ? "bg-lime" : "bg-white hover:bg-lime/50"}`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${labelPlanNode(node, nodes)} · ${dateLabel(node.startDate)} – ${dateLabel(node.endDate)}`}
                  >
                    {labelPlanNode(node, nodes)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {selected.kind === "SEASON" && (
          <p className="mt-2 text-xs text-ink-soft">
            Makrozyklen dürfen vor oder nach dem Saisonzeitraum liegen.
          </p>
        )}
      </div>
    );
  }
  if (selected.kind === "MICRO") {
    return (
      <div
        className="mt-8 grid grid-cols-7 border-y-2 border-ink/20"
        aria-label="Planwoche Montag bis Sonntag"
      >
        {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((label, index) => (
          <div
            key={label}
            className="min-h-24 border-r border-ink/10 p-2 last:border-r-0"
          >
            <span className="block text-xs font-bold text-ink-soft">
              {label}
            </span>
            <span className="mt-3 block text-sm font-extrabold">
              {
                dateLabel(
                  plainDate(plainDay(selected.startDate) + index),
                ).split(" ")[0]
              }
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="mt-8 rounded-lg border-2 border-dashed border-ink/25 p-5 text-sm text-ink-soft">
      {selected.kind === "SEASON"
        ? "Noch keine Makrozyklen geplant."
        : "Noch keine untergeordneten Zyklen geplant."}
    </div>
  );
}

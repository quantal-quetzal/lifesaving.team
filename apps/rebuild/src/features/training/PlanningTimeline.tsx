import { labelPlanNode } from "@/features/training/planningModel";
import type { PlanNode } from "@/features/training/planningModel";
import { plainDate, plainDay } from "@/features/training/planningDates";

import { dateLabel } from "./planningDates";
import { CycleTimeline } from "./CycleTimeline";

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
    return (
      <div className="mt-7">
        <CycleTimeline
          startDate={selected.startDate}
          endDate={selected.endDate}
          cycles={children.map((node) => ({
            ...node,
            label: labelPlanNode(node, nodes),
          }))}
          highlights={selected.highlights ?? []}
          onSelect={(index) => onSelect(children[index]!.id)}
        />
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

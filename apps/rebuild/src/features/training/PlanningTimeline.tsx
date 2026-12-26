import { displayEvents } from "./holidayDisplay";
import { seasonEvents, intersects, adjustEvents } from "./seasonEvents";
import { EventList, EventNotices } from "./EventStrip";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { phaseNames, labelPlanNode, type PlanNode } from "./planningModel";
import { dateLabel, duration, plainDay, plainDate } from "./planningDates";
import { CycleTimeline } from "./CycleTimeline";
export function PlanningTimeline({
  selected,
  children,
  nodes,
  onSelect,
  actions,
}: {
  selected: PlanNode;
  children: PlanNode[];
  nodes: PlanNode[];
  onSelect: (id: string) => void;
  actions: (node: PlanNode) => ReactNode;
}) {
  const season = nodes.find((n) => n.kind === "SEASON");
  const all = seasonEvents(season ?? {});
  const events = displayEvents(
    all,
    season?.holidayState,
    {
      start: selected.startDate,
      end: selected.endDate,
    },
    season?.publicHolidayState,
  ).filter((e) =>
    intersects(e, { start: selected.startDate, end: selected.endDate }),
  );
  const longest = Math.max(
    1,
    ...children.map((c) => plainDay(c.endDate) - plainDay(c.startDate) + 1),
  );
  if (selected.kind === "MICRO")
    return (
      <>
        <EventList events={events} />
        <div
          className="grid grid-cols-7 divide-x divide-ink/10"
          aria-label="Trainingswoche Montag bis Sonntag"
        >
          {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((day, i) => {
            const date = plainDate(plainDay(selected.startDate) + i);
            const race = events.find((e) =>
              intersects(e, { start: date, end: date }),
            );
            return (
              <time
                key={day}
                dateTime={date}
                title={race?.title || dateLabel(date)}
                className={
                  "py-5 text-center " +
                  (race ? "bg-coral/20" : i > 4 ? "bg-paper" : "")
                }
              >
                <span className="block text-xs text-ink-soft">{day}</span>
                <strong className="text-lg">{Number(date.slice(-2))}</strong>
                {race && <span className="sr-only"> Hauptwettkampf</span>}
              </time>
            );
          })}
        </div>
      </>
    );
  return (
    <div className="divide-y divide-ink/15">
      <EventList
        compact={children.some((n) => n.kind === "MACRO")}
        events={events}
      />
      {selected.kind === "SEASON" && (
        <EventNotices
          feedback={
            adjustEvents(
              { start: selected.startDate, end: selected.endDate },
              all,
            ).feedback
          }
        />
      )}
      {children.map((node, i) => {
        const open = () => onSelect(node.id);
        const range = { start: node.startDate, end: node.endDate };
        if (node.kind === "MACRO")
          return (
            <CycleTimeline
              events={events}
              longest={longest}
              key={node.id}
              number={i + 1}
              open={open}
              range={range}
              title={
                season?.highlights?.find((h) => h.date === node.highlightDate)
                  ?.title
              }
              highlight={node.highlightDate}
              actions={actions(node)}
              phases={nodes
                .filter((n) => n.parentId === node.id)
                .map((n) => ({
                  start: n.startDate,
                  end: n.endDate,
                  type: n.mesocycleType,
                  occurrence: n.occurrence,
                  open: () => onSelect(n.id),
                }))}
            />
          );
        const race = season?.highlights?.find(
          (h) => h.date >= range.start && h.date <= range.end,
        );
        return (
          <div key={node.id} className="flex items-center gap-1 px-3 sm:px-5">
            <button
              className="flex min-w-0 flex-1 items-center gap-2 rounded py-3 text-left text-sm hover:underline"
              onClick={open}
            >
              <span className="grid flex-1 gap-1 sm:grid-cols-[1fr_auto] sm:items-center">
                <strong>
                  {labelPlanNode(node, nodes)}
                  {node.mesocycleType && " · " + phaseNames[node.mesocycleType]}
                </strong>
                <span className="text-ink-soft">
                  {dateLabel(range.start)} – {dateLabel(range.end)}
                  {node.kind !== "MICRO" && " · " + duration(range)}
                </span>
                {race && (
                  <span className="text-xs font-bold sm:col-span-2">
                    {race.title || "Hauptwettkampf"} · {dateLabel(race.date)}
                  </span>
                )}
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </button>
            {actions(node)}
          </div>
        );
      })}
    </div>
  );
}

import { labelPlanNode, type PlanNode } from "../planningModel";
import {
  dayEffects,
  seasonEvents,
  eventName,
  loadLabels,
} from "../seasonEvents";

export function cycleContext(nodes: PlanNode[], date: string) {
  const active = nodes.filter((n) => n.startDate <= date && date <= n.endDate);
  const path: PlanNode[] = [];
  let parent: PlanNode["parentId"] = null;
  for (const kind of ["SEASON", "MACRO", "MESO", "MICRO"]) {
    const node = active.find((n) => n.kind === kind && n.parentId === parent);
    if (!node) break;
    path.push(node);
    parent = node.id;
  }
  const effects = dayEffects(seasonEvents(path[0] ?? {}), date);
  function cap(key: "maxZone" | "maxMeters") {
    const values = path.flatMap((n) => (n[key] ? [n[key]] : []));
    return values.length ? Math.min(...values) : undefined;
  }
  const maxZone = cap("maxZone"),
    maxMeters = cap("maxMeters");
  const summary = [
    ...path.map((n) => labelPlanNode(n, nodes)),
    maxMeters && "max. " + maxMeters + " m",
    maxZone && "max. BZ " + maxZone,
    ...effects.sources.map(eventName),
    effects.load === "reduce"
      ? loadLabels.reduce
      : effects.load === "increase"
        ? loadLabels.increase
        : undefined,
    effects.availability === "less" && "Eingeschränkte Verfügbarkeit",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    summary,
    stage: path[0]?.trainingStage,
    profile: path[0]?.distanceProfile,
    phase: path[2]?.mesocycleType,
    maxZone,
    maxMeters,
    blocked: effects.blocked,
    load: effects.load,
  };
}

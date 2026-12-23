import type { Id } from "../../../convex/_generated/dataModel";
import { isoWeekLabel } from "@/features/training/planningDates";

export const planLabels = {
  SEASON: "Saison",
  MACRO: "Makrozyklus",
  MESO: "Mesozyklus",
  MICRO: "Planwoche",
} as const;

export type PlanKind = keyof typeof planLabels;
export type SeasonHighlight = {
  title: string;
  startDate: string;
  endDate: string;
};
export type PlanNode = {
  id: Id<"trainingPlans">;
  groupId: Id<"trainingGroups">;
  parentId: Id<"trainingPlans"> | null;
  kind: PlanKind;
  startDate: string;
  endDate: string;
  updatedAt: number;
  highlights?: SeasonHighlight[];
};
export type PlanDraft = {
  nodeId?: Id<"trainingPlans">;
  expectedUpdatedAt?: number;
  parentId: Id<"trainingPlans"> | null;
  kind: PlanKind;
  startDate: string;
  endDate: string;
};

export function labelPlanNode(node: PlanNode, nodes: PlanNode[]) {
  if (node.kind === "SEASON")
    return `Saison ${node.startDate.slice(0, 4)}${node.startDate.slice(0, 4) !== node.endDate.slice(0, 4) ? `–${node.endDate.slice(0, 4)}` : ""}`;
  if (node.kind === "MICRO") return isoWeekLabel(node.startDate);
  const index =
    nodes
      .filter(
        (item) => item.parentId === node.parentId && item.kind === node.kind,
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .findIndex((item) => item.id === node.id) + 1;
  return `${planLabels[node.kind]} ${index}`;
}

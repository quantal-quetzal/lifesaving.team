import type { HolidayState } from "./holidayStates";
import type { AdditionalEvent, Highlight } from "./seasonEvents";
import type { MesocycleType, SeasonConfig } from "./seasonPeriodization";
import type { Id } from "../../../convex/_generated/dataModel";
import { isoWeekLabel } from "@/features/training/planningDates";

export const planLabels = {
  SEASON: "Saison",
  MACRO: "Makrozyklus",
  MESO: "Mesozyklus",
  MICRO: "Trainingswoche",
} as const;

export type PlanKind = keyof typeof planLabels;

export type { MesocycleType } from "./seasonPeriodization";
export function phaseLabel(type: MesocycleType, occurrence = 1) {
  const short = {
    INTRODUCTION: "EZ",
    BASE: "GZ",
    PREPARATION: "VZ",
    COMPETITION: "WZ",
    TRANSITION: "ÜZ",
  }[type];
  return type === "BASE" ? short + occurrence : short;
}
export type SeasonHighlight = Highlight;
export type PlanNode = Pick<
  SeasonConfig,
  "trainingStage" | "distanceProfile"
> & {
  id: Id<"trainingPlans">;
  groupId: Id<"trainingGroups">;
  parentId: Id<"trainingPlans"> | null;
  kind: PlanKind;
  startDate: string;
  endDate: string;
  updatedAt: number;
  highlightDate?: string;
  transitionWeeks?: number;
  mesocycleType?: MesocycleType;
  occurrence?: number;
  highlights?: SeasonHighlight[];
  events?: AdditionalEvent[];
  holidayState?: HolidayState;
  publicHolidayState?: HolidayState;
  maxMeters?: number;
  maxZone?: number;
};
export type PlanDraft = {
  maxMeters?: number | null;
  maxZone?: number | null;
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
  if (node.kind === "MESO" && node.mesocycleType) {
    return phaseLabel(node.mesocycleType, node.occurrence);
  }
  const index =
    nodes
      .filter(
        (item) => item.parentId === node.parentId && item.kind === node.kind,
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .findIndex((item) => item.id === node.id) + 1;
  return `${planLabels[node.kind]} ${index}`;
}

export const phaseNames = {
  INTRODUCTION: "Einstieg",
  BASE: "Grundlagen",
  PREPARATION: "Vorbereitung",
  COMPETITION: "Wettkampf",
  TRANSITION: "Übergang",
};

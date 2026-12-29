import type { MesocycleType, PlanningFeedback } from "../seasonPeriodization";
import type { PlanNode } from "../planningModel";
import { plainDay } from "../planningDates";
export type Reference = { distanceMeters: number; durationMinutes: number };
export type Range = [number, number];
type Point = [
  position: number,
  volume: number,
  share: number,
  distance: Range,
  rest: Range,
  zone: Range,
];
export const version = "2026.12-v1";
const profiles: Record<MesocycleType, Point[]> = {
  INTRODUCTION: [
    [0, 60, 25, [50, 100], [20, 30], [1, 2]],
    [0.5, 75, 30, [50, 150], [15, 25], [2, 3]],
    [1, 85, 35, [100, 200], [15, 25], [2, 3]],
  ],
  BASE: [
    [0, 85, 40, [100, 200], [15, 25], [2, 3]],
    [1 / 3, 95, 45, [100, 200], [15, 20], [3, 3]],
    [2 / 3, 105, 50, [100, 200], [10, 20], [3, 4]],
    [1, 80, 35, [100, 200], [20, 30], [2, 3]],
  ],
  PREPARATION: [
    [0, 90, 35, [50, 100], [30, 60], [4, 5]],
    [1 / 3, 85, 30, [50, 100], [45, 90], [5, 6]],
    [2 / 3, 80, 20, [25, 50], [60, 120], [6, 7]],
    [1, 75, 15, [25, 50], [90, 180], [6, 7]],
  ],
  COMPETITION: [
    [0, 75, 20, [25, 50], [60, 120], [5, 7]],
    [0.5, 65, 15, [25, 50], [90, 150], [6, 7]],
    [1, 55, 10, [12.5, 25], [120, 180], [7, 8]],
  ],
  TRANSITION: [
    [0, 30, 0, [0, 0], [0, 0], [1, 1]],
    [1, 50, 0, [0, 0], [0, 0], [1, 2]],
  ],
};
export const messages = {
  MISSING_REFERENCE_VOLUME: "Referenzumfang fehlt",
  FALLBACK_LOAD_PROFILE: "Basisprofil",
  MISSING_PACE_DATA: "Tempo fehlt",
  TIME_ESTIMATE_UNVERIFIED: "Zeit ungeprüft",
  INSUFFICIENT_SESSION_TIME: "Zeit reicht nicht",
  MAIN_SET_NOT_FEASIBLE: "Keine passende Hauptserie",
  SECONDARY_SET_SKIPPED: "Zweite Serie entfällt",
  VOLUME_ADJUSTED: "Umfang angepasst",
  INCOMPATIBLE_POOL_LENGTH: "Teilstrecken passen nicht zur Bahnlänge",
  MANUAL_OVERRIDE: "Manuelle Vorgabe",
  RECOVERY_REVIEW_REQUIRED: "Erholung prüfen",
  CONFLICTING_TRAINING_OBJECTIVES: "Schwerpunkt prüfen",
};
export type LoadCode = keyof typeof messages;
export function notice(
  code: LoadCode,
  severity: PlanningFeedback["severity"] = "info",
): Omit<PlanningFeedback, "code"> & { code: LoadCode } {
  return { scope: "MICROCYCLE", severity, code };
}
type Config = Pick<PlanNode, "trainingStage" | "distanceProfile">;
type Parameters = { distance: Range; rest: Range; zone: Range; share: number };
const technical: Parameters = {
  distance: [50, 100],
  rest: [20, 30],
  zone: [1, 3],
  share: 0.25,
};
const variants: Record<
  NonNullable<Config["distanceProfile"]>,
  Partial<Record<MesocycleType, Partial<Parameters>>>
> = {
  SPRINT: {},
  MIDDLE: {
    PREPARATION: { distance: [50, 150], zone: [4, 5] },
    COMPETITION: { distance: [50, 100], zone: [5, 6] },
  },
  LONG: {
    BASE: { distance: [200, 400], share: 0.5 },
    PREPARATION: {
      distance: [100, 300],
      zone: [3, 5],
      rest: [20, 40],
      share: 0.4,
    },
    COMPETITION: { distance: [100, 200], zone: [4, 5], rest: [30, 60] },
  },
  ALLROUND: {
    PREPARATION: { distance: [50, 100], zone: [3, 4], rest: [20, 40] },
    COMPETITION: { distance: [25, 100], zone: [3, 5], rest: [30, 60] },
  },
};
export function profile(
  type: MesocycleType,
  index: number,
  count: number,
  config: Config = {},
) {
  if (
    !Number.isSafeInteger(index) ||
    !Number.isSafeInteger(count) ||
    index < 0 ||
    index >= count
  )
    throw new RangeError("Invalid week");
  const position =
    count > 1
      ? index / (count - 1)
      : type === "COMPETITION"
        ? 1
        : type === "TRANSITION"
          ? 0
          : 0.5;
  const points = profiles[type];
  const i = points.findIndex((p, j) => j > 0 && p[0] >= position);
  const a = points[i - 1],
    b = points[i];
  const t = (position - a[0]) / (b[0] - a[0]);
  const mix = (l: number, r: number) => l + (r - l) * t;
  const pair = (k: 3 | 4): Range => [
    mix(a[k][0], b[k][0]),
    mix(a[k][1], b[k][1]),
  ];
  const beginner = !config.trainingStage || config.trainingStage === "GLT";
  const specific = type === "PREPARATION" || type === "COMPETITION";
  const override =
    beginner && specific
      ? technical
      : variants[
          beginner ? "ALLROUND" : (config.distanceProfile ?? "ALLROUND")
        ][type];
  const fallback =
    config.trainingStage !== "ABT" || config.distanceProfile !== "SPRINT";
  return {
    version,
    type,
    index,
    count,
    trainingStage: config.trainingStage,
    distanceProfile: config.distanceProfile,
    volume: mix(a[1], b[1]) / 100,
    share: mix(a[2], b[2]) / 100,
    distance: pair(3),
    rest: pair(4),
    zone: [...(t <= 0.5 + Number.EPSILON ? a : b)[5]] as Range,
    ...override,
    feedback: fallback ? [notice("FALLBACK_LOAD_PROFILE")] : [],
  };
}
export type Profile = ReturnType<typeof profile> & { occurrence?: number };
export function profileAt(nodes: PlanNode[], monday: string) {
  const phase = nodes.find(
    (n) => n.kind === "MESO" && n.startDate <= monday && n.endDate >= monday,
  );
  if (!phase?.mesocycleType) return;
  const macro = nodes.find((n) => n.id === phase.parentId);
  const season = nodes.find((n) => n.id === macro?.parentId);
  if (!season) return;
  const first = plainDay(phase.startDate);
  const index = (plainDay(monday) - first) / 7;
  const count = (plainDay(phase.endDate) - first + 1) / 7;
  if (!Number.isInteger(index) || !Number.isInteger(count) || index >= count)
    return;
  return {
    ...profile(phase.mesocycleType, index, count, season),
    occurrence: phase.occurrence,
  };
}
export function validReference(r: Reference) {
  return (
    Number.isSafeInteger(r.distanceMeters) &&
    r.distanceMeters > 0 &&
    r.distanceMeters <= 100000 &&
    Number.isSafeInteger(r.durationMinutes) &&
    r.durationMinutes > 0 &&
    r.durationMinutes <= 1440
  );
}
export function target(
  reference: Reference | undefined,
  minutes: number,
  volume: number,
  pool = 25,
) {
  if (
    !reference ||
    !validReference(reference) ||
    !Number.isFinite(minutes) ||
    minutes <= 0 ||
    minutes > 1440 ||
    !Number.isFinite(volume) ||
    volume < 0 ||
    volume > 10 ||
    !Number.isFinite(pool) ||
    pool < 1 ||
    pool > 100
  )
    return;
  const step = 50 % pool === 0 ? 50 : pool;
  return (
    Math.round(
      ((reference.distanceMeters / reference.durationMinutes) *
        minutes *
        volume) /
        step,
    ) * step
  );
}
export const meters = (value: number) => value.toLocaleString("de-DE") + " m";

import type { MesocycleType, PlanningFeedback } from "../seasonPeriodization";
import type { PlanNode } from "../planningModel";
import { plainDay } from "../planningDates";
export type Reference = { distanceMeters: number; durationMinutes: number };
export type Range = [number, number];
import { resolvePhase } from "./profiles";
import { version } from "./profiles";
export { version };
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
  const { points, override, character, fallback, sprint } = resolvePhase(
    type,
    config,
    position,
  );
  const i = points.findIndex((p, j) => j > 0 && p[0] >= position);
  const a = points[i - 1],
    b = points[i];
  const t = (position - a[0]) / (b[0] - a[0]);
  const mix = (l: number, r: number) => l + (r - l) * t;
  const pair = (k: 3 | 4): Range => [
    mix(a[k][0], b[k][0]),
    mix(a[k][1], b[k][1]),
  ];
  return {
    sprint,
    character: sprint ? "Schnelligkeit" : character,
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
    ...(sprint
      ? {
          zone: [8, 8] as Range,
          distance: [sprint.fast, sprint.fast] as Range,
          rest: sprint.rest,
          share: 0,
        }
      : {}),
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

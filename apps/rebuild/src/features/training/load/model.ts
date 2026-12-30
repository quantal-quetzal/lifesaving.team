import type { MesocycleType, PlanningFeedback } from "../seasonPeriodization";
import type { PlanNode } from "../planningModel";
import { plainDay } from "../planningDates";
export type Reference = { distanceMeters: number; durationMinutes: number };
export type Range = [number, number];
import { resolvePhase, version } from "./profiles";
export { version };
export const messages = {
  MISSING_REFERENCE_VOLUME: "Referenzumfang fehlt",
  FALLBACK_LOAD_PROFILE: "Basisprofil",
  MAIN_SET_NOT_FEASIBLE: "Keine passende Hauptserie",
  MANUAL_OVERRIDE: "Manuelle Vorgabe",
};
export type LoadCode = keyof typeof messages;
export function notice(
  code: LoadCode,
  severity: PlanningFeedback["severity"] = "info",
): Omit<PlanningFeedback, "code"> & { code: LoadCode } {
  return { scope: "MICROCYCLE", severity, code };
}
type Config = Pick<PlanNode, "trainingStage" | "distanceProfile">;
export function profile(...args: Parameters<typeof profileSteps>) {
  return profileSteps(...args).value;
}
export function profileSteps(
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
  const { points, volumes, override, pattern, cap, fallback, sprint } =
    resolvePhase(type, config, position);
  const i = points.findIndex((p, j) => j > 0 && p[0] >= position);
  const a = points[i - 1],
    b = points[i];
  const t = (position - a[0]) / (b[0] - a[0]);
  const mix = (l: number, r: number) => l + (r - l) * t;
  const nearest = t <= 0.5 + Number.EPSILON ? a : b;
  const segment = Math.min(2, Math.floor(position * 3));
  const fraction = position * 3 - segment;
  const start = volumes[segment],
    end = volumes[segment + 1];
  const value = {
    sprint,
    pattern,
    cap,
    version,
    type,
    index,
    count,
    trainingStage: config.trainingStage,
    distanceProfile: config.distanceProfile,
    volume: (start + fraction * (end - start)) / 100,
    share: mix(a[1], b[1]) / 100,
    distance: [mix(a[2][0], b[2][0]), mix(a[2][1], b[2][1])] as Range,
    zone: [...nearest[3]] as Range,
    pyramid: nearest[4] ?? ([3, 4] as const),
    ...override,
    ...(sprint
      ? {
          zone: [8, 8] as Range,
          distance: [sprint.fast, sprint.fast] as Range,
        }
      : {}),
    feedback: fallback ? [notice("FALLBACK_LOAD_PROFILE")] : [],
  };
  return {
    value,
    position,
    volumeSteps: { volumes, segment, fraction, start, end },
    points,
    a,
    b,
    t,
    nearest,
    override,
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
export function target(...args: Parameters<typeof targetSteps>) {
  return targetSteps(...args)?.rounded;
}
export function targetSteps(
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
  const raw =
    (reference.distanceMeters / reference.durationMinutes) * minutes * volume;
  return { raw, step, rounded: Math.round(raw / step) * step };
}
export const meters = (value: number) => value.toLocaleString("de-DE") + " m";

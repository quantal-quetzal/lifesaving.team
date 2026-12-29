import { notice, type Range } from "./model";
import type { Recommendation } from "./week";

export const rules = {
  distances: [
    12.5, 25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500,
  ],
  tolerance: 0.1,
  primaryShare: 0.65,
  minDouble: 45,
  secondaryCap: 150,
  reserve: 0.12,
  extraSetSeconds: 90,
  speed: {
    distance: [12.5, 25] as Range,
    rest: [60, 90] as Range,
    zone: [8, 8] as Range,
  },
};
export type TimingCheck = {
  primary?: number;
  other?: number;
  speed?: number;
  secondary?: boolean;
  allowShort?: boolean;
};
type SetSpec = { label: string; distance: Range; rest: Range; zone: Range };
export type Corridor = SetSpec & { volume?: Range; target?: number };
type Status = "FEASIBLE" | "UNVERIFIED" | "CONFLICT";
const roundRest = (seconds: number) => {
  const step = seconds > 90 ? 15 : 5;
  return Math.round(seconds / step) * step;
};
const valid = (v?: number): v is number =>
  v !== undefined && Number.isFinite(v) && v > 0 && v <= 3600;
function options(
  spec: SetSpec,
  meters: number | undefined,
  pool: number,
  short: boolean,
  cap: number,
) {
  const usable = rules.distances.filter(
    (d) => d % pool === 0 || (short && d < pool && pool % d === 0),
  );
  const lengths = usable.filter(
    (d) => d >= spec.distance[0] && d <= spec.distance[1],
  );
  const rest = spec.rest.map(roundRest) as Range;
  const candidates: { size: number; pause: number; length: number }[] = [];
  if (meters !== undefined) {
    for (const length of lengths) {
      const min = Math.max(
        2,
        Math.ceil((meters * (1 - rules.tolerance)) / length),
      );
      const max = Math.floor(
        Math.min(cap, meters * (1 + rules.tolerance)) / length,
      );
      // Both time constraints are linear in the repetition count.
      for (const n of new Set([min, max, Math.round(meters / length)])) {
        if (n >= min && n <= max)
          candidates.push({
            size: n * length,
            pause: (n - 1) * rest[1],
            length,
          });
      }
    }
  }
  const range = (values: number[]): Range => [
    Math.min(...values),
    Math.max(...values),
  ];
  const corridor: Corridor = {
    label: spec.label,
    rest,
    zone: spec.zone,
    distance: lengths.length ? range(lengths) : spec.distance,
  };
  candidates.sort(
    (a, b) =>
      Math.abs(a.size - (meters ?? 0)) - Math.abs(b.size - (meters ?? 0)) ||
      a.pause - b.pause,
  );
  if (candidates.length) {
    corridor.distance = range(candidates.map((c) => c.length));
    corridor.volume = range(candidates.map((c) => c.size));
    corridor.target = candidates[0].size;
  }
  return { corridor, candidates, compatible: !!lengths.length };
}
export function canAddSpeed(r: Recommendation) {
  return (
    r.primary &&
    r.params.type === "BASE" &&
    r.params.zone[1] <= 4 &&
    r.slot.minutes >= rules.minDouble &&
    r.meters !== undefined
  );
}
export function seriesAdvice(r: Recommendation, t: TimingCheck = {}) {
  const { slot, params, meters } = r;
  const feedback = [...r.feedback];
  const sets: Corridor[] = [];
  const finish = (status: Status) => ({ status, sets, feedback });
  const seconds = slot.minutes * 60;
  const budget = seconds * (1 - rules.reserve);
  if (!params.share) {
    if (!valid(t.other) || meters === undefined) return finish("UNVERIFIED");
    if ((meters * t.other) / 100 > budget) {
      feedback.push(notice("INSUFFICIENT_SESSION_TIME", "warning"));
      return finish("CONFLICT");
    }
    return finish("FEASIBLE");
  }
  const pool = slot.poolMeters ?? 25;
  const main = meters === undefined ? undefined : meters * params.share;
  const spec = { ...params, label: r.label };
  const primary = (size = main) =>
    options(spec, size, pool, !!t.allowShort, meters ?? 0);
  const one = primary();
  if (!one.compatible || (main !== undefined && !one.candidates.length)) {
    feedback.push(
      notice(
        one.compatible ? "MAIN_SET_NOT_FEASIBLE" : "INCOMPATIBLE_POOL_LENGTH",
        "warning",
      ),
    );
    return finish("CONFLICT");
  }
  const verified =
    valid(t.primary) &&
    valid(t.other) &&
    !!slot.poolMeters &&
    meters !== undefined;
  const fits = (
    first: (typeof one.candidates)[number],
    second?: typeof first,
  ) => {
    const remaining = (meters ?? 0) - first.size - (second?.size ?? 0);
    if (remaining < 0) return false;
    const seconds =
      (first.size * (t.primary ?? 0)) / 100 +
      first.pause +
      (remaining * (t.other ?? 0)) / 100 +
      (second
        ? (second.size * (t.speed ?? 0)) / 100 +
          second.pause +
          rules.extraSetSeconds
        : 0);
    return seconds <= budget;
  };
  const wantsTwo =
    t.secondary ?? /sprint|schnelligkeit/i.test(slot.objective ?? "");
  if (wantsTwo && canAddSpeed(r) && main !== undefined) {
    if (verified && valid(t.speed)) {
      const first = primary(main * rules.primaryShare);
      const second = options(
        { ...rules.speed, label: "Schnelligkeit" },
        Math.min(rules.secondaryCap, main * (1 - rules.primaryShare)),
        pool,
        !!t.allowShort,
        rules.secondaryCap,
      );
      for (const a of first.candidates) {
        const b = second.candidates.find((b) => fits(a, b));
        if (b) {
          sets.push(
            { ...first.corridor, target: a.size },
            { ...second.corridor, target: b.size },
          );
          return finish("FEASIBLE");
        }
      }
    }
    feedback.push(notice("SECONDARY_SET_SKIPPED"));
  }
  if (!verified) {
    if (!valid(t.primary) || !valid(t.other))
      feedback.push(notice("MISSING_PACE_DATA"));
    feedback.push(notice("TIME_ESTIMATE_UNVERIFIED"));
    sets.push(one.corridor);
    return finish("UNVERIFIED");
  }
  const match = one.candidates.find((c) => fits(c));
  if (!match) {
    feedback.push(notice("INSUFFICIENT_SESSION_TIME", "warning"));
    return finish("CONFLICT");
  }
  if (match.size !== one.corridor.target)
    feedback.push(notice("VOLUME_ADJUSTED"));
  sets.push({ ...one.corridor, target: match.size });
  return finish("FEASIBLE");
}

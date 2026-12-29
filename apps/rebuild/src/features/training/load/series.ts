import { messages, meters as format, notice, type Range } from "./model";
import type { Pattern } from "./profiles";
import type { Recommendation } from "./week";

type Role = "focus" | "easy" | "medium" | "speed";
type Spec = {
  label: string;
  distance: Range;
  zone: number;
  rest: Range | null;
  cap?: number;
  repetitions: Range;
  sprint?: { fast: number; reps: number };
};
export type SetProposal = Spec & {
  reps?: number;
  length?: number;
  total?: number;
  fastMeters?: number;
};
const combinations: Record<Pattern, Role[]> = {
  pyramidal: ["focus", "medium", "speed"],
  polarized: ["easy", "focus"],
  threshold: ["focus", "easy", "speed"],
  recovery: ["focus"],
};
export const rules = {
  distances: [25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500],
  minutes: [0, 45, 75],
  weights: [[1], [0.7, 0.3], [0.6, 0.3, 0.1]],
  minimumReps: 2,
  maximumReps: 40,
  aerobicCeiling: 3,
  mediumCeiling: { GLT: 4, ABT: 5, AST: 5, HLT: 5 },
  tolerance: 0.25,
  speed: { fast: 12.5, reps: 8 },
};
type Stage = NonNullable<Recommendation["params"]["trainingStage"]>;
function frame(
  distance: Range,
  rest: Range | null,
  cap?: number,
  repetitions: Range = [rules.minimumReps, rules.maximumReps],
) {
  return { distance, rest, cap, repetitions };
}
const advanced = {
  1: frame([100, 400], [0, 10]),
  2: frame([100, 400], [10, 20]),
  3: frame([100, 200], [10, 20]),
  4: frame([50, 150], [30, 60]),
  5: frame([50, 100], [60, 90]),
  6: frame([50, 150], null, 400),
  7: frame([25, 75], [60, 180], 250),
  8: frame([12.5, 25], [90, 240], undefined, [2, 8]),
};
export const zones: Record<
  Stage,
  Partial<Record<number, ReturnType<typeof frame>>>
> = {
  GLT: {
    1: frame([50, 100], [0, 10]),
    2: frame([50, 100], [10, 20]),
    3: frame([50, 100], [10, 20]),
    4: frame([50, 50], [30, 60]),
    8: frame([10, 12.5], [90, 240], undefined, [2, 8]),
  },
  ABT: {
    1: frame([50, 200], [0, 10]),
    2: frame([100, 200], [10, 20]),
    3: frame([50, 150], [10, 20]),
    4: frame([50, 100], [30, 60]),
    5: frame([50, 50], [60, 90]),
    6: frame([50, 100], null, 200),
    7: frame([25, 50], [60, 180], 150),
    8: frame([10, 15], [90, 240], undefined, [2, 8]),
  },
  AST: advanced,
  HLT: {
    ...advanced,
    4: frame([50, 200], [30, 60]),
    6: frame([50, 200], null, 400),
  },
};
function choices(
  spec: Spec,
  target: number,
  pool: number,
  limit: number,
): SetProposal[] {
  const result: SetProposal[] = [];
  const { sprint, cap, distance } = spec;
  const lengths = sprint
    ? [pool].filter(
        (l) =>
          l >= sprint.fast &&
          sprint.fast >= distance[0] &&
          sprint.fast <= distance[1],
      )
    : rules.distances.filter(
        (l) => l % pool === 0 && l >= distance[0] && l <= distance[1],
      );
  const desired = Math.min(target, cap ?? Infinity);
  for (const length of lengths) {
    const max = Math.min(
      spec.repetitions[1],
      Math.floor(limit / length),
      Math.floor((cap ?? Infinity) / length),
      sprint?.reps ?? Math.floor((desired * (1 + rules.tolerance)) / length),
    );
    const min =
      sprint || (cap && spec.zone >= 6)
        ? spec.repetitions[0]
        : Math.max(
            spec.repetitions[0],
            Math.ceil((desired * (1 - rules.tolerance)) / length),
          );
    const ideal = sprint
      ? max
      : Math.min(max, Math.max(min, Math.round(desired / length)));
    for (let reps = ideal; reps >= min; reps--) {
      result.push({
        ...spec,
        length,
        reps,
        total: length * reps,
        fastMeters: sprint ? reps * sprint.fast : undefined,
      });
    }
  }
  return result.sort((a, b) =>
    sprint
      ? b.reps! - a.reps!
      : Math.abs(a.total! - desired) - Math.abs(b.total! - desired) ||
        a.reps! - b.reps!,
  );
}

export function seriesAdvice(r: Recommendation) {
  const { slot, params: p, meters } = r;
  const feedback = [...r.feedback];
  const finish = (sets: SetProposal[] = []) => ({ sets, feedback });
  const pool = slot.poolMeters ?? 25;
  if (!p.share) return finish();
  const frames = zones[p.trainingStage ?? "GLT"];
  function prescription(zone: number, label: string, preferred?: Range): Spec {
    const bounds = frames[zone]!;
    const { distance } = bounds;
    const low = Math.max(distance[0], preferred?.[0] ?? 0);
    const high = Math.min(distance[1], preferred?.[1] ?? Infinity);
    return {
      ...bounds,
      label,
      zone,
      distance: low <= high ? [low, high] : distance,
    };
  }
  if (!frames[p.zone[1]]) {
    feedback.push(notice("MAIN_SET_NOT_FEASIBLE", "warning"));
    return finish();
  }
  const main = prescription(p.zone[1], r.label, p.distance);
  const focus: Spec = {
    ...main,
    cap: p.cap === undefined ? main.cap : Math.min(p.cap, main.cap ?? Infinity),
    sprint: p.sprint,
  };
  if (meters === undefined) {
    feedback.push(notice("MISSING_REFERENCE_VOLUME", "warning"));
    return finish([focus]);
  }
  const roles = combinations[p.pattern];
  const max = r.allowExtras
    ? Math.min(
        roles.length,
        rules.minutes.filter((m) => slot.minutes >= m).length,
      )
    : 1;
  const budget = meters * p.share;
  for (let count = max; count >= 1; count--) {
    const selected: Role[] = count === 1 ? ["focus"] : roles.slice(0, count);
    if (
      count === 2 &&
      p.pattern === "pyramidal" &&
      /sprint|schnelligkeit/i.test(slot.objective ?? "")
    )
      selected[1] = "speed";
    const specs = selected.map((role): Spec => {
      if (role === "focus") {
        if (count > 1 && p.pattern === "pyramidal")
          return prescription(
            Math.min(rules.aerobicCeiling, focus.zone),
            r.label,
            p.distance,
          );
        return focus;
      }
      if (role === "medium") {
        const zone = rules.mediumCeiling[p.trainingStage ?? "GLT"];
        return prescription(
          zone,
          zone === 4 ? "Intensive Grundlage" : "VO2max",
        );
      }
      if (role === "easy") return prescription(2, "Grundlage");
      return { ...prescription(8, "Schnelligkeit"), sprint: rules.speed };
    });
    const options = specs.map((spec, i) => {
      const goal = budget * rules.weights[count - 1][i];
      const candidates = choices(
        spec,
        goal,
        pool,
        selected[i] === "speed"
          ? Math.min(meters, goal * (1 + rules.tolerance))
          : meters,
      );
      // Don't cut a prescribed sprint block just to fit a second set.
      return count > 1 && selected[i] === "focus" && spec.sprint
        ? candidates.filter((c) => c.reps === spec.sprint?.reps)
        : candidates;
    });
    if (options.some((list) => !list.length)) continue;
    // Search in priority order, preserving the key stimulus before optional metres.
    const order = selected
      .map((_, i) => i)
      .sort(
        (a, b) =>
          Number(selected[b] === "focus") - Number(selected[a] === "focus"),
      );
    const sets: SetProposal[] = [];
    let remaining = meters;
    const minimum = options.map((list) =>
      Math.min(...list.map((s) => s.total!)),
    );
    let reserved = minimum.reduce((a, b) => a + b, 0);
    if (reserved > remaining) continue;
    for (const i of order) {
      reserved -= minimum[i];
      const set = options[i].find((s) => s.total! <= remaining - reserved)!;
      sets[i] = set;
      remaining -= set.total!;
    }
    return finish(sets);
  }
  feedback.push(notice("MAIN_SET_NOT_FEASIBLE", "warning"));
  return finish();
}
export function range([a, b]: Range) {
  return a === b
    ? a.toLocaleString("de-DE")
    : a.toLocaleString("de-DE") + "–" + b.toLocaleString("de-DE");
}
export function describeSet(s: SetProposal) {
  const work =
    s.reps && s.length
      ? s.reps + " × " + format(s.length)
      : "TS " + range(s.distance) + " m";
  const detail =
    s.sprint && s.length
      ? " · je " +
        format(s.sprint.fast) +
        " schnell" +
        (s.length > s.sprint.fast
          ? " + " + format(s.length - s.sprint.fast) + " locker"
          : "")
      : "";
  const pause = s.rest ? range(s.rest) + " s" : "wettkampfspezifisch";
  return work + detail + " · P. " + pause + " · BZ " + s.zone;
}

export function proposal(rec: Recommendation) {
  const { sets, feedback } = seriesAdvice(rec);
  const total = sets.reduce((sum, s) => sum + (s.total ?? 0), 0);
  const target =
    rec.meters === undefined
      ? Math.round(rec.params.volume * 100) + " %"
      : format(rec.meters);
  const notes: string[] = feedback
    .filter((f) => f.severity === "warning")
    .map((f) => messages[f.code]);
  if (!rec.slot.poolMeters && sets.length) notes.push("25-m-Bahn angenommen");
  if (sets.some((s) => s.sprint))
    notes.push("Sprints ausgeruht schwimmen, vollständig erholen.");
  if (!rec.params.share) notes.push("Erholung ohne feste Hauptserie");
  return {
    target,
    notes,
    rows: sets.map((s, i) => ({
      title: "HS " + (i + 1) + " · " + s.label,
      detail: describeSet(s),
      volume: s.total ? format(s.total) : "",
    })),
    balance:
      total && rec.meters !== undefined
        ? format(total) +
          (sets.length === 1 ? " Hauptserie · " : " Hauptserien · ") +
          format(rec.meters - total) +
          " frei"
        : "",
  };
}

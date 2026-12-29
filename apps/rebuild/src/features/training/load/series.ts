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
  minimumZoneFiveMeters: 200,
  zoneFivePreference: { length: 100, tolerance: 0.1 },
  tolerance: 0.25,
  speed: { fast: 12.5, reps: 8 },
};
type Stage = NonNullable<Recommendation["params"]["trainingStage"]>;
// Each row starts at the indicated working distance in metres.
const pauses: Record<number, [from: number, seconds: Range][]> = {
  1: [[0, [0, 0]]],
  2: [
    [0, [10, 10]],
    [100, [10, 15]],
    [200, [15, 20]],
  ],
  3: [
    [0, [10, 15]],
    [100, [15, 20]],
    [200, [20, 30]],
  ],
  4: [
    [0, [15, 20]],
    [100, [20, 30]],
    [150, [25, 35]],
    [200, [30, 45]],
  ],
  5: [
    [0, [20, 30]],
    [75, [25, 35]],
    [100, [30, 40]],
  ],
  6: [],
  7: [
    [0, [60, 90]],
    [50, [90, 120]],
    [75, [120, 180]],
  ],
  8: [[0, [90, 240]]],
};
export function restFor(zone: number, length: number): Range | null {
  let rest: Range | null = null;
  for (const [from, seconds] of pauses[zone]) {
    if (length < from) break;
    rest = seconds;
  }
  return rest;
}
function frame(
  distance: Range,
  cap?: number,
  repetitions: Range = [rules.minimumReps, rules.maximumReps],
) {
  return { distance, cap, repetitions };
}
const advanced = {
  1: frame([100, 400]),
  2: frame([100, 400]),
  3: frame([100, 200]),
  4: frame([50, 150]),
  5: frame([50, 100]),
  6: frame([50, 150], 400),
  7: frame([25, 75], 250),
  8: frame([12.5, 25], undefined, [2, 8]),
};
export const zones: Record<
  Stage,
  Partial<Record<number, ReturnType<typeof frame>>>
> = {
  GLT: {
    1: frame([50, 100]),
    2: frame([50, 100]),
    3: frame([50, 100]),
    4: frame([50, 50]),
    8: frame([10, 12.5], undefined, [2, 8]),
  },
  ABT: {
    1: frame([50, 200]),
    2: frame([100, 200]),
    3: frame([50, 150]),
    4: frame([50, 100]),
    5: frame([50, 50]),
    6: frame([50, 100], 200),
    7: frame([25, 50], 150),
    8: frame([10, 15], undefined, [2, 8]),
  },
  AST: advanced,
  HLT: {
    ...advanced,
    4: frame([50, 200]),
    6: frame([50, 200], 400),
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
        rest: restFor(spec.zone, sprint?.fast ?? length),
        length,
        reps,
        total: length * reps,
        fastMeters: sprint ? reps * sprint.fast : undefined,
      });
    }
  }
  if (!result.length && spec.zone <= 2) {
    for (const length of lengths) {
      if (
        length <= limit &&
        Math.abs(length - desired) <= desired * rules.tolerance
      )
        result.push({ ...spec, rest: [0, 0], length, reps: 1, total: length });
    }
  }
  const preference = rules.zoneFivePreference;
  const preferred = (set: SetProposal) =>
    spec.zone === 5 &&
    set.length === preference.length &&
    Math.abs(set.total! - desired) <= desired * preference.tolerance;
  return result.sort((a, b) =>
    sprint
      ? b.reps! - a.reps!
      : Number(preferred(b)) - Number(preferred(a)) ||
        Math.abs(a.total! - desired) - Math.abs(b.total! - desired) ||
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
    const allowed: Range = low <= high ? [low, high] : distance;
    const min = restFor(zone, allowed[0]);
    const max = restFor(zone, allowed[1]);
    return {
      ...bounds,
      rest: min && max ? [min[0], max[1]] : null,
      label,
      zone,
      distance: allowed,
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
    const weights = rules.weights[count - 1];
    const specs = selected.map((role, i): Spec => {
      if (role === "focus") {
        if (count > 1 && p.pattern === "pyramidal")
          return prescription(
            p.pyramid[0],
            p.pyramid[0] === 2 ? "Extensive Grundlage" : r.label,
            p.distance,
          );
        return focus;
      }
      if (role === "medium") {
        const requested = p.pyramid[1];
        const zone =
          requested === 5 &&
          (!frames[5] || budget * weights[i] < rules.minimumZoneFiveMeters)
            ? 4
            : requested;
        return prescription(
          zone,
          {
            3: "Intensive aerobe Grundlage",
            4: "Intensive Grundlage",
            5: "Hohe aerobe Intensität",
          }[zone],
        );
      }
      if (role === "easy") return prescription(2, "Grundlage");
      return { ...prescription(8, "Schnelligkeit"), sprint: rules.speed };
    });
    const options = specs.map((spec, i) => {
      const goal = budget * weights[i];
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
      ? s.reps === 1
        ? format(s.length) + " am Stück"
        : s.reps + " × " + format(s.length)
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
  return (
    work +
    detail +
    (s.reps === 1 ? "" : s.zone === 1 ? " · ohne Pause" : " · P. " + pause) +
    " · BZ " +
    s.zone
  );
}

export function orderedSets(sets: SetProposal[]) {
  return sets.slice().sort((a, b) => Number(!!b.sprint) - Number(!!a.sprint));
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
    notes.push(
      "Sprints nach dem Einschwimmen zuerst. Vollständig erholen, bei Tempoverlust beenden.",
    );
  if (sets.some((s) => s.zone === 6))
    notes.push("Zieltempo und Pause vorab für die Wettkampfstrecke festlegen.");
  if (!rec.params.share) notes.push("Erholung ohne feste Hauptserie");
  return {
    target,
    notes,
    rows: orderedSets(sets).map((s, i) => ({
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

import { messages, meters as format, notice, type Range } from "./model";
import { sa, sprint, type Sprint } from "./profiles";
import type { Recommendation } from "./week";

import {
  type Role,
  type Stage,
  combinations,
  rules,
  saSets,
  restFor,
  zones,
  sprintAddition,
  allowedReps,
  regularReps,
} from "./rules";
export { rules, restFor, zones } from "./rules";
type Spec = {
  label: string;
  distance: Range;
  zone: number;
  rest: Range | null;
  cap?: number;
  repetitions: Range;
  sprint?: Sprint;
};
export type SetProposal = Spec & {
  reps?: number;
  length?: number;
  total?: number;
  fastMeters?: number;
};
function saChoices(
  spec: Spec,
  stage: Stage,
  target: number,
  pool: number,
  limit: number,
): SetProposal[] {
  const { min, max } = sa[stage];
  const desired = Math.max(min, Math.min(target, spec.cap ?? max));
  const result: SetProposal[] = [];
  for (const { length, reps } of saSets) {
    if (length % pool || length < spec.distance[0] || length > spec.distance[1])
      continue;
    for (const n of reps) {
      const total = n * length;
      if (total < min || total > Math.min(limit, spec.cap ?? max)) continue;
      result.push({
        ...spec,
        length,
        reps: n,
        total,
        fastMeters: total,
        rest: restFor(7, length),
      });
    }
  }
  return result.sort(
    (a, b) =>
      Number(regularReps(b.length!, b.reps!)) -
        Number(regularReps(a.length!, a.reps!)) ||
      Math.abs(a.total! - desired) - Math.abs(b.total! - desired) ||
      a.length! - b.length! ||
      a.total! - b.total!,
  );
}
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
    for (let reps = max; reps >= min; reps--) {
      if (!allowedReps(reps)) continue;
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
      : Number(regularReps(b.length!, b.reps!)) -
          Number(regularReps(a.length!, a.reps!)) ||
        Number(preferred(b)) - Number(preferred(a)) ||
        Math.abs(a.total! - desired) - Math.abs(b.total! - desired) ||
        a.reps! - b.reps!,
  );
}

export type Attempt = {
  roles: Role[];
  weights: number[];
  specs: Spec[];
  options: SetProposal[][];
  limits: number[];
  sets?: SetProposal[];
  reserved?: number;
};
// A phase assigns the stimulus. Only after weekly placement do we size its sets.
export function plannedRoles(
  r: Recommendation,
  count = rules.minutes.filter((m) => r.slot.minutes >= m).length,
): Role[] {
  const p = r.params;
  if (!r.allowExtras || count < 2) return ["focus"];
  const roles = combinations[p.pattern].slice(0, count);
  if (p.pattern !== "pyramidal") return roles;
  const pool = r.slot.poolMeters ?? 25;
  const addition = sprintAddition(p, r.slot.minutes, pool);
  const budget = (r.meters ?? 0) * p.share * rules.weights[count - 1][1];
  if (r.shift) {
    if (r.shift.incoming === 7) roles[1] = "sa";
    if (r.shift.incoming === 8) roles[count - 1] = "speed";
    else if (count === 3) roles[2] = "easy";
  } else if (count === 3 && addition?.sa && budget >= addition.sa.min) {
    roles[1] = "sa";
    roles[2] = "easy";
  } else if (
    addition?.speed &&
    budget * (1 + rules.tolerance) >= pool * rules.minimumReps
  ) {
    roles[1] = "speed";
    if (count === 3) roles[2] = "easy";
  }
  return roles;
}

export function seriesAdvice(r: Recommendation, trace?: Attempt[]) {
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
  const addition = r.allowExtras
    ? sprintAddition(p, slot.minutes, pool)
    : undefined;
  const extraSA = addition?.sa;
  const speedGoal = addition?.speed;
  const preference =
    Number(!!slot.focuses?.includes("A")) -
    Number(!!slot.focuses?.includes("KA"));
  for (let count = max; count >= 1; count--) {
    const selected = plannedRoles(r, count);
    const weights = [...rules.weights[count - 1]];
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
      if (role === "sa" && extraSA)
        return {
          ...prescription(7, "Schnelligkeitsausdauer", extraSA.distance),
          cap: r.shift?.cap ?? extraSA.max,
        };
      if (role === "medium") {
        const requested = (r.shift?.medium?.zone ?? p.pyramid[1]) as 3 | 4 | 5;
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
      const extra =
        p.trainingStage === "GLT" && p.type === "INTRODUCTION"
          ? sprint(10, rules.speed.reps)
          : rules.speed;
      const base = r.shift?.sprint
        ? r.shift.sprint
        : i === 1 && speedGoal
          ? speedGoal
          : extra;
      const target =
        !r.shift &&
        slot.focuses?.includes("S") &&
        p.type === "BASE" &&
        p.index < p.count - 1 &&
        base.fast < rules.focusedSprintMeters &&
        frames[8]!.distance[1] >= rules.focusedSprintMeters
          ? sprint(rules.focusedSprintMeters, base.reps)
          : base;
      return {
        ...prescription(8, "Schnelligkeit", [target.fast, target.fast]),
        sprint: target,
      };
    });
    // A swapped short aerobic tail still needs room for one legal repeat.
    if (r.shift && selected[2] === "easy") {
      const delta = Math.max(0, specs[2].distance[0] / budget - weights[2]);
      if (delta < weights[0]) {
        weights[0] -= delta;
        weights[2] += delta;
      }
    }
    // Keep unused sprint metres in the aerobic part of the series budget.
    if (count > 1 && r.shift && selected[1] === "medium")
      specs[1].cap = r.shift.medium?.total;
    if (count > 1 && selected[1] !== "focus") {
      const second = specs[1];
      const cap = second.sprint ? second.sprint.reps * pool : second.cap;
      if (cap !== undefined) {
        const spare = Math.max(0, weights[1] - cap / budget);
        weights[1] -= spare;
        weights[selected[2] === "easy" ? 2 : 0] += spare;
      }
    }
    const limits: number[] = [];
    const options = specs.map((spec, i) => {
      const goal = budget * weights[i];
      const saStage =
        spec.zone === 7 && p.distanceProfile === "SPRINT" && p.trainingStage;
      const limit = saStage
        ? Math.min(meters, budget)
        : selected[i] === "speed"
          ? Math.min(meters, goal * (1 + rules.tolerance))
          : meters;
      limits.push(Math.min(limit, spec.cap ?? Infinity));
      if (saStage) {
        const choices = saChoices(spec, saStage, goal, pool, limit);
        if (
          selected[i] === "sa" &&
          slot.focuses?.includes("SA") &&
          choices.length
        ) {
          // Prefer 50s at identical volume when both 25s and 50s fit.
          const index = choices.findIndex(
            (c) =>
              c.total === choices[0].total &&
              c.length === rules.saPreferredLength,
          );
          if (index > 0) choices.unshift(...choices.splice(index, 1));
        }
        return choices;
      }
      const candidates = choices(spec, goal, pool, limit);
      if (preference && spec.zone >= 2 && spec.zone <= 4 && candidates.length) {
        // Keep the baseline ordering for equal lengths and out-of-band options.
        const near = (s: SetProposal) =>
          regularReps(s.length!, s.reps!) &&
          Math.abs(s.total! - goal) <= goal * rules.focusTolerance;
        candidates.sort(
          (a, b) =>
            Number(near(b)) - Number(near(a)) ||
            (near(a) ? preference * (b.length! - a.length!) : 0),
        );
      }
      // Don't cut a prescribed sprint block just to fit a second set.
      return count > 1 && selected[i] === "focus" && spec.sprint
        ? candidates.filter((c) => c.reps === spec.sprint?.reps)
        : candidates;
    });
    const attempt: Attempt = {
      roles: selected,
      weights,
      specs,
      options,
      limits,
    };
    trace?.push(attempt);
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
    attempt.reserved = reserved;
    if (reserved > remaining) continue;
    for (const i of order) {
      reserved -= minimum[i];
      const set = options[i].find((s) => s.total! <= remaining - reserved)!;
      sets[i] = set;
      remaining -= set.total!;
    }
    attempt.sets = sets;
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
export function repetitions(s: SetProposal) {
  const distance = format(s.sprint?.fast ?? s.length!);
  return s.reps + " × " + distance;
}
export function describeSet(s: SetProposal) {
  const work =
    s.reps && s.length
      ? s.reps === 1
        ? format(s.length) + " am Stück"
        : repetitions(s)
      : "TS " + range(s.distance) + " m";
  const detail =
    s.sprint && s.length && s.length > s.sprint.fast
      ? " · je " + format(s.length - s.sprint.fast) + " locker"
      : "";
  const pause = s.rest ? range(s.rest) + " s" : "wettkampfspezifisch";
  return (
    work + detail + (s.reps === 1 ? "" : " · P. " + pause) + " · BZ " + s.zone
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
  if (sets.some((s) => s.zone === 7) && rec.params.trainingStage === "GLT")
    notes.push("Bei Tempo- oder Technikverlust beenden.");
  if (rec.decision === "race")
    notes.push("Wettkampfwoche · nur eine lockere Technikserie.");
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

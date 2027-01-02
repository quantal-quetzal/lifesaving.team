import type { Range, Profile } from "./model";
import { sa, sprint, speedTargets, type Pattern } from "./profiles";
export type Role = "focus" | "easy" | "medium" | "speed" | "sa";
export const support = {
  share: 0.4,
  distance: [50, 100] as Range,
  zone: [1, 1] as Range,
};
export const combinations: Record<Pattern, Role[]> = {
  pyramidal: ["focus", "medium", "speed"],
  polarized: ["easy", "focus"],
  threshold: ["focus", "easy", "speed"],
  recovery: ["focus"],
};
export const rules = {
  distances: [25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500],
  minutes: [0, 45, 75],
  weights: [[1], [0.7, 0.3], [0.6, 0.3, 0.1]],
  shareBaseMinutes: 45,
  shareIncrease: 0.05,
  extraShare: 0.8,
  longRepeat: 400,
  preferredMinimum: 4,
  minimumReps: 2,
  maximumReps: 40,
  minimumZoneFiveMeters: 200,
  zoneFivePreference: { length: 100, tolerance: 0.1 },
  tolerance: 0.25,
  focusTolerance: 0.1,
  speed: sprint(12.5, 8),
  speedWeek: 2,
  saMinimumWeeks: 4,
  saPreferredLength: 50,
  focusedSprintMeters: 15,
};
export type Stage = keyof typeof sa;
// Each row starts at the indicated working distance in metres.
export const pauses: Record<number, [from: number, seconds: Range][]> = {
  1: [[0, [5, 5]]],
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
    [0, [50, 70]],
    [50, [90, 150]],
    [75, [120, 180]],
  ],
  8: [
    [0, [90, 180]],
    [25, [120, 240]],
  ],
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
const saFrame = (stage: Stage) => frame(sa[stage].distance, sa[stage].max);
const speedFrame = (stage: Stage, distance: Range) =>
  frame(distance, undefined, [
    2,
    Math.max(...speedTargets[stage].map((t) => t.reps)),
  ]);
const advanced = {
  1: frame([100, 600]),
  2: frame([100, 600]),
  3: frame([100, 200]),
  4: frame([50, 150]),
  5: frame([50, 100]),
  6: frame([50, 150], 400),
  7: saFrame("AST"),
  8: speedFrame("AST", [12.5, 25]),
};
export const zones: Record<
  Stage,
  Partial<Record<number, ReturnType<typeof frame>>>
> = {
  GLT: {
    1: frame([50, 200]),
    2: frame([50, 200]),
    3: frame([50, 100]),
    4: frame([50, 50]),
    7: saFrame("GLT"),
    8: speedFrame("GLT", [10, 12.5]),
  },
  ABT: {
    1: frame([50, 400]),
    2: frame([100, 400]),
    3: frame([50, 150]),
    4: frame([50, 100]),
    5: frame([50, 50]),
    6: frame([50, 100], 200),
    7: saFrame("ABT"),
    8: speedFrame("ABT", [12.5, 15]),
  },
  AST: advanced,
  HLT: {
    ...advanced,
    1: frame([100, 800]),
    2: frame([100, 800]),
    4: frame([50, 200]),
    6: frame([50, 200], 400),
    7: saFrame("HLT"),
    8: speedFrame("HLT", [12.5, 25]),
  },
};
// Total repetitions, in order of distance preference for lifesaving sprint.
export const saSets = [
  { length: 25, reps: [4, 5, 6, 8, 10, 12, 14, 16, 18, 20] },
  { length: 50, reps: [3, 4, 5, 6, 8, 10] },
  { length: 75, reps: [3, 4, 5, 6] },
];

export function sprintAddition(p: Profile, minutes: number, pool: number) {
  if (
    !p.trainingStage ||
    p.distanceProfile !== "SPRINT" ||
    p.pattern !== "pyramidal" ||
    minutes < rules.minutes[1]
  )
    return;
  if (p.type === "INTRODUCTION" && p.index === p.count - 1 && p.count > 1)
    return {
      speed:
        p.trainingStage === "GLT" ? sprint(10, rules.speed.reps) : rules.speed,
    };
  if (p.type !== "BASE" || p.index === p.count - 1) return;
  const frame = sa[p.trainingStage];
  if (
    p.count >= rules.saMinimumWeeks &&
    p.index === p.count - 2 &&
    frame.distance[1] >= pool
  )
    return { sa: frame };
  if (p.index + 1 === rules.speedWeek)
    return {
      speed: speedTargets[p.trainingStage]
        .filter((t) => t.from <= minutes)
        .at(-1),
    };
}

export function sessionShare(phaseShare: number, minutes: number) {
  if (!phaseShare) return 0;
  const base = phaseShare + rules.shareIncrease;
  return (
    base +
    (rules.extraShare - base) *
      Math.max(0, 1 - rules.shareBaseMinutes / minutes)
  );
}

export function regularReps(length: number, reps: number) {
  return length >= rules.longRepeat || reps >= rules.preferredMinimum;
}
export function allowedReps(reps: number) {
  return reps <= 5 || reps % 2 === 0;
}

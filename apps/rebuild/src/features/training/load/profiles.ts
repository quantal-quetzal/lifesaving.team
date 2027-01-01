import type { MesocycleType } from "../seasonPeriodization";
import type { Range } from "./model";
import type { PeriodizationConfig } from "../seasonPeriodization";
type Config = Pick<PeriodizationConfig, "trainingStage" | "distanceProfile">;
type Point = [
  position: number,
  share: number,
  distance: Range,
  zone: Range,
  pyramid?: [foundation: 2 | 3, addition: 3 | 4 | 5],
];
export const version = "2027.01-v13";
// Volume and main-set parameters use independent positions within the phase.
const volumes: Record<MesocycleType, [number, number, number, number]> = {
  INTRODUCTION: [80, 90, 95, 100],
  BASE: [100, 110, 115, 90],
  PREPARATION: [105, 100, 95, 90],
  COMPETITION: [95, 90, 85, 80],
  TRANSITION: [65, 70, 75, 80],
};
const profiles: Record<MesocycleType, Point[]> = {
  INTRODUCTION: [
    [0, 25, [50, 150], [1, 2], [2, 3]],
    [0.5, 30, [50, 150], [2, 3], [2, 3]],
    [1, 35, [100, 200], [2, 3], [2, 3]],
  ],
  BASE: [
    [0, 40, [100, 200], [2, 3], [3, 4]],
    [1 / 3, 45, [100, 200], [3, 3], [3, 4]],
    [2 / 3, 50, [100, 200], [3, 4], [3, 5]],
    [1, 35, [100, 200], [2, 2], [2, 3]],
  ],
  PREPARATION: [
    [0, 35, [50, 100], [4, 5]],
    [1 / 3, 30, [50, 100], [5, 6]],
    [2 / 3, 20, [25, 50], [6, 7]],
    [1, 15, [25, 50], [6, 7]],
  ],
  COMPETITION: [
    [0, 20, [25, 50], [5, 7]],
    [0.5, 15, [25, 50], [6, 7]],
    [1, 10, [12.5, 25], [7, 8]],
  ],
  TRANSITION: [
    [0, 0, [0, 0], [1, 1]],
    [1, 0, [0, 0], [1, 2]],
  ],
};
type Parameters = { distance: Range; zone: Range; share: number };
const technical: Parameters = {
  distance: [50, 100],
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
      share: 0.4,
    },
    COMPETITION: { distance: [100, 200], zone: [4, 5] },
  },
  ALLROUND: {
    PREPARATION: { distance: [50, 100], zone: [3, 4] },
    COMPETITION: { distance: [25, 100], zone: [3, 5] },
  },
};

export const activation = { daysBefore: 2, maxReps: 4 };
export type Pattern = "pyramidal" | "polarized" | "threshold" | "recovery";
export type Sprint = { reps: number; fast: number; start: "Wasser" | "Block" };
export function sprint(fast: number, reps: number): Sprint {
  return { fast, reps, start: fast >= 15 ? "Block" : "Wasser" };
}
// Explicit speed focus in a loading week of the foundation cycle.
const advancedSpeed = [
  { from: 45, ...sprint(15, 4) },
  { from: 60, ...sprint(25, 8) },
  { from: 75, ...sprint(15, 12) },
];
export const speedTargets = {
  GLT: [
    { from: 45, ...sprint(12.5, 4) },
    { from: 60, ...sprint(12.5, 8) },
  ],
  ABT: [
    { from: 45, ...sprint(15, 4) },
    { from: 60, ...sprint(15, 8) },
    { from: 90, ...sprint(15, 10) },
  ],
  AST: advancedSpeed,
  HLT: [...advancedSpeed, { from: 105, ...sprint(15, 16) }],
} satisfies Record<
  NonNullable<Config["trainingStage"]>,
  (Sprint & { from: number })[]
>;
type Step = {
  from: number;
  pattern: Pattern;
  parameters?: Partial<Parameters>;
  sprint?: Sprint;
  cap?: number;
};
type Phase = { steps: Step[] };
type Schedule = Partial<Record<MesocycleType, Phase>>;
type Stage = NonNullable<Config["trainingStage"]>;
const speed = (from: number, reps: number, fast = 12.5): Step => ({
  from,
  pattern: "polarized",
  sprint: sprint(fast, reps),
  parameters: { share: 0.4 },
});
const aerobic = (distance: Range): Phase => ({
  steps: [{ from: 0, pattern: "pyramidal", parameters: { distance } }],
});
const anaerobic = (from: number, bz: 6 | 7, cap: number): Step => ({
  from,
  pattern: "polarized",
  cap,
  parameters: {
    zone: [bz, bz],
    distance: bz === 6 ? [50, 200] : [25, 75],
    share: 0.4,
  },
});
const threshold: Step = {
  from: 0,
  pattern: "threshold",
  parameters: { zone: [4, 4] },
};
// Fast metres only. Block recovery is left to the coach.
export const sa = {
  GLT: { min: 100, max: 150, competition: 0, distance: [25, 25] },
  ABT: { min: 150, max: 250, competition: 150, distance: [25, 50] },
  AST: { min: 200, max: 400, competition: 200, distance: [25, 75] },
  HLT: { min: 200, max: 500, competition: 200, distance: [25, 75] },
} satisfies Record<
  Stage,
  { min: number; max: number; competition: number; distance: Range }
>;
const specific = (stage: Exclude<Stage, "GLT">): Schedule => ({
  PREPARATION: {
    steps: [
      threshold,
      anaerobic(1 / 3, 6, stage === "ABT" ? 200 : 400),
      anaerobic(2 / 3, 7, sa[stage].max),
    ],
  },
  COMPETITION: {
    steps: [
      anaerobic(0, 7, sa[stage].competition),
      speed(0.5, 6, stage === "ABT" ? 15 : 25),
      speed(1, 4, 15),
    ],
  },
});
export const sprintProfiles: Record<Stage, Schedule> = {
  GLT: {
    INTRODUCTION: aerobic([25, 100]),
    BASE: aerobic([50, 100]),
    PREPARATION: {
      steps: [
        {
          from: 0,
          pattern: "pyramidal",
          parameters: {
            distance: [25, 50],
            zone: [3, 4],
            share: 0.25,
          },
        },
        speed(1 / 3, 8),
      ],
    },
    COMPETITION: { steps: [speed(0, 8), speed(0.5, 6), speed(1, 4)] },
  },
  ABT: specific("ABT"),
  AST: specific("AST"),
  HLT: specific("HLT"),
};
export function resolvePhase(
  type: MesocycleType,
  config: Config,
  position: number,
) {
  const { trainingStage: stage, distanceProfile: distance } = config;
  const schedule =
    distance === "SPRINT" && stage ? sprintProfiles[stage] : undefined;
  const phase = schedule?.[type];
  const step = phase?.steps
    .slice()
    .reverse()
    .find((s) => position >= s.from);
  const beginner = !stage || stage === "GLT";
  const specific = type === "PREPARATION" || type === "COMPETITION";
  const inherited =
    beginner && specific
      ? technical
      : variants[beginner ? "ALLROUND" : (distance ?? "ALLROUND")][type];
  return {
    points: profiles[type],
    volumes: volumes[type],
    override: step?.parameters ?? inherited,
    sprint: step?.sprint,
    cap: step?.cap,
    pattern:
      step?.pattern ??
      (schedule && type !== "TRANSITION"
        ? "pyramidal"
        : ("recovery" as Pattern)),
    fallback: !schedule,
  };
}

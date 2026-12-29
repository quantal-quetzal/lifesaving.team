import type { MesocycleType } from "../seasonPeriodization";
import type { Range } from "./model";
import type { PeriodizationConfig } from "../seasonPeriodization";
type Config = Pick<PeriodizationConfig, "trainingStage" | "distanceProfile">;
type Point = [
  position: number,
  volume: number,
  share: number,
  distance: Range,
  rest: Range,
  zone: Range,
];
export const version = "2026.12-v5";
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
    [0, 95, 35, [50, 100], [30, 60], [4, 5]],
    [1 / 3, 90, 30, [50, 100], [45, 90], [5, 6]],
    [2 / 3, 85, 20, [25, 50], [60, 120], [6, 7]],
    [1, 85, 15, [25, 50], [90, 180], [6, 7]],
  ],
  COMPETITION: [
    [0, 85, 20, [25, 50], [60, 120], [5, 7]],
    [0.5, 80, 15, [25, 50], [90, 150], [6, 7]],
    [1, 75, 10, [12.5, 25], [120, 180], [7, 8]],
  ],
  TRANSITION: [
    [0, 60, 0, [0, 0], [0, 0], [1, 1]],
    [1, 75, 0, [0, 0], [0, 0], [1, 2]],
  ],
};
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

export const activation = { daysBefore: 2, maxReps: 4 };
export type Pattern = "pyramidal" | "polarized" | "threshold" | "recovery";
type Sprint = { reps: number; fast: number; rest: Range };
type Step = {
  from: number;
  pattern: Pattern;
  parameters?: Partial<Parameters>;
  sprint?: Sprint;
  cap?: number;
};
type Phase = { points?: [Point, Point, ...Point[]]; steps: Step[] };
type Schedule = Partial<Record<MesocycleType, Phase>>;
type Stage = NonNullable<Config["trainingStage"]>;
const speed = (from: number, reps: number, rest: Range = [90, 120]): Step => ({
  from,
  pattern: "polarized",
  sprint: { reps, fast: 12.5, rest },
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
    distance: bz === 6 ? [50, 100] : [25, 50],
    rest: bz === 6 ? [45, 90] : [90, 150],
    share: 0.4,
  },
});
const threshold: Step = {
  from: 0,
  pattern: "threshold",
  parameters: { zone: [4, 5] },
};
const advanced: Schedule = {
  PREPARATION: {
    steps: [threshold, anaerobic(1 / 3, 6, 400), anaerobic(2 / 3, 7, 250)],
  },
  COMPETITION: { steps: [anaerobic(0, 7, 200), speed(0.5, 6), speed(1, 4)] },
};
const sprintProfiles: Record<Stage, Schedule> = {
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
            rest: [30, 60],
            zone: [3, 4],
            share: 0.25,
          },
        },
        speed(1 / 3, 8, [60, 90]),
        speed(2 / 3, 8, [75, 120]),
      ],
    },
    COMPETITION: { steps: [speed(0, 8), speed(0.5, 6), speed(1, 4)] },
  },
  ABT: {
    PREPARATION: {
      steps: [
        threshold,
        anaerobic(1 / 3, 6, 200),
        anaerobic(2 / 3, 7, 150),
        speed(1, 8),
      ],
    },
    COMPETITION: { steps: [anaerobic(0, 7, 100), speed(0.5, 6), speed(1, 4)] },
  },
  AST: advanced,
  HLT: advanced,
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
    points: phase?.points ?? profiles[type],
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

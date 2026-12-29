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
export const version = "2026.12-v2";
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

type Character =
  | "Technik"
  | "Erholung"
  | "Wettkampftempo"
  | "Aerobe Ausdauer"
  | "Schnelligkeit";
export const activation = { daysBefore: 2, maxReps: 4 };
type Sprint = { from: number; reps: number; fast: number; rest: Range };
type PhaseRule = {
  sprints?: Sprint[];
  points?: [Point, Point, ...Point[]];
  character?: Character;
  parameters?: Partial<Parameters>;
};
type Rulebook = Partial<
  Record<
    NonNullable<Config["trainingStage"]>,
    Partial<
      Record<
        NonNullable<Config["distanceProfile"]>,
        Partial<Record<MesocycleType, PhaseRule>>
      >
    >
  >
>;

// A custom curve replaces the complete phase, including inherited parameter overrides.
const rules: Rulebook = {
  GLT: {
    SPRINT: {
      INTRODUCTION: {
        character: "Aerobe Ausdauer",
        parameters: { distance: [25, 100] },
      },
      BASE: {
        character: "Aerobe Ausdauer",
        parameters: { distance: [50, 100] },
      },
      PREPARATION: {
        character: "Aerobe Ausdauer",
        parameters: {
          distance: [25, 50],
          rest: [30, 60],
          zone: [3, 4],
          share: 0.25,
        },
        sprints: [
          { from: 1 / 3, reps: 8, fast: 12.5, rest: [60, 90] },
          { from: 2 / 3, reps: 8, fast: 12.5, rest: [75, 120] },
        ],
      },
      COMPETITION: {
        character: "Schnelligkeit",
        sprints: [
          { from: 0, reps: 8, fast: 12.5, rest: [90, 120] },
          { from: 0.5, reps: 6, fast: 12.5, rest: [90, 120] },
          { from: 1, reps: 4, fast: 12.5, rest: [90, 120] },
        ],
      },
      TRANSITION: { character: "Erholung" },
    },
  },
};

export function resolvePhase(
  type: MesocycleType,
  config: Config,
  position: number,
) {
  const { trainingStage: stage, distanceProfile: distance } = config;
  const rule = stage && distance ? rules[stage]?.[distance]?.[type] : undefined;
  const beginner = !stage || stage === "GLT";
  const specific = type === "PREPARATION" || type === "COMPETITION";
  const inherited =
    beginner && specific
      ? technical
      : variants[beginner ? "ALLROUND" : (distance ?? "ALLROUND")][type];
  return {
    sprint: rule?.sprints
      ?.slice()
      .reverse()
      .find((s) => position >= s.from),
    points: rule?.points ?? profiles[type],
    override: { ...(rule?.points ? {} : inherited), ...rule?.parameters },
    character: rule?.character,
    fallback: !rule && (stage !== "ABT" || distance !== "SPRINT"),
  };
}

import { support, preferredGoals } from "./rules";
import {
  candidates,
  type Timing,
  type Slot,
  type Session,
  type berlinNow,
} from "../weekModel";
import { dayEffects, type SeasonEvent } from "../seasonEvents";
import { activation, sa } from "./profiles";
import { plainDay } from "../planningDates";
import { notice, target, type Profile, type Reference } from "./model";

export type WaterSlot = Timing & {
  id: string;
  date: string;
  goalMeters?: number;
};
type Week = {
  slots: Slot[];
  sessions: Session[];
  protectedWeek: boolean;
  events: SeasonEvent[];
  referenceVolume?: Reference;
};
export function availableSlots(
  data: Week,
  monday: string,
  now: ReturnType<typeof berlinNow>,
) {
  const provisional = !data.sessions.length && !data.protectedWeek;
  const slots: WaterSlot[] = provisional
    ? candidates(data.slots, monday, now, data.events).map((s) => ({
        ...s,
        id: s.sourceSlot,
      }))
    : data.sessions.map((s) => ({ ...s, id: s._id }));
  return { provisional, slots };
}

function goal(p: Profile) {
  if (p.sprint) return "Schnelligkeit";
  if (p.cap)
    return p.zone[0] === 6
      ? "Wettkampfspezifische Ausdauer"
      : "Schnelligkeitsausdauer";
  if (p.pattern === "threshold") return "Schwelle";
  if (p.pattern === "pyramidal") return "Aerobe Ausdauer";
  if (p.type === "TRANSITION") return "Erholung";
  if (
    p.type === "INTRODUCTION" ||
    p.trainingStage === "GLT" ||
    !p.trainingStage
  )
    return "Technik";
  if (p.zone[1] >= 6) return "Wettkampftempo";
  return "Aerobe Ausdauer";
}
export function distribute(
  p: Profile,
  slots: WaterSlot[],
  events: SeasonEvent[],
  reference?: Reference,
) {
  const water = slots.filter(
    (s) =>
      s.activity === "Wasser" &&
      s.minutes > 0 &&
      !dayEffects(events, s.date).blocked,
  );

  const races = events.filter((e) => ["A", "B", "C", "D"].includes(e.kind));
  const sessions = water.map((s) => {
    const plan = sessionProfile(p, s, races.length > 0);
    return recommend(plan, s, races, reference, plan !== p);
  });

  return {
    sessions,
    minutes: sessions.reduce((sum, s) => sum + s.slot.minutes, 0),
    total:
      sessions.length && sessions.every((s) => s.meters !== undefined)
        ? sessions.reduce((sum, s) => sum + (s.meters ?? 0), 0)
        : undefined,
  };
}
function sessionProfile(
  p: Profile,
  slot: WaterSlot,
  raceWeek: boolean,
): Profile {
  const stage = p.trainingStage;
  if (
    !stage ||
    p.distanceProfile !== "SPRINT" ||
    raceWeek ||
    !preferredGoals.sa.test(slot.objective ?? "")
  )
    return p;
  if (p.type !== "PREPARATION" && !(p.type === "BASE" && p.index < p.count - 1))
    return p;
  const frame = sa[stage];
  if (frame.distance[1] < (slot.poolMeters ?? 25)) return p;
  return {
    ...p,
    pattern: "polarized",
    zone: [7, 7],
    cap: frame.max,
    distance: frame.distance,
    sprint: undefined,
    share: 0.4,
  };
}

function recommend(
  p: Profile,
  s: WaterSlot,
  races: SeasonEvent[],
  reference: Reference | undefined,
  saSelected: boolean,
) {
  const raceBlocks =
    (p.zone[1] >= 6 && !p.sprint && races.length > 0) ||
    (p.zone[1] >= 4 &&
      races.some(
        (e) => plainDay(e.date) - plainDay(s.date) < activation.daysBefore,
      ));
  const useSupport =
    p.type !== "TRANSITION" &&
    (raceBlocks || preferredGoals.easy.test(s.objective ?? ""));
  const params = useSupport
    ? {
        ...p,
        ...support,
        sprint: undefined,
        cap: undefined,
        pattern: "recovery" as const,
      }
    : p.sprint && races.length
      ? {
          ...p,
          sprint: {
            ...p.sprint,
            reps: Math.min(p.sprint.reps, activation.maxReps),
          },
        }
      : p;
  const label = useSupport ? "Technik / locker" : goal(p);
  const calculated = target(reference, s.minutes, p.volume, s.poolMeters);
  const feedback = [...p.feedback];
  if (!reference) feedback.push(notice("MISSING_REFERENCE_VOLUME"));
  if (s.goalMeters !== undefined) feedback.push(notice("MANUAL_OVERRIDE"));
  return {
    slot: s,
    decision:
      p.type === "TRANSITION"
        ? "transition"
        : useSupport
          ? raceBlocks
            ? "race"
            : "easy"
          : saSelected
            ? "sa"
            : p.sprint && races.length
              ? "activation"
              : "profile",
    allowExtras: !races.length,
    label,
    params,
    feedback,
    calculated,
    meters: s.goalMeters ?? calculated,
  };
}
export type Recommendation = ReturnType<typeof distribute>["sessions"][number];

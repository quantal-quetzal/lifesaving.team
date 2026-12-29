import {
  candidates,
  type Timing,
  type Slot,
  type Session,
  type berlinNow,
} from "../weekModel";
import { dayEffects, type SeasonEvent } from "../seasonEvents";
import { activation } from "./profiles";
import { plainDay } from "../planningDates";
import {
  notice,
  target,
  type Profile,
  type Reference,
  type Range,
} from "./model";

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
const support = {
  share: 0.25,
  distance: [50, 100] as Range,
  rest: [20, 30] as Range,
  zone: [1, 3] as Range,
};
const sprint = /sprint|schnelligkeit/i;
const easy = /regeneration|locker|erholung|technik/i;
const aerobic = /ausdauer|grundlage|aerob/i;
function goal(p: Profile) {
  if (p.sprint) return "Schnelligkeit";
  if (p.cap)
    return p.zone[0] === 6 ? "Anaerobe Ausdauer" : "Schnelligkeitsausdauer";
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
      s.lanes !== 0 &&
      !dayEffects(events, s.date).blocked,
  );
  const intensive = p.zone[1] >= 6;
  const races = events.filter((e) => ["A", "B", "C", "D"].includes(e.kind));
  const adjacent = (s: WaterSlot) =>
    slots.some(
      (other) =>
        other.activity === "Kraft" &&
        Math.abs(plainDay(s.date) - plainDay(other.date)) <= 1,
    );
  const quality = (s: WaterSlot) => {
    const objective = s.objective ?? "";
    const match = intensive ? sprint.test(objective) : aerobic.test(objective);
    return (
      (!p.sprint && s.poolMeters && p.distance[1] < s.poolMeters ? -2000 : 0) +
      (match ? 1000 : 0) +
      (adjacent(s) ? 0 : 300) +
      (s.lanes ?? 1) * 5
    );
  };
  const eligible = water.filter((s) => {
    if (
      p.type === "TRANSITION" ||
      easy.test(s.objective ?? "") ||
      dayEffects(events, s.date).races.length
    )
      return false;
    const raceBlocks = races.some(
      (e) =>
        !p.sprint ||
        plainDay(e.date) - plainDay(s.date) < activation.daysBefore,
    );
    if (intensive && raceBlocks) return false;
    return true;
  });
  const key = eligible.sort(
    (a, b) =>
      quality(b) - quality(a) ||
      a.date.localeCompare(b.date) ||
      a.time.localeCompare(b.time) ||
      a.id.localeCompare(b.id),
  )[0];
  const sessions = water.map((s) => {
    const primary = s === key;
    const useSupport =
      !primary &&
      p.type !== "TRANSITION" &&
      (intensive || p.zone[1] > 4 || easy.test(s.objective ?? ""));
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
    if (intensive && primary && adjacent(s))
      feedback.push(notice("RECOVERY_REVIEW_REQUIRED", "warning"));
    if (!primary && intensive && sprint.test(s.objective ?? ""))
      feedback.push(notice("CONFLICTING_TRAINING_OBJECTIVES", "warning"));
    return {
      slot: s,
      primary,
      allowExtras: primary && !races.length && !easy.test(s.objective ?? ""),
      allowSpeed: !adjacent(s),
      label,
      params,
      feedback,
      calculated,
      meters: s.goalMeters ?? calculated,
    };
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
export type Recommendation = ReturnType<typeof distribute>["sessions"][number];

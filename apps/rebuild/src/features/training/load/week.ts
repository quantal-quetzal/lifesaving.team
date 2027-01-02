import { seriesAdvice } from "./series";
import { rules, sessionShare, support } from "./rules";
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
import { notice, target, type Profile, type Reference } from "./model";

export type WaterSlot = Timing & {
  id: string;
  date: string;
  goalMeters?: number;
  hasPlan?: boolean;
};
type Week = {
  slots: Slot[];
  sessions: (Session | WaterSlot)[];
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
    : data.sessions.map((s) =>
        "_id" in s ? { ...s, id: s._id, hasPlan: Boolean(s.plan.trim()) } : s,
      );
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
  const sessions: Recommendation[] = water.map((s) =>
    recommend(p, s, races, reference),
  );
  if (
    !races.length &&
    p.distanceProfile === "SPRINT" &&
    p.pattern === "pyramidal"
  )
    placeExtras(sessions);
  return {
    sessions,
    minutes: sessions.reduce((sum, s) => sum + s.slot.minutes, 0),
    total:
      sessions.length && sessions.every((s) => s.meters !== undefined)
        ? sessions.reduce((sum, s) => sum + (s.meters ?? 0), 0)
        : undefined,
  };
}
function recommend(
  p: Profile,
  s: WaterSlot,
  races: SeasonEvent[],
  reference: Reference | undefined,
) {
  const raceBlocks =
    (p.zone[1] >= 6 && !p.sprint && races.length > 0) ||
    (p.zone[1] >= 4 &&
      races.some(
        (e) => plainDay(e.date) - plainDay(s.date) < activation.daysBefore,
      ));
  const useSupport = p.type !== "TRANSITION" && raceBlocks;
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
      : { ...p, share: sessionShare(p.share, s.minutes) };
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
          ? "race"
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
export type Recommendation = ReturnType<typeof recommend> & {
  shift?: {
    receive: boolean;
    zone: 7 | 8;
    meters: number;
    other: string;
    sprint?: { fast: number; reps: number };
    medium?: number;
  };
};

// Move an existing extra only if both sessions can keep their main stimulus.
function placeExtras(sessions: Recommendation[]) {
  const available = sessions
    .filter((r) => !r.slot.hasPlan && r.meters)
    .sort((a, b) =>
      (a.slot.date + a.slot.time + a.slot.id).localeCompare(
        b.slot.date + b.slot.time + b.slot.id,
      ),
    );
  if (
    available.length < 2 ||
    !available.some((r) => r.slot.focuses?.some((f) => f === "S" || f === "SA"))
  )
    return;
  const plans = available.map((r) => ({ r, sets: seriesAdvice(r).sets }));
  for (const to of plans) {
    if (to.r.shift || to.sets.length !== 2 || to.sets[1].zone >= 6) continue;
    const focuses = to.r.slot.focuses;
    for (const from of plans) {
      if (from.r.shift || from.sets.length !== 3) continue;
      const fast = from.sets.find((s) => s.zone === 7 || s.zone === 8);
      if (!fast?.total || !fast.reps) continue;
      const zone = fast.zone === 7 ? 7 : 8;
      const key = zone === 7 ? "SA" : "S";
      if (!focuses?.includes(key) || from.r.slot.focuses?.includes(key))
        continue;
      const pool = to.r.slot.poolMeters ?? 25;
      const meters = zone === 8 ? pool * fast.reps : fast.total;
      const budget = to.r.meters! * to.r.params.share * rules.weights[1][1];
      if (meters > budget * (1 + rules.tolerance)) continue;
      const shift = {
        zone,
        meters,
        sprint: fast.sprint && { ...fast.sprint, reps: fast.reps },
        medium: to.sets[1].total,
      } as const;
      const receive = { ...shift, receive: true, other: from.r.slot.date };
      const give = { ...shift, receive: false, other: to.r.slot.date };
      const next = seriesAdvice({ ...to.r, shift: receive }).sets;
      const rest = seriesAdvice({ ...from.r, shift: give }).sets;
      if (
        next.length !== 2 ||
        next[1].zone !== zone ||
        next[1].fastMeters !== fast.fastMeters ||
        rest.length !== 3 ||
        rest.some((s) => s.zone >= 6) ||
        (zone === 7 &&
          (rest[1].zone !== to.sets[1].zone ||
            rest[1].total! > to.sets[1].total!))
      )
        continue;
      from.r.shift = give;
      to.r.shift = receive;
      break;
    }
  }
}

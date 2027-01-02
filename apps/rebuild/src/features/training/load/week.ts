import { plannedRoles, seriesAdvice } from "./series";
import { rules, sessionShare, sprintAddition, support } from "./rules";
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
type Extra = 7 | 8 | undefined;
export type Recommendation = ReturnType<typeof recommend> & {
  shift?: {
    incoming: Extra;
    outgoing: Extra;
    other: string;
    cap?: number;
    medium?: { zone: number; total: number };
    sprint?: { fast: number; reps: number };
  };
};

function placeExtras(sessions: Recommendation[]) {
  const wants = (r: Recommendation, zone: Extra) =>
    zone !== undefined && !!r.slot.focuses?.includes(zone === 7 ? "SA" : "S");
  if (sessions.length < 2 || !sessions.some((r) => wants(r, 7) || wants(r, 8)))
    return;
  const plans = sessions
    .filter((r) => r.meters && r.slot.minutes >= rules.minutes[1])
    .map((r) => {
      const roles = plannedRoles(r);
      const zone: Extra = roles.includes("sa")
        ? 7
        : roles.includes("speed")
          ? 8
          : undefined;
      return { r, zone };
    })
    .filter(({ r, zone }) => !wants(r, zone))
    .sort(({ r: a }, { r: b }) =>
      (a.slot.date + a.slot.time + a.slot.id).localeCompare(
        b.slot.date + b.slot.time + b.slot.id,
      ),
    );
  // Match reciprocal requests first. Never displace an already matching stimulus.
  for (const mutual of [true, false])
    for (const a of plans) {
      if (a.r.shift) continue;
      for (const b of plans) {
        if (b.r.shift || !wants(a.r, b.zone) || wants(b.r, a.zone) !== mutual)
          continue;
        if (swap(a, b)) break;
      }
    }
}

type Plan = { r: Recommendation; zone: Extra };
function swap(a: Plan, b: Plan) {
  function assignment(to: Plan, from: Plan): Recommendation["shift"] {
    const source = seriesAdvice(from.r).sets;
    const set = from.zone
      ? source.find((s) => s.zone === from.zone)
      : source[1];
    if (!set?.total || !set.reps) return;
    const pool = to.r.slot.poolMeters ?? 25;
    const limit =
      to.r.meters! *
      to.r.params.share *
      rules.weights[1][1] *
      (1 + rules.tolerance);
    if (
      from.zone === 7 &&
      !sprintAddition(to.r.params, to.r.slot.minutes, pool)?.sa
    )
      return;
    return {
      incoming: from.zone,
      outgoing: to.zone,
      other: from.r.slot.date,
      cap: from.zone === 7 ? Math.min(limit, set.total) : undefined,
      medium:
        source[1]?.total && source[1].zone < 6
          ? { zone: source[1].zone, total: source[1].total }
          : undefined,
      sprint: set.sprint && { ...set.sprint, reps: set.reps },
    };
  }
  const left = assignment(a, b),
    right = assignment(b, a);
  if (!left || !right) return false;
  function fits(
    r: Recommendation,
    shift: NonNullable<Recommendation["shift"]>,
  ) {
    const sets = seriesAdvice({ ...r, shift }).sets;
    return (
      sets.length >= 2 && sets.find((s) => s.zone >= 7)?.zone === shift.incoming
    );
  }
  if (!fits(a.r, left) || !fits(b.r, right)) return false;
  a.r.shift = left;
  b.r.shift = right;
  return true;
}

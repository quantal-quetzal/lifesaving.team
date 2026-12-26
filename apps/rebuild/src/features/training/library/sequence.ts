import type { choices } from "./selection";
import type { resolveTrainingContext } from "../trainingContext";
import type { cycleContext } from "./cycleContext";

type Row = ReturnType<typeof choices>[number];
type Context = ReturnType<typeof resolveTrainingContext>;
export const defaultWeights = { goals: 30, organization: 20, preferences: 15 };
export type Limits = Partial<ReturnType<typeof cycleContext>> & {
  changeSeconds?: number;
  pace?: number;
  weights?: typeof defaultWeights;
};

export function changed(a: Row | undefined, b: Row) {
  if (!a) return false;
  const before = a.block.equipment,
    after = b.block.equipment;
  return (
    before.length !== after.length || before.some((id) => !after.includes(id))
  );
}

export function duration(row: Row, change: boolean, limits: Limits) {
  const v = row.variant;
  const swim =
    v.swimSeconds ??
    (limits.pace ? Math.ceil((limits.pace * v.meters) / 100) : undefined);
  const between = v.sendoffSeconds ?? (swim ?? 0) + (v.restSeconds ?? 0);
  const unknown =
    swim === undefined ||
    (v.repetitions > 1 &&
      v.restSeconds === undefined &&
      v.sendoffSeconds === undefined) ||
    (change && limits.changeSeconds === undefined);
  return {
    seconds:
      (row.block.setupSeconds ?? 0) +
      (change ? (limits.changeSeconds ?? 0) : 0) +
      (v.repetitions - 1) * between +
      (swim ?? 0),
    unknown,
    impossible:
      v.repetitions > 1 &&
      v.sendoffSeconds !== undefined &&
      swim !== undefined &&
      swim > v.sendoffSeconds,
  };
}

// Only use criteria with evidence. Historical criteria need the next slice.
export function scoreSequence(
  rows: Row[],
  switches: number,
  ctx: Context,
  zone?: number,
  weights = defaultWeights,
) {
  const { targets, explicit } = ctx;
  const goals: number[] = [],
    preferences: number[] = [];
  const meters = rows.reduce((n, r) => n + r.meters, 0);
  if (zone)
    goals.push(
      rows.reduce((n, r) => n + (r.variant.zone === zone ? r.meters : 0), 0) /
        meters,
    );
  for (const field of ["objectives", "contents", "methods"] as const) {
    const ids = new Set<string>(rows.flatMap((r) => r.block[field] ?? []));
    for (const id of targets[field] ?? []) goals.push(Number(ids.has(id)));
    for (const id of explicit[field] ?? [])
      preferences.push(Number(ids.has(id)));
  }
  if (rows.some((r) => r.libraryPreference !== undefined))
    preferences.push(Number(rows.some((r) => r.libraryPreference)));
  for (const id of explicit.materials ?? [])
    preferences.push(Number(rows.some((r) => r.block.equipment.includes(id))));
  if (explicit.avoidContents?.length || explicit.avoidMethods?.length)
    preferences.push(1 - rows.filter((r) => r.avoid).length / rows.length);
  const continuity = 1 - switches / Math.max(1, rows.length - 1);
  if (explicit.minimalChanges) preferences.push(continuity);
  if (
    explicit.simpleSetup &&
    rows.every((r) => r.block.setupSeconds !== undefined)
  )
    preferences.push(
      rows.filter((r) => !r.block.setupSeconds).length / rows.length,
    );
  const criteria = [
    { name: "Ziele", weight: weights.goals, values: goals },
    {
      name: "Organisation",
      weight: weights.organization,
      values: rows.length > 1 ? [continuity] : [],
    },
    { name: "Vorlieben", weight: weights.preferences, values: preferences },
  ].filter((c) => c.values.length && c.weight > 0);
  const weight = criteria.reduce((sum, c) => sum + c.weight, 0);
  const factors = criteria.map((c) => ({
    name: c.name,
    weight: c.weight,
    share: c.weight / weight,
    score: c.values.reduce((a, b) => a + b, 0) / c.values.length,
  }));
  return {
    score: factors.reduce((sum, c) => sum + c.share * c.score, 0),
    factors,
  };
}

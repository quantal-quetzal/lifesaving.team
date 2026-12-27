import { checkTrainingText } from "../../../../../../src/client/coach/markdown.ts";
import type { Bundle, Block, Variant } from "./contract";
import type { PlanNode } from "../planningModel";
import type { Session } from "../weekModel";
import { cycleContext } from "./cycleContext";
import { plainDay } from "../planningDates";
import { describe } from "./selection";

type Previous = Pick<
  Session,
  | "date"
  | "minutes"
  | "targets"
  | "materials"
  | "occupancy"
  | "sourceSlot"
  | "plan"
>;
type Context = Omit<Previous, "plan">;
type Row = { block: Block; variant: Variant };
type Features = {
  meters: number;
  zones: number[];
  blocks: string[];
  objectives: string[];
  contents: string[];
  methods: string[];
  equipment: string[];
  shape: string[];
  timing: string[];
};

function features(rows: Row[]): Features {
  const zones = Array<number>(9).fill(0);
  let meters = 0;
  for (const { variant: v } of rows) {
    const n = v.meters * v.repetitions;
    meters += n;
    zones[v.zone ?? 0] += n;
  }
  return {
    meters,
    zones,
    blocks: rows.map((r) => r.block.id),
    timing: rows.flatMap(({ variant: v }) =>
      v.sendoffSeconds
        ? ["a" + v.sendoffSeconds]
        : v.restSeconds !== undefined
          ? ["p" + v.restSeconds]
          : [],
    ),
    shape: rows.map(({ variant: v }) => v.repetitions + "x" + v.meters),
    objectives: rows.flatMap((r) => r.block.objectives),
    contents: rows.flatMap((r) => r.block.contents ?? []),
    methods: rows.flatMap((r) => r.block.methods ?? []),
    equipment: rows.flatMap((r) => r.block.equipment),
  };
}

export function overlap(
  left: readonly string[] | undefined,
  right: readonly string[] | undefined,
) {
  if (!left?.length || !right?.length) return;
  const a = new Set(left),
    b = new Set(right);
  return [...a].filter((id) => b.has(id)).length / new Set([...a, ...b]).size;
}
function ratio(a: number, b: number) {
  return Math.min(a, b) / Math.max(a, b);
}
function compare(values: [number, number | undefined][]) {
  let score = 0,
    used = 0,
    total = 0;
  for (const [w, value] of values) {
    total += w;
    if (value === undefined) continue;
    score += w * value;
    used += w;
  }
  return { score: used ? score / used : 0, coverage: used / total };
}
function same(a: unknown, b: unknown) {
  return a == null || b == null ? undefined : Number(a === b);
}
function materials(s: Context) {
  return Array.isArray(s.materials) ? s.materials.map((m) => m.id) : undefined;
}

export function comparisons(
  bundle: Bundle,
  session: Context,
  nodes: PlanNode[],
  history: {
    before: string;
    plans: Previous[];
    archive?: { scores: Record<string, number> };
  },
) {
  const blocks = bundle.entries.filter((e) => e.kind === "block");
  const variants = new Map<string, Row>();
  const lines = new Map<string, Row | null>();
  for (const block of blocks)
    for (const variant of block.variants) {
      const row = { block, variant };
      variants.set(block.id + "/" + variant.id, row);
      const key = describe(block, variant);
      lines.set(key, lines.has(key) ? null : row);
    }
  const current = cycleContext(nodes, session.date);
  function entry(
    s: Context,
    profile: Features,
    confidence: number,
    origin: string,
  ) {
    const past = cycleContext(nodes, s.date);
    const similarity = compare([
      [3, ratio(session.minutes, s.minutes)],
      [2, same(current.stage, past.stage)],
      [2, same(current.profile, past.profile)],
      [3, same(current.phase, past.phase)],
      [1, Number((plainDay(s.date) - plainDay(session.date)) % 7 === 0)],
      [2, same(session.sourceSlot, s.sourceSlot)],
      [1, same(session.occupancy, s.occupancy)],
      [1, overlap(materials(session), materials(s))],
      ...(["objectives", "contents", "methods"] as const).map(
        (field) =>
          [
            2,
            overlap(
              session.targets?.[field],
              s.targets?.[field] ?? profile[field],
            ),
          ] as [number, number | undefined],
      ),
    ]);
    return { ...similarity, date: s.date, origin, confidence, profile };
  }
  const before = history.before < session.date ? history.before : session.date;
  const imported = bundle.entries
    .filter((e) => e.kind === "history")
    .filter((e) => e.date < before)
    .flatMap((h) => {
      const rows = h.series.map((s) =>
        variants.get(s.blockId + "/" + s.variantId),
      );
      if (!rows.every((r): r is Row => !!r)) return [];
      return [entry(h, features(rows), h.source.confidence, h.id)];
    });
  const previous = history.plans.flatMap((s) => {
    if (s.date >= before) return [];
    const check = checkTrainingText(s.plan);
    if (!check.total || check.questions.length) return [];
    const raw = s.plan.split(/\r?\n/);
    const rows = check.series.flatMap(
      (r) => lines.get(raw[r.line - 1]?.trim()) ?? [],
    );
    const profile = features(rows);
    profile.meters = check.total;
    profile.zones.fill(0);
    profile.shape = [];
    for (const r of check.series) {
      profile.zones[Number(r.zone)] += r.distance;
      profile.shape.push(r.count + "x" + r.meters);
    }
    // No free text or inferred equipment enters a generated plan.
    return [entry(s, profile, 1, "session")];
  });
  // Keep the group comparison sample independent of the number of templates.
  const patterns = bundle.entries
    .filter(
      (e) =>
        e.kind === "structure" &&
        e.source.origin === "observed" &&
        e.id.startsWith("archive/"),
    )
    .slice(0, 8)
    .flatMap((e) => {
      if (e.kind !== "structure") return [];
      const score = history.archive?.scores[e.id];
      if (!score) return [];
      const rows = e.sections.flatMap((section) =>
        section.blocks.flatMap((id) => variants.get(id + "/original") ?? []),
      );
      if (!rows.length) return [];
      const profile = features(rows);
      profile.blocks = [];
      return [
        {
          score,
          coverage: 1,
          date: "",
          origin: "archive",
          confidence: 1,
          profile,
        },
      ];
    });
  const comparable = [...previous, ...imported]
    .filter((h) => h.confidence > 0)
    .sort(
      (a, b) =>
        b.score * b.coverage * b.confidence -
          a.score * a.coverage * a.confidence ||
        b.date.localeCompare(a.date) ||
        a.origin.localeCompare(b.origin),
    )
    .slice(0, 8);
  return [...comparable, ...patterns];
}
export type Comparison = ReturnType<typeof comparisons>[number];

export function affinity(rows: Row[], examples: Comparison[]) {
  const profile = features(rows);
  let score = 0,
    total = 0;
  for (const h of examples) {
    const other = h.profile;
    const common = profile.zones
      .slice(1)
      .reduce(
        (sum, m, i) =>
          sum + Math.min(m / profile.meters, other.zones[i + 1] / other.meters),
        0,
      );
    const match = compare([
      [3, ratio(profile.meters, other.meters)],
      [
        2,
        profile.zones[0] < profile.meters && other.zones[0] < other.meters
          ? common
          : undefined,
      ],
      [2, overlap(profile.shape, other.shape)],
      [1, overlap(profile.timing, other.timing)],
      [2, overlap(profile.blocks, other.blocks)],
      [1, overlap(profile.contents, other.contents)],
      [1, overlap(profile.methods, other.methods)],
      [1, overlap(profile.objectives, other.objectives)],
      [1, overlap(profile.equipment, other.equipment)],
    ]);
    const weight = h.score * h.coverage * h.confidence;
    score += weight * match.score;
    total += weight;
  }
  return total ? score / total : 0;
}

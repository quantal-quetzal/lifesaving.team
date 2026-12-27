import type { ImportedSession } from "../archive/contract";
import { materials, type MaterialCatalog } from "../catalog";
import type { resolveTrainingContext } from "../trainingContext";
import type { Block, Entry } from "./contract";
import { assess } from "./selection";

type SetData = ImportedSession["sections"][number]["sets"][number];
type Context = ReturnType<typeof resolveTrainingContext>;
type Template = Extract<Entry, { kind: "structure" }>;
const plain = (s: string) =>
  s
    .replace(/[<>[\]*_~`#\\\p{Cc}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

function series(set: SetData, id: string): Block | undefined {
  const {
    task,
    parts,
    objectives,
    contents,
    methods,
    equipment,
    requires,
    setupSeconds,
    ...timing
  } = set;
  if (equipment === "unknown" || !plain(task)) return;
  const details = parts
    ?.map((p) => p.meters + " m " + plain(p.task))
    .join(" + ");
  const gear = equipment
    .map((key) => materials[key])
    .filter((name) => !task.toLowerCase().includes(name.toLowerCase()));
  return {
    kind: "block",
    id,
    source: { origin: "observed", reference: id, confidence: 1 },
    title: [plain(task), details, ...gear].filter(Boolean).join(" · "),
    objectives: objectives ?? [],
    contents,
    methods,
    equipment,
    ...requires,
    setupSeconds,
    variants: [{ ...timing, id: "original", origin: "observed" }],
  };
}

// Substitutions retain section, prescription and explicitly tagged purpose.
function signature(name: string, s: SetData) {
  if (!s.objectives?.length && !s.contents?.length) return;
  return JSON.stringify([
    name,
    s.repetitions,
    s.meters,
    s.zone,
    s.restSeconds,
    s.sendoffSeconds,
    s.swimSeconds,
    s.setupSeconds,
    ...[s.objectives, s.contents, s.methods].map((v) => v?.slice().sort()),
  ]);
}

function similarity(s: ImportedSession, ctx: Context, ages: number[]) {
  const c = s.context;
  const scores: number[] = [];
  if (c?.durationMinutes)
    scores.push(c.durationMinutes / ctx.constraints.minutes);
  if (c?.poolMeters && ctx.resources.poolMeters)
    scores.push(Number(c.poolMeters === ctx.resources.poolMeters));
  if (c?.occupancy && ctx.constraints.occupancy)
    scores.push(Number(c.occupancy === ctx.constraints.occupancy));
  if (c?.lanes && ctx.resources.lanes)
    scores.push(
      Math.min(c.lanes, ctx.resources.lanes) /
        Math.max(c.lanes, ctx.resources.lanes),
    );
  if (ages.length && (c?.ageMin !== undefined || c?.ageMax !== undefined))
    scores.push(
      ages.filter(
        (age) => age >= (c.ageMin ?? 0) && age <= (c.ageMax ?? Infinity),
      ).length / ages.length,
    );
  for (const key of ["objectives", "contents", "methods"] as const) {
    const targets = ctx.targets[key] ?? ctx.explicit[key];
    if (targets?.length)
      scores.push(
        Number(
          s.sections.some((section) =>
            section.sets.some((set) =>
              set[key]?.some((x) => targets.some((t) => t === x)),
            ),
          ),
        ),
      );
  }
  return scores.length ? scores.reduce((a, b) => a + b) / scores.length : 0.5;
}

export function archiveSource(
  sessions: ImportedSession[],
  before: string,
  ctx: Context,
  catalog?: MaterialCatalog,
  ages: number[] = [],
) {
  const ranked = sessions
    .filter(
      (s) =>
        (!s.source?.date || s.source.date < before) &&
        (s.context?.durationMinutes ?? 0) <= ctx.constraints.minutes &&
        s.sections.reduce((n, x) => n + x.sets.length * (x.rounds ?? 1), 0) <=
          100,
    )
    .map((s) => ({ s, fit: similarity(s, ctx, ages) }))
    .sort((a, b) => b.fit - a.fit || (a.s.id < b.s.id ? -1 : 1));
  const donors = new Map<string, Block[]>();
  const plans = ranked.map(({ s, fit }) => {
    const id = "archive/" + s.id;
    let index = 0;
    const sections = s.sections.map((section) => {
      const name = plain(section.name) || "Training";
      const slots = section.sets.map((set) => {
        const key = signature(name, set);
        const block = series(set, id + "/" + index++);
        if (
          block &&
          !assess(block, block.variants[0], ctx, catalog).conflicts.length
        ) {
          if (key) {
            const pool = donors.get(key) ?? [];
            if (pool.length < 2 && !pool.some((b) => b.id.startsWith(id + "/")))
              pool.push(block);
            donors.set(key, pool);
          }
          return { key, block };
        }
        return { key, block: undefined };
      });
      return { name, slots, rounds: section.rounds ?? 1 };
    });
    return { id, fit, sections };
  });
  const entries: Entry[] = [];
  const scores: Record<string, number> = {};
  const seen = new Set<string>(),
    used = new Set<string>();
  let size = 0;
  for (const plan of plans) {
    let replaced = false,
      invalid = false;
    const blocks: Block[] = [];
    const sections = plan.sections.flatMap(({ name, slots, rounds }) => {
      const ids = slots.map(({ key, block }) => {
        if (!block && key) {
          block = donors.get(key)?.find((b) => !b.id.startsWith(plan.id + "/"));
          replaced = true;
        }
        if (!block) {
          invalid = true;
          return "";
        }
        blocks.push(block);
        return block.id;
      });
      return Array.from({ length: rounds }, () => ({ name, blocks: ids }));
    });
    if (invalid) continue;
    const fingerprint =
      JSON.stringify(
        plan.sections.map(({ rounds, slots }) => [rounds, slots.length]),
      ) +
      JSON.stringify(
        blocks.map((b) => [
          b.title,
          b.variants,
          b.equipment,
          b.poolMeters,
          b.occupancy,
          b.setupSeconds,
          b.objectives,
          b.contents,
          b.methods,
        ]),
      );
    if (seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    const template: Template = {
      kind: "structure",
      id: plan.id,
      source: {
        origin: replaced ? "derived" : "observed",
        reference: plan.id,
        confidence: 1,
      },
      title: "Training",
      sections,
    };
    if (size + blocks.length > 480) continue;
    for (const b of blocks)
      if (!used.has(b.id)) {
        entries.push(b);
        used.add(b.id);
      }
    entries.push(template);
    scores[plan.id] = plan.fit - (replaced ? 0.1 : 0);
    size += blocks.length;
    if (seen.size >= 48) break;
  }
  return { entries, scores };
}

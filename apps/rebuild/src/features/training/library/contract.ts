import { z } from "zod";

const id = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/);
const text = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[^\r\n]*\S[^\r\n]*$/);
const origin = z.enum(["observed", "derived", "manual"]);
const source = z.strictObject({
  reference: text,
  origin,
  confidence: z.number().min(0).max(1),
  derivedFields: z.array(text).max(30).optional(),
});
const base = { id, title: text, source };
const occupancy = z.enum(["LOW", "MEDIUM", "HIGH"]);
const zone = z.int().min(1).max(8);
const meters = z.number().positive().max(10000).multipleOf(0.5);
const variant = z.strictObject({
  id,
  origin,
  repetitions: z.int().min(1).max(200),
  meters,
  zone: zone.optional(),
  restSeconds: z.int().min(0).max(3600).optional(),
  sendoffSeconds: z.int().min(1).max(3600).optional(),
  swimSeconds: z.int().min(1).max(3600).optional(),
});
const block = z.strictObject({
  ...base,
  kind: z.literal("block"),
  objectives: z.array(text).min(1).max(10),
  method: text.optional(),
  equipment: z.array(text).max(10),
  occupancy: z.array(occupancy).min(1).max(3).optional(),
  poolMeters: z
    .array(z.literal([25, 50]))
    .min(1)
    .max(2)
    .optional(),
  setupSeconds: z.int().min(0).max(3600).optional(),
  variants: z.array(variant).min(1).max(30),
});
const structure = z.strictObject({
  ...base,
  kind: z.literal("structure"),
  sections: z
    .array(z.strictObject({ name: text, blocks: z.array(id).min(1).max(30) }))
    .min(1)
    .max(30),
});
const history = z.strictObject({
  ...base,
  kind: z.literal("history"),
  date: z.iso.date(),
  minutes: z.int().min(1).max(1440),
  structureId: id.optional(),
  series: z
    .array(z.strictObject({ blockId: id, variantId: id }))
    .min(1)
    .max(80),
});
const preference = z.strictObject({
  ...base,
  kind: z.literal("preference"),
  weekday: z.int().min(1).max(7).optional(),
  occupancy: occupancy.optional(),
  preferredMeters: meters.optional(),
  preferredMethod: text.optional(),
});
export const contract = z.strictObject({
  version: z.literal(1),
  entries: z
    .array(
      z.discriminatedUnion("kind", [block, structure, history, preference]),
    )
    .max(300),
});
export type Bundle = z.infer<typeof contract>;
export type Entry = Bundle["entries"][number];
export type Block = z.infer<typeof block>;
export type Variant = z.infer<typeof variant>;
export const maxBytes = 400000;
export function parseBundle(json: string): Bundle {
  if (new TextEncoder().encode(json).length > maxBytes)
    throw Error("Datei zu groß (maximal 400 kB).");
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw Error("Ungültiges JSON.");
  }
  const result = contract.safeParse(value);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw Error(
      "Importformat v1 prüfen · " +
        (issue.path.join(".") || "Datei") +
        " · " +
        issue.message,
    );
  }
  const ids = new Set<string>();
  for (const entry of result.data.entries) {
    if (ids.has(entry.id)) throw Error("Doppelte ID · " + entry.id);
    ids.add(entry.id);
    if (
      entry.kind === "preference" &&
      !entry.preferredMeters &&
      !entry.preferredMethod
    )
      throw Error("Präferenz ohne Wert · " + entry.id);
    if (entry.kind !== "block") continue;
    const variants = new Set<string>();
    for (const v of entry.variants) {
      if (variants.has(v.id))
        throw Error("Doppelte Variante · " + entry.id + "/" + v.id);
      variants.add(v.id);
      if (
        v.sendoffSeconds !== undefined &&
        (v.restSeconds !== undefined ||
          (v.swimSeconds !== undefined && v.swimSeconds > v.sendoffSeconds))
      )
        throw Error(
          "Widersprüchliche Pause oder Abgangszeit · " + entry.id + "/" + v.id,
        );
    }
  }
  return result.data;
}

export function checkedBundle(entries: Entry[]): Bundle {
  const bundle = parseBundle(JSON.stringify({ version: 1, entries }));
  const index = new Map(bundle.entries.map((e) => [e.id, e]));
  for (const e of bundle.entries) {
    if (e.kind === "structure")
      for (const part of e.sections)
        for (const key of part.blocks) {
          if (index.get(key)?.kind !== "block")
            throw Error(e.id + " benötigt Baustein " + key);
        }
    if (e.kind === "history") {
      if (e.structureId && index.get(e.structureId)?.kind !== "structure")
        throw Error(e.id + " benötigt Struktur " + e.structureId);
      for (const row of e.series) {
        const b = index.get(row.blockId);
        if (
          b?.kind !== "block" ||
          !b.variants.some((v) => v.id === row.variantId)
        )
          throw Error(e.id + " benötigt " + row.blockId + "/" + row.variantId);
      }
    }
  }
  return bundle;
}

export function mergeBundle(current: Bundle, incoming: Bundle) {
  const byId = new Map(current.entries.map((e) => [e.id, e]));
  let added = 0,
    unchanged = 0;
  const conflicts: string[] = [];
  for (const entry of incoming.entries) {
    const old = byId.get(entry.id);
    if (!old) {
      byId.set(entry.id, entry);
      added++;
    } else if (JSON.stringify(old) === JSON.stringify(entry)) unchanged++;
    else conflicts.push(entry.id);
  }
  const bundle = checkedBundle(
    [...byId.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  );
  return { bundle, added, unchanged, conflicts };
}

export function changeEntry(
  current: Bundle,
  action:
    | { kind: "remove"; id: string }
    | { kind: "rename"; id: string; title: string },
) {
  const entries = current.entries.flatMap((entry) => {
    if (entry.id !== action.id) return [entry];
    if (action.kind === "remove") return [];
    return [
      {
        ...entry,
        title: action.title.trim(),
        source: { ...entry.source, origin: "manual" as const },
      },
    ];
  });
  return checkedBundle(entries);
}

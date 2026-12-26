import type { Timing } from "../weekModel";
import type { Block, Variant, Bundle } from "./contract";
import { plainDay } from "../planningDates";
import {
  type MaterialCatalog,
  type MaterialNames,
  materials,
  legacyId,
} from "../catalog";
import {
  resolveTrainingContext,
  type Venue,
  type SlotPreference,
} from "../trainingContext";
type Context = Timing & { date: string; sourceSlot?: string };
type Resolved = ReturnType<typeof resolveTrainingContext>;

export function describe(b: Block, v: Variant) {
  return [
    v.repetitions + " × " + v.meters + " m " + b.title,
    v.zone && "BZ" + v.zone,
    v.restSeconds && "P. " + v.restSeconds + " s",
    v.sendoffSeconds && "Abgang " + v.sendoffSeconds + " s",
  ]
    .filter(Boolean)
    .join(", ");
}
export function estimate(v: Variant, setup: number | undefined) {
  const n = v.repetitions;
  const swim = v.swimSeconds;
  const between =
    v.sendoffSeconds ??
    (swim !== undefined && v.restSeconds !== undefined
      ? swim + v.restSeconds
      : undefined);
  const seconds =
    swim !== undefined && (n === 1 || between !== undefined)
      ? (n - 1) * (between ?? 0) + swim + (setup ?? 0)
      : null;
  return { meters: n * v.meters, seconds };
}
export function assess(
  b: Block,
  v: Variant,
  { constraints: ctx, resources }: Resolved,
  catalog?: MaterialCatalog,
) {
  const { meters, seconds } = estimate(v, b.setupSeconds);
  const conflicts: string[] = [];
  if (ctx.activity !== "Wasser") conflicts.push("Nur Wassertraining");
  if (resources.lanes === 0) conflicts.push("Keine Bahn verfügbar");
  for (const name of b.legacy?.equipment ?? [])
    if (!legacyId(materials, name))
      conflicts.push("Material ungeklärt · " + name);
  const names: MaterialNames = catalog?.all ?? materials;
  for (const id of b.equipment)
    if (
      (catalog && !Object.hasOwn(catalog.available, id)) ||
      !Array.isArray(resources.materials) ||
      !resources.materials.some((item) => item.id === id)
    )
      conflicts.push("Material fehlt · " + (names[id] ?? id));
  if (b.occupancy && (!ctx.occupancy || !b.occupancy.includes(ctx.occupancy)))
    conflicts.push(
      ctx.occupancy ? "Bahn zu voll oder ungeeignet" : "Bahnbelegung unbekannt",
    );
  if (
    b.poolMeters &&
    (!resources.poolMeters || !b.poolMeters.includes(resources.poolMeters))
  )
    conflicts.push("Bahnlänge erforderlich · " + b.poolMeters.join("/") + " m");
  const minimum =
    (v.repetitions - 1) * (v.sendoffSeconds ?? v.restSeconds ?? 0) +
    (b.setupSeconds ?? 0);
  if ((seconds ?? minimum) > ctx.minutes * 60 || minimum >= ctx.minutes * 60)
    conflicts.push("Zeitfenster zu kurz");
  return { meters, seconds, conflicts };
}
export function choices(
  bundle: Bundle,
  ctx: Context,
  source?: {
    catalog?: MaterialCatalog;
    venues: Venue[];
    preferences: SlotPreference[];
  },
) {
  const resolved = resolveTrainingContext(
    ctx,
    source?.venues,
    source?.preferences,
  );
  const { explicit, targets } = resolved;

  const weekday = ((((plainDay(ctx.date) + 3) % 7) + 7) % 7) + 1;
  const prefs = bundle.entries
    .filter((e) => e.kind === "preference")
    .filter(
      (e) =>
        (!e.weekday || e.weekday === weekday) &&
        (!e.occupancy || e.occupancy === ctx.occupancy),
    );
  return bundle.entries
    .filter((e) => e.kind === "block")
    .flatMap((b) =>
      b.variants.map((v) => {
        const check = assess(b, v, resolved, source?.catalog);
        const reasons: string[] = [];
        for (const [field, label] of [
          ["objectives", "Ziel"],
          ["contents", "Inhalt"],
          ["methods", "Methode"],
        ] as const) {
          const ids = b[field] ?? [];
          if (ids.some((id) => targets[field]?.some((t) => t === id)))
            reasons.push(label);
          if (ids.some((id) => explicit[field]?.some((t) => t === id)))
            reasons.push(label + " bevorzugt");
        }
        if (b.equipment.some((id) => explicit.materials?.includes(id)))
          reasons.push("Material bevorzugt");
        const libraryPreference =
          prefs.some((p) => p.preferredMethod) && !explicit.methods?.length
            ? !!b.methods?.some((id) =>
                prefs.some((p) => p.preferredMethod === id),
              )
            : undefined;
        if (libraryPreference) reasons.push("Bibliothekspräferenz");
        const avoid =
          b.contents?.some((id) => explicit.avoidContents?.includes(id)) ||
          b.methods?.some((id) => explicit.avoidMethods?.includes(id));
        if (avoid) reasons.push("Eher vermeiden");
        return {
          avoid: !!avoid,
          libraryPreference,
          ...check,
          id: b.id + "/" + v.id,
          block: b,
          variant: v,
          label: describe(b, v),
          reasons,
          origin: v.origin,
        };
      }),
    )
    .sort(
      (a, b) =>
        Number(!!a.conflicts.length) - Number(!!b.conflicts.length) ||
        Number(a.avoid) - Number(b.avoid) ||
        b.reasons.length - a.reasons.length ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    );
}

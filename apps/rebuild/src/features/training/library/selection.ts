import type { Timing } from "../weekModel";
import type { Block, Variant, Bundle } from "./contract";
import { plainDay } from "../planningDates";
type Context = Timing & { date: string };
const normalize = (s: string) => s.toLowerCase().trim();
export function describe(b: Block, v: Variant) {
  return [
    v.repetitions + " × " + v.meters + " m " + b.title,
    v.zone && "BZ" + v.zone,
    v.restSeconds && "P. " + v.restSeconds + " s",
    v.sendoffSeconds && "Abgang " + v.sendoffSeconds + " s",
  ]
    .filter(Boolean)
    .join(" · ");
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
export function assess(b: Block, v: Variant, ctx: Context) {
  const { meters, seconds } = estimate(v, b.setupSeconds);
  const conflicts: string[] = [];
  if (ctx.activity !== "Wasser") conflicts.push("Nur Wassertraining");
  const available = (ctx.equipment ?? "").split(",").map(normalize);
  for (const name of b.equipment)
    if (!available.includes(normalize(name)))
      conflicts.push("Material fehlt · " + name);
  if (b.occupancy && (!ctx.occupancy || !b.occupancy.includes(ctx.occupancy)))
    conflicts.push(
      ctx.occupancy ? "Bahn zu voll oder ungeeignet" : "Bahnbelegung unbekannt",
    );
  if (
    b.poolMeters &&
    (!ctx.poolMeters || !b.poolMeters.includes(ctx.poolMeters))
  )
    conflicts.push("Bahnlänge erforderlich · " + b.poolMeters.join("/") + " m");
  const minimum =
    (v.repetitions - 1) * (v.sendoffSeconds ?? v.restSeconds ?? 0) +
    (b.setupSeconds ?? 0);
  if ((seconds ?? minimum) > ctx.minutes * 60 || minimum >= ctx.minutes * 60)
    conflicts.push("Zeitfenster zu kurz");
  return { meters, seconds, conflicts };
}
export function choices(bundle: Bundle, ctx: Context) {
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
        const check = assess(b, v, ctx);
        const reasons: string[] = [];
        if (
          ctx.objective &&
          b.objectives.some((o) => normalize(o) === normalize(ctx.objective!))
        )
          reasons.push("Trainingsziel");
        if (
          ctx.preferredMeters !== undefined
            ? ctx.preferredMeters === v.meters
            : prefs.some((p) => p.preferredMeters === v.meters)
        )
          reasons.push("Teilstrecke");
        if (b.method && prefs.some((p) => p.preferredMethod === b.method))
          reasons.push("Methode");
        return {
          ...check,
          id: b.id + "/" + v.id,
          label: describe(b, v),
          reasons,
          origin: v.origin,
        };
      }),
    )
    .sort(
      (a, b) =>
        Number(!!a.conflicts.length) - Number(!!b.conflicts.length) ||
        b.reasons.length - a.reasons.length ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    );
}

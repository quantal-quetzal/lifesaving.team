import { affinity, type Comparison } from "./history";
import { duration, changed, scoreSequence, type Limits } from "./sequence";
import { checkTrainingText } from "../../../../../../src/client/coach/markdown.ts";
import type { Entry } from "./contract";
import { resolveTrainingContext } from "../trainingContext";
import { assess, choices, estimate } from "./selection";
type Option = ReturnType<typeof choices>[number];
type Candidate = {
  rows: Option[];
  meters: number;
  seconds: number;
  unknown: boolean;
  score: number;
  switches: number;
  key: string;
};
function rank(a: Candidate, b: Candidate) {
  return (
    b.score - a.score ||
    a.switches - b.switches ||
    Number(a.unknown) - Number(b.unknown) ||
    a.seconds - b.seconds ||
    (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
  );
}
function identity(text: string) {
  return text
    .replace(/^#+ .*$/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
export function propose(
  bundle: Parameters<typeof choices>[0],
  session: Parameters<typeof choices>[1],
  context: Parameters<typeof choices>[2],
  target: number | undefined,
  zone?: number,
  limits: Limits = {},
  examples: Comparison[] = [],
  excluded: readonly string[] = [],
  scores: Record<string, number> = {},
  recent?: string,
) {
  if (limits.blocked)
    return {
      error:
        "Kein Vorschlag für diesen Tag. Trainingsausfall oder widersprüchliche Wochenvorgaben.",
    };
  if (limits.maxMeters && target !== undefined && target > limits.maxMeters)
    return {
      error:
        "Der Umfang überschreitet die Vorgabe von " + limits.maxMeters + " m.",
    };
  if (limits.maxZone && zone && zone > limits.maxZone)
    return { error: "Die Zielzone überschreitet BZ " + limits.maxZone + "." };

  const skipped = new Set(excluded.map(identity));
  const ceiling = target ?? limits.maxMeters ?? Infinity;
  const resolved = resolveTrainingContext(
    session,
    context?.venues,
    context?.preferences,
  );
  const options = choices(bundle, session, context);
  const groups = new Map<string, Option[]>();
  for (const o of options) {
    if (
      o.conflicts.length ||
      (limits.maxZone && (!o.variant.zone || o.variant.zone > limits.maxZone))
    )
      continue;
    const list = groups.get(o.block.id) ?? [];
    list.push(o);
    groups.set(o.block.id, list);
  }
  const templates = bundle.entries
    .filter(
      (e): e is Extract<Entry, { kind: "structure" }> => e.kind === "structure",
    )
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  let best:
    | (Candidate & {
        text: string;
        title: string;
        factors: ReturnType<typeof scoreSequence>["factors"];
      })
    | undefined;
  let budget = 50000;
  const limit = session.minutes * 60;
  for (const template of templates) {
    const ids = template.sections.flatMap((s) => s.blocks);
    if (ids.length > 100 || ids.some((id) => !groups.has(id))) continue;
    let pool: Candidate[] = [
      {
        rows: [],
        meters: 0,
        seconds: 0,
        unknown: false,
        score: 0,
        switches: 0,
        key: "",
      },
    ];
    for (const id of ids) {
      const next: Candidate[] = [];
      for (const partial of pool)
        for (const o of groups.get(id)!) {
          if (--budget < 0)
            return {
              error: "Suchgrenze erreicht. Bitte die Bibliothek eingrenzen.",
            };
          const meters = partial.meters + o.meters;
          if (meters > ceiling) continue;
          const change = changed(partial.rows.at(-1), o);
          const timing = duration(o, change, limits);
          const seconds = partial.seconds + timing.seconds;
          const unknown = partial.unknown || timing.unknown;
          if (
            timing.impossible ||
            seconds > limit ||
            (seconds === limit && unknown)
          )
            continue;
          const rows = [...partial.rows, o];
          const switches = partial.switches + Number(change);
          next.push({
            rows,
            meters,
            seconds,
            unknown,
            switches,
            score: scoreSequence(rows, switches, resolved, zone, limits.weights)
              .score,
            key: partial.key + "|" + o.id,
          });
        }
      pool = next.sort(rank).slice(0, 256);
      if (!pool.length) break;
    }
    for (const candidate of pool) {
      if (examples.length) {
        const factors = scoreSequence(
          candidate.rows,
          candidate.switches,
          resolved,
          zone,
          limits.weights,
        );
        const weight = factors.factors.reduce((sum, c) => sum + c.weight, 0);
        candidate.score =
          (candidate.score * weight + 10 * affinity(candidate.rows, examples)) /
          (weight + 10);
      }
    }
    for (const candidate of pool) {
      const fit = scores[template.id];
      if (typeof fit === "number")
        candidate.score = 0.7 * candidate.score + 0.3 * fit;
    }
    for (const candidate of pool.sort(rank)) {
      if (
        (target !== undefined && candidate.meters !== target) ||
        (best && rank(best, candidate) <= 0)
      )
        continue;
      let i = 0;
      const text = template.sections
        .map(
          (s) =>
            "## " +
            s.name +
            "\n\n" +
            s.blocks.map(() => candidate.rows[i++].label).join("\n"),
        )
        .join("\n\n");
      if (text.length > 19998 || skipped.has(identity(text))) continue;
      if (recent && identity(recent) === identity(text)) {
        candidate.score -= 0.2;
        if (best && rank(best, candidate) <= 0) continue;
      }
      const check = checkTrainingText(text);
      let minimumTime = 0,
        transitions = 0;
      for (const [index, { variant: v, block }] of candidate.rows.entries()) {
        const swim =
          v.swimSeconds ??
          (limits.pace ? Math.ceil((v.meters * limits.pace) / 100) : 0);
        minimumTime +=
          (block.setupSeconds ?? 0) +
          swim +
          (v.repetitions - 1) *
            (v.sendoffSeconds ?? swim + (v.restSeconds ?? 0));
        if (
          index &&
          [...candidate.rows[index - 1].block.equipment].sort().join(",") !==
            [...block.equipment].sort().join(",")
        )
          transitions++;
      }
      minimumTime += transitions * (limits.changeSeconds ?? 0);
      if (
        minimumTime > limit ||
        minimumTime !== candidate.seconds ||
        transitions !== candidate.switches
      )
        continue;
      if (
        check.questions.length ||
        check.total !== candidate.meters ||
        check.series.length !== ids.length ||
        check.series.some((r, index) => {
          const o = candidate.rows[index];
          return (
            o.block.id !== ids[index] ||
            (limits.maxZone && (!r.zone || Number(r.zone) > limits.maxZone)) ||
            r.distance !== estimate(o.variant, 0).meters ||
            r.zone !== String(o.variant.zone ?? "") ||
            r.rest !==
              (o.variant.restSeconds ? o.variant.restSeconds + " s" : "") ||
            (r.sendoff ?? "") !==
              (o.variant.sendoffSeconds
                ? o.variant.sendoffSeconds + " s"
                : "") ||
            assess(o.block, o.variant, resolved, context?.catalog).conflicts
              .length
          );
        })
      )
        continue;
      if (zone && !check.series.some((r) => Number(r.zone) === zone)) continue;
      best = {
        ...candidate,
        text,
        title: template.title,
        factors: scoreSequence(
          candidate.rows,
          candidate.switches,
          resolved,
          zone,
          limits.weights,
        ).factors,
      };
      if (!recent || identity(recent) !== identity(text)) break;
    }
  }
  return (
    best ?? {
      error: limits.maxZone
        ? "Kein passender Entwurf. Jede Serie braucht eine bekannte Zone bis BZ " +
          limits.maxZone +
          "."
        : "Kein geprüfter Entwurf für diese Strecke. Prüfe Struktur, Varianten, Material und Zeitfenster.",
    }
  );
}

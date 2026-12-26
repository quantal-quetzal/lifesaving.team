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
export function propose(
  bundle: Parameters<typeof choices>[0],
  session: Parameters<typeof choices>[1],
  context: Parameters<typeof choices>[2],
  target: number,
  zone?: number,
) {
  const resolved = resolveTrainingContext(
    session,
    context?.venues,
    context?.preferences,
  );
  const options = choices(bundle, session, context);
  const groups = new Map<string, Option[]>();
  for (const o of options) {
    if (o.conflicts.length) continue;
    const list = groups.get(o.block.id) ?? [];
    list.push(o);
    groups.set(o.block.id, list);
  }
  const templates = bundle.entries
    .filter(
      (e): e is Extract<Entry, { kind: "structure" }> => e.kind === "structure",
    )
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  let best: (Candidate & { text: string; title: string }) | undefined;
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
          const v = o.variant;
          const seconds =
            partial.seconds +
            (o.seconds ??
              (v.repetitions - 1) *
                (v.sendoffSeconds ??
                  (v.swimSeconds ?? 0) + (v.restSeconds ?? 0)) +
                (v.swimSeconds ?? 0) +
                (o.block.setupSeconds ?? 0));
          if (
            meters > target ||
            seconds > limit ||
            (seconds === limit && (partial.unknown || o.seconds === null))
          )
            continue;
          const prev = partial.rows.at(-1)?.block.equipment;
          const change =
            !!prev &&
            (prev.length !== o.block.equipment.length ||
              prev.some((x) => !o.block.equipment.includes(x)));
          const score =
            partial.score +
            (zone && v.zone === zone ? o.meters : 0) +
            (o.avoid ? -1 : o.reasons.length);
          next.push({
            rows: [...partial.rows, o],
            meters,
            seconds,
            unknown: partial.unknown || o.seconds === null,
            score,
            switches: partial.switches + Number(change),
            key: partial.key + "|" + o.id,
          });
        }
      pool = next.sort(rank).slice(0, 256);
      if (!pool.length) break;
    }
    for (const candidate of pool.sort(rank)) {
      if (candidate.meters !== target || (best && rank(best, candidate) <= 0))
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
      if (text.length > 19998) continue;
      const check = checkTrainingText(text);
      let minimumTime = 0;
      for (const { variant: v, block } of candidate.rows) {
        minimumTime +=
          (block.setupSeconds ?? 0) +
          (v.swimSeconds ?? 0) +
          (v.repetitions - 1) *
            (v.sendoffSeconds ?? (v.swimSeconds ?? 0) + (v.restSeconds ?? 0));
      }
      if (minimumTime > limit || minimumTime !== candidate.seconds) continue;
      if (
        check.questions.length ||
        check.total !== target ||
        check.series.length !== ids.length ||
        check.series.some((r, index) => {
          const o = candidate.rows[index];
          return (
            o.block.id !== ids[index] ||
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
      best = { ...candidate, text, title: template.title };
      break;
    }
  }
  return (
    best ?? {
      error:
        "Kein geprüfter Entwurf für diese Strecke. Prüfe Struktur, Varianten, Material und Zeitfenster.",
    }
  );
}

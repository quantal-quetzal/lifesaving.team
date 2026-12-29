import { useMemo, useState } from "react";
import { checkTrainingText } from "../../../../../../src/client/coach/markdown.ts";
import { phaseLabel } from "../planningModel";
import { meters, messages, type Range } from "./model";
import type { Recommendation } from "./week";
import { seriesAdvice } from "./series";

function range([a, b]: Range) {
  return a === b
    ? a.toLocaleString("de-DE")
    : a.toLocaleString("de-DE") + "–" + b.toLocaleString("de-DE");
}
export function Advice({ rec, text }: { rec: Recommendation; text: string }) {
  const [expanded, expand] = useState(false);
  const result = seriesAdvice(rec);
  const planned = useMemo(
    () => (expanded && text.trim() ? checkTrainingText(text) : null),
    [text, expanded],
  );
  const { params: p, reference, slot } = rec;
  return (
    <details
      onToggle={(e) => expand(e.currentTarget.open)}
      className="max-h-[28dvh] overflow-y-auto rounded-md bg-paper px-3 text-left text-xs"
    >
      <summary className="cursor-pointer py-2 font-bold">
        {slot.goalMeters ? "Ziel" : "Empfehlung"} ·{" "}
        {rec.meters !== undefined
          ? meters(rec.meters)
          : Math.round(p.volume * 100) + " %"}{" "}
        · {rec.label}
      </summary>
      <div className="space-y-2 pb-3">
        <p>
          {phaseLabel(p.type, p.occurrence)} · Woche {p.index + 1}/{p.count} ·{" "}
          {Math.round(p.volume * 100)} %
          {reference
            ? " von " +
              meters(reference.distanceMeters) +
              " / " +
              reference.durationMinutes +
              " Min."
            : " · Referenzumfang bei der Gruppe ergänzen"}
          {slot.goalMeters && rec.calculated !== undefined
            ? " · Automatisch " + meters(rec.calculated)
            : ""}
          {!slot.poolMeters ? " · 25-m-Bahn angenommen" : ""}
          {p.feedback.length ? " · Basisprofil" : ""}
        </p>
        {planned && (
          <p>
            Geplant · {meters(planned.total)}
            {planned.questions.length || !planned.series.length
              ? " (unvollständig)"
              : rec.meters !== undefined
                ? " · " +
                  (planned.total > rec.meters ? "+" : "") +
                  meters(planned.total - rec.meters)
                : ""}
          </p>
        )}
        {result.sets.map((s, i) => (
          <div key={s.label} className="font-medium">
            <b>
              HS{result.sets.length > 1 ? i + 1 : ""} · {s.label}
            </b>
            {s.volume ? " · " + range(s.volume) + " m" : ""} · TS{" "}
            {range(s.distance)} m · P. {range(s.rest)} s · BZ {range(s.zone)}
          </div>
        ))}
        {!p.share && <p>Keine Hauptserie vorgesehen.</p>}
        {result.feedback
          .filter((f) => f.severity === "warning")
          .map((f) => (
            <p key={f.code}>{messages[f.code]}</p>
          ))}
      </div>
    </details>
  );
}

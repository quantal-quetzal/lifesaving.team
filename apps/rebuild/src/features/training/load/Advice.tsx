import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { checkTrainingText } from "../../../../../../src/client/coach/markdown.ts";
import { phaseLabel } from "../planningModel";
import { meters, messages, type Range } from "./model";
import type { Recommendation } from "./week";
import { seriesAdvice, canAddSpeed, type TimingCheck } from "./series";

function range([a, b]: Range) {
  return a === b
    ? a.toLocaleString("de-DE")
    : a.toLocaleString("de-DE") + "–" + b.toLocaleString("de-DE");
}
export function Advice({ rec, text }: { rec: Recommendation; text: string }) {
  const [timing, setTiming] = useState<TimingCheck>({});
  const [expanded, expand] = useState(false);
  const result = seriesAdvice(rec, timing);
  const planned = useMemo(
    () => (expanded && text.trim() ? checkTrainingText(text) : null),
    [text, expanded],
  );
  const { params: p, reference, slot } = rec;
  const secondary =
    timing.secondary ?? /sprint|schnelligkeit/i.test(slot.objective ?? "");
  const pace = (key: "primary" | "other" | "speed", label: string) => (
    <label>
      {label}
      <Input
        className="h-8 bg-white"
        type="number"
        min={1}
        max={3600}
        placeholder="s / 100 m"
        value={timing[key] ?? ""}
        onChange={(e) =>
          setTiming({ ...timing, [key]: Number(e.target.value) || undefined })
        }
      />
    </label>
  );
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
          .filter(
            (f) =>
              f.severity === "warning" ||
              f.code === "SECONDARY_SET_SKIPPED" ||
              f.code === "VOLUME_ADJUSTED",
          )
          .map((f) => (
            <p key={f.code}>{messages[f.code]}</p>
          ))}
        {rec.meters !== undefined && (
          <details>
            <summary className="cursor-pointer font-semibold">
              {result.status === "FEASIBLE"
                ? "Zeit rechnerisch möglich"
                : result.status === "CONFLICT"
                  ? "Machbarkeit prüfen"
                  : "Zeit ungeprüft"}{" "}
              · Angaben für diese Vorschau
            </summary>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {!!p.share && pace("primary", "Hauptserie")}
              {pace("other", "Übrige Strecken")}
              {canAddSpeed(rec) && secondary && pace("speed", "Schnelligkeit")}
            </div>
            {canAddSpeed(rec) && (
              <label className="block mt-2">
                <input
                  type="checkbox"
                  checked={secondary}
                  onChange={(e) =>
                    setTiming({ ...timing, secondary: e.target.checked })
                  }
                />{" "}
                Schnelligkeit ergänzen
              </label>
            )}
            {slot.poolMeters ? (
              <label className="block mt-2">
                <input
                  type="checkbox"
                  checked={!!timing.allowShort}
                  onChange={(e) =>
                    setTiming({ ...timing, allowShort: e.target.checked })
                  }
                />{" "}
                Pausen innerhalb der Bahn möglich
              </label>
            ) : (
              <p>Bahnlänge am Termin ergänzen.</p>
            )}
          </details>
        )}
      </div>
    </details>
  );
}

import type { cycleContext } from "./cycleContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkoutPreview } from "../WorkoutPreview";
import { propose } from "./proposal";

export function Proposal({
  cycle,
  bundle,
  session,
  context,
  insert,
}: {
  cycle: ReturnType<typeof cycleContext> | undefined;
  bundle: Parameters<typeof propose>[0];
  session: Parameters<typeof propose>[1];
  context: Parameters<typeof propose>[2];
  insert: (text: string) => void;
}) {
  const [result, setResult] = useState<ReturnType<typeof propose>>();
  return (
    <details className="rounded-lg border p-3">
      <summary className="cursor-pointer font-bold">
        Einheit vorschlagen
      </summary>
      {cycle?.summary && (
        <p className="mt-2 text-sm text-ink-soft">{cycle.summary}</p>
      )}
      {cycle?.load && (
        <p className="text-sm">
          Ziel und Zone gemäß Belastungsvorgabe wählen. Keine automatische
          Umrechnung.
        </p>
      )}
      <form
        className="my-3 flex flex-wrap items-end gap-2 text-sm"
        onChange={() => setResult(undefined)}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setResult(
            propose(
              bundle,
              session,
              context,
              Number(data.get("meters")),
              Number(data.get("zone")) || undefined,
              {
                ...cycle,
                changeSeconds: data.get("change")
                  ? Number(data.get("change"))
                  : undefined,
                pace: Number(data.get("pace")) || undefined,
              },
            ),
          );
        }}
      >
        <label className="w-32">
          Ziel in Metern
          <Input type="number" name="meters" min={1} required step={0.5} />
        </label>
        <label className="w-28">
          BZ-Fokus
          <Input
            name="zone"
            type="number"
            min={1}
            max={8}
            placeholder="Optional"
          />
        </label>
        <Button disabled={!context || !cycle}>Vorschlagen</Button>
        <details className="w-full">
          <summary className="cursor-pointer">Zeitannahmen</summary>
          <div className="grid gap-2 sm:grid-cols-2 mt-2">
            <label>
              Fehlende Schwimmzeit (s/100 m)
              <Input name="pace" type="number" min={1} placeholder="Offen" />
            </label>
            <label>
              Je Materialwechsel (s)
              <Input name="change" type="number" min={0} placeholder="Offen" />
            </label>
          </div>
        </details>
      </form>
      {result &&
        ("error" in result ? (
          <p role="status">{result.error}</p>
        ) : (
          <>
            <strong>{result.title}</strong>
            <WorkoutPreview text={result.text} />
            <p className="mb-2 text-sm">
              {result.unknown
                ? "Dauer offen · Zeitangaben fehlen"
                : Math.ceil(result.seconds / 60) + " Min. geschätzt"}{" "}
              · {result.switches} Materialwechsel
            </p>
            {result.factors.length > 0 && (
              <details className="mb-3 text-sm">
                <summary className="cursor-pointer">Bewertung</summary>
                {result.factors.map((f) => (
                  <p key={f.name}>
                    {f.name} · {Math.round(100 * f.score)} % erfüllt ·{" "}
                    {Math.round(100 * f.share)} % Gewicht
                  </p>
                ))}
              </details>
            )}
            <Button onClick={() => insert("\n" + result.text + "\n")}>
              Entwurf einfügen
            </Button>
          </>
        ))}
    </details>
  );
}

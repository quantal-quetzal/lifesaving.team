import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkoutPreview } from "../WorkoutPreview";
import { propose } from "./proposal";

export function Proposal({
  bundle,
  session,
  context,
  insert,
}: {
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
        <Button disabled={!context}>Vorschlagen</Button>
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
                ? "Dauer offen · Schwimmzeiten oder Pausen fehlen"
                : Math.ceil(result.seconds / 60) +
                  " Min. ohne Wechselzeit"}{" "}
              · {result.switches} Materialwechsel
            </p>
            <Button onClick={() => insert("\n" + result.text + "\n")}>
              Entwurf einfügen
            </Button>
          </>
        ))}
    </details>
  );
}

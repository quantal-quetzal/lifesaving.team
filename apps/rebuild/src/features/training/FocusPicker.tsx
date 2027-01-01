import { focusLabels, keys, type Focus } from "./catalog";

export function FocusPicker({
  value = [],
  change,
  legacy = false,
}: {
  value?: Focus[];
  legacy?: boolean;
  change: (next: Focus[]) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-sm font-bold">
        Konditionelle Schwerpunkte
      </legend>
      <div className="flex flex-wrap gap-1">
        {keys(focusLabels).map((key) => (
          <button
            type="button"
            className="min-h-9 rounded-full border border-ink/20 px-2.5 py-1 text-xs font-medium aria-pressed:bg-ink aria-pressed:text-white"
            key={key}
            aria-pressed={value.includes(key)}
            onClick={() =>
              change(
                value.includes(key)
                  ? value.filter((k) => k !== key)
                  : keys(focusLabels).filter(
                      (k) => k === key || value.includes(k),
                    ),
              )
            }
          >
            {focusLabels[key]}
          </button>
        ))}
      </div>
      <div
        className="mt-1 text-xs font-normal text-ink-soft"
        aria-live="polite"
      >
        {legacy ? (
          <>
            Die bisherige Notiz kann die Serienwahl noch beeinflussen.{" "}
            <button
              className="underline"
              type="button"
              onClick={() => change([])}
            >
              Nur Phasenprofil verwenden
            </button>
          </>
        ) : !value.length ? (
          "Automatisch nach Phasenprofil"
        ) : (
          <>
            {value.includes("KA") && (
              <p>Für Kraftausdauer Übung und Widerstand selbst festlegen.</p>
            )}
            {value.includes("A") && value.includes("KA") && (
              <p>
                Ausdauer und Kraftausdauer zusammen lassen die Streckenlänge
                offen.
              </p>
            )}
            {value.includes("SA") && value.includes("S") && (
              <p>Bei nur einer Ergänzung hat eine passende SA-Serie Vorrang.</p>
            )}
            {value.includes("S") || value.includes("SA")
              ? "Zusatzserien nur bei passender Phase, Dauer und Wettkampflage."
              : null}
            {value.length === 1 &&
              value.includes("A") &&
              "Längere Teilstrecken in BZ 2–4 bevorzugen."}
          </>
        )}
      </div>
    </fieldset>
  );
}

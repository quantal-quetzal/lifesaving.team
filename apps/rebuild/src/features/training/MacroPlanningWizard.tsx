import { useState } from "react";
import { useMutation } from "convex/react";
import { ChevronLeft, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MacroProposalTimeline } from "@/features/training/MacroProposalTimeline";
import {
  proposeMacroRanges,
  validateHighlights,
  validateMacroRanges,
} from "@/features/training/macroSuggestions";
import type { MacroRange } from "@/features/training/macroSuggestions";
import type {
  PlanNode,
  SeasonHighlight,
} from "@/features/training/planningModel";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

type MacroDraft = MacroRange & {
  id?: Id<"trainingPlans">;
  expectedUpdatedAt?: number;
};

export function MacroPlanningWizard({
  groupId,
  season,
  existingMacros,
  onClose,
}: {
  groupId: string;
  season: PlanNode;
  existingMacros: PlanNode[];
  onClose: () => void;
}) {
  const [step, setStep] = useState<"highlights" | "macros">("highlights");
  const [highlights, setHighlights] = useState<SeasonHighlight[]>(
    season.highlights ?? [],
  );
  const [macros, setMacros] = useState<MacroDraft[]>(() =>
    [...existingMacros]
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map(({ id, startDate, endDate, updatedAt }) => ({
        id,
        startDate,
        endDate,
        expectedUpdatedAt: updatedAt,
      })),
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const saveMacroPlan = useMutation(api.training.saveMacroPlan);
  const seasonStart = season.startDate;
  const seasonEnd = season.endDate;

  function updateHighlight(index: number, patch: Partial<SeasonHighlight>) {
    setHighlights((current) =>
      current.map((highlight, i) => {
        if (i !== index) return highlight;
        const next = { ...highlight, ...patch };
        if (
          patch.startDate &&
          (!next.endDate || next.endDate < patch.startDate)
        )
          next.endDate = patch.startDate;
        return next;
      }),
    );
    setError(null);
  }

  function openEditor(nextRanges: MacroRange[]) {
    const saved = [...existingMacros].sort((a, b) =>
      a.startDate.localeCompare(b.startDate),
    );
    setMacros(
      nextRanges.map((range, index) => ({
        ...range,
        ...(saved[index]
          ? { id: saved[index]!.id, expectedUpdatedAt: saved[index]!.updatedAt }
          : {}),
      })),
    );
    setSelectedIndex(0);
    setError(null);
    setConfirmRemoval(false);
    setStep("macros");
  }

  function propose() {
    if (!highlights.length) {
      setError(
        "Lege mindestens ein Saisonhighlight an, um Makrozyklen vorzuschlagen.",
      );
      return;
    }
    const highlightIssue = validateHighlights(
      seasonStart,
      seasonEnd,
      highlights,
    );
    if (highlightIssue) {
      setError(highlightIssue);
      return;
    }
    try {
      const ranges = proposeMacroRanges(seasonStart, seasonEnd, highlights);
      if (!ranges.length) {
        setError(
          "Für diese Highlights konnte kein Makrozyklus erstellt werden.",
        );
        return;
      }
      openEditor(ranges);
    } catch {
      setError(
        "Aus diesen Highlights konnte kein Makrozyklusvorschlag erstellt werden.",
      );
    }
  }

  async function save() {
    const highlightIssue = validateHighlights(
      seasonStart,
      seasonEnd,
      highlights,
    );
    const macroIssue = validateMacroRanges(macros, highlights);
    if (highlightIssue || macroIssue) {
      setError(highlightIssue ?? macroIssue);
      return;
    }
    const removedCount = existingMacros.filter(
      (existing) => !macros.some((macro) => macro.id === existing.id),
    ).length;
    if (removedCount > 0 && !confirmRemoval) {
      setConfirmRemoval(true);
      setError(null);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveMacroPlan({
        groupId: groupId as Id<"trainingGroups">,
        seasonId: season.id,
        expectedUpdatedAt: season.updatedAt,
        highlights: highlights.map(({ title, startDate, endDate }) => ({
          title: title.trim(),
          startDate,
          endDate,
        })),
        macros: macros.map(({ id, expectedUpdatedAt, startDate, endDate }) => ({
          ...(id ? { id, expectedUpdatedAt } : {}),
          startDate,
          endDate,
        })),
      });
      toast.success("Highlights und Makrozyklen gespeichert");
      onClose();
    } catch (saveError) {
      const code = saveError instanceof Error ? saveError.message : "";
      const message = code.includes("OVERLAPPING_SEASON_HIGHLIGHTS")
        ? "Highlights dürfen sich nicht überschneiden."
        : code.includes("HIGHLIGHT_NOT_COVERED_BY_MACRO")
          ? "Jedes Highlight muss vollständig in einem Makrozyklus liegen."
          : code.includes("MACRO_HAS_CHILD_PLANS")
            ? "Ein bestehender Makrozyklus enthält Mesozyklen und kann nicht entfernt werden. Passe den Vorschlag an."
            : code.includes("MACRO_HAS_CHILD_OUTSIDE_RANGE")
              ? "Ein bestehender Mesozyklus liegt außerhalb des neuen Makrozeitraums."
              : code.includes("PLAN_CHANGED_SINCE_OPEN")
                ? "Die Saison oder ein Makrozyklus wurde zwischenzeitlich geändert. Öffne den Wizard erneut."
                : "Die Makroplanung konnte nicht gespeichert werden.";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Highlights zur Makrozyklusplanung</DialogTitle>
          <DialogDescription>
            Highlights setzen die zeitlichen Anker. Makrozyklen werden darum
            vorgeschlagen und können danach angepasst werden.
          </DialogDescription>
        </DialogHeader>
        <ol
          aria-label="Planungsschritte"
          className="flex gap-2 text-sm font-bold"
        >
          <li
            aria-current={step === "highlights" ? "step" : undefined}
            className={`rounded-md border-2 border-ink px-3 py-1 ${step === "highlights" ? "bg-lime" : "bg-white"}`}
          >
            1 · Highlights
          </li>
          <li
            aria-current={step === "macros" ? "step" : undefined}
            className={`rounded-md border-2 border-ink px-3 py-1 ${step === "macros" ? "bg-lime" : "bg-white"}`}
          >
            2 · Makrozyklen
          </li>
        </ol>

        {step === "highlights" ? (
          <section
            aria-labelledby="macro-highlights-title"
            className="space-y-4"
          >
            <div>
              <h3 id="macro-highlights-title" className="font-extrabold">
                Saisonhighlights
              </h3>
              <p className="mt-1 text-sm text-ink-soft">
                Makrozyklen werden an den Highlights ausgerichtet. Trage nur
                Ziele ein, die den Trainingsverlauf tatsächlich steuern.
              </p>
            </div>
            {highlights.length ? (
              <ol className="space-y-3">
                {highlights.map((highlight, index) => (
                  <li
                    key={index}
                    className="grid gap-3 rounded-lg border-2 border-ink/20 p-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(150px,1fr)_minmax(150px,1fr)_40px] sm:items-end"
                  >
                    <label className="grid gap-1 text-sm font-bold">
                      Highlight
                      <Input
                        autoComplete="off"
                        placeholder="Name des Highlights"
                        value={highlight.title}
                        onChange={(event) =>
                          updateHighlight(index, { title: event.target.value })
                        }
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-bold">
                      Von
                      <Input
                        type="date"
                        min={seasonStart}
                        max={seasonEnd}
                        value={highlight.startDate}
                        onChange={(event) =>
                          updateHighlight(index, {
                            startDate: event.target.value,
                          })
                        }
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-bold">
                      Bis
                      <Input
                        type="date"
                        min={highlight.startDate || seasonStart}
                        max={seasonEnd}
                        value={highlight.endDate}
                        onChange={(event) =>
                          updateHighlight(index, {
                            endDate: event.target.value,
                          })
                        }
                      />
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Highlight ${index + 1} entfernen`}
                      onClick={() =>
                        setHighlights((current) =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rounded-lg border-2 border-dashed border-ink/25 p-4 text-sm text-ink-soft">
                Noch keine Highlights
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setHighlights((current) => [
                  ...current,
                  { title: "", startDate: "", endDate: "" },
                ])
              }
            >
              <Plus aria-hidden="true" /> Highlight hinzufügen
            </Button>
          </section>
        ) : (
          <section className="space-y-5" aria-labelledby="macro-editor-title">
            <div>
              <h3 id="macro-editor-title" className="font-extrabold">
                Makrozyklen im Zeitverlauf
              </h3>
              <p className="mt-1 text-sm text-ink-soft">
                Jeder Vorschlag beginnt bis zu 15 Wochen vor seinem Highlight
                und endet zwei Wochen danach. Überlappende Vorschläge werden
                zusammengeführt.
              </p>
            </div>
            <MacroProposalTimeline
              seasonStart={seasonStart}
              seasonEnd={seasonEnd}
              highlights={highlights}
              macros={macros}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
            />
            {highlights.length > 0 && (
              <ul
                aria-label="Berücksichtigte Saisonhighlights"
                className="flex flex-wrap gap-2"
              >
                {highlights.map((highlight, index) => (
                  <li
                    key={`${highlight.title}-${index}`}
                    className="rounded-md border border-coral/50 bg-coral/5 px-2 py-1 text-xs font-semibold"
                  >
                    {highlight.title} · {highlight.startDate}
                    {highlight.endDate !== highlight.startDate
                      ? ` – ${highlight.endDate}`
                      : ""}
                  </li>
                ))}
              </ul>
            )}
            {macros.length ? (
              <ol className="space-y-2">
                {macros.map((macro, index) => (
                  <li
                    key={macro.id ?? index}
                    className={`grid gap-3 rounded-lg border-2 p-3 sm:grid-cols-[150px_minmax(130px,1fr)_minmax(130px,1fr)_40px] sm:items-end ${selectedIndex === index ? "border-ink bg-lime/20" : "border-ink/20"}`}
                  >
                    <button
                      type="button"
                      className="text-left text-sm font-extrabold"
                      aria-current={
                        selectedIndex === index ? "true" : undefined
                      }
                      onClick={() => setSelectedIndex(index)}
                    >
                      Makrozyklus {index + 1}
                    </button>
                    <label className="grid gap-1 text-sm font-bold">
                      Beginn
                      <Input
                        type="date"
                        value={macro.startDate}
                        onChange={(event) =>
                          setMacros((current) =>
                            current.map((item, i) =>
                              i === index
                                ? { ...item, startDate: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-bold">
                      Ende
                      <Input
                        type="date"
                        value={macro.endDate}
                        onChange={(event) =>
                          setMacros((current) =>
                            current.map((item, i) =>
                              i === index
                                ? { ...item, endDate: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Makrozyklus ${index + 1} entfernen`}
                      onClick={() =>
                        setMacros((current) =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-destructive">
                Es muss mindestens ein Makrozyklus geplant werden.
              </p>
            )}
          </section>
        )}
        {error && (
          <p
            className="rounded-md border-2 border-destructive/40 bg-destructive/5 p-3 text-sm font-semibold text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
        {confirmRemoval && (
          <p
            className="rounded-md border-2 border-coral/50 bg-coral/5 p-3 text-sm font-semibold"
            role="alert"
          >
            Beim Speichern werden{" "}
            {
              existingMacros.filter(
                (existing) => !macros.some((macro) => macro.id === existing.id),
              ).length
            }{" "}
            bestehende Makrozyklen entfernt. Noch nicht gespeicherte Änderungen
            an diesen Zyklen gehen verloren.
          </p>
        )}
        <DialogFooter className="gap-2 sm:justify-between">
          {step === "highlights" ? (
            <>
              <Button type="button" variant="outline" onClick={onClose}>
                Abbrechen
              </Button>
              <div className="flex flex-wrap gap-2">
                {existingMacros.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setError(null);
                      setConfirmRemoval(false);
                      setStep("macros");
                    }}
                  >
                    Aktuelle Makros bearbeiten
                  </Button>
                )}
                <Button
                  type="button"
                  disabled={highlights.length === 0}
                  onClick={propose}
                >
                  <Sparkles aria-hidden="true" /> Makrozyklen vorschlagen
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setError(null);
                  setConfirmRemoval(false);
                  setStep("highlights");
                }}
              >
                <ChevronLeft aria-hidden="true" /> Highlights
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Abbrechen
                </Button>
                <Button
                  type="button"
                  disabled={saving || macros.length === 0}
                  onClick={() => void save()}
                >
                  {saving
                    ? "Speichern …"
                    : confirmRemoval
                      ? "Entfernen und übernehmen"
                      : "Übernehmen"}
                </Button>
              </div>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

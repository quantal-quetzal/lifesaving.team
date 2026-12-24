import { useState } from "react";
import { useMutation } from "convex/react";
import { ArrowRight, ChevronLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ContentPanel, PageHeader, PageSection } from "@/components/layout/page-layout";
import { Input } from "@/components/ui/input";
import { MacroProposalTimeline } from "@/features/training/MacroProposalTimeline";
import type { PlanNode, SeasonHighlight } from "@/features/training/planningModel";
import {
  generateSeason,
  type FeedbackCode,
  type PlanningFeedback,
  type Season,
} from "@/features/training/seasonPeriodization";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const feedbackLabels: Record<FeedbackCode, string> = {
  OPTIMAL: "Regulär strukturierbarer Makrozyklus",
  SHORT_MACROCYCLE: "Kurzer Makrozyklus",
  LONG_MACROCYCLE: "Langer Makrozyklus",
  ADDITIONAL_HIGHLIGHT_RECOMMENDED: "Zusätzliches Highlight empfohlen",
  INSUFFICIENT_DURATION: "Für den Makrozyklus bleiben weniger als vier Wochen",
  INTRODUCTION_SKIPPED: "Einleitungsphase entfällt",
  TRANSITION_SHORTENED: "Übergangsphase wurde verkürzt",
  TRANSITION_SKIPPED: "Übergangsphase entfällt",
  PREPARATION_SHORTENED: "Vorbereitungsphase wurde verkürzt",
  MULTIPLE_BASE_PHASES: "Grundlagenphase in mehrere Zyklen aufgeteilt",
  NO_HIGHLIGHTS: "Mindestens ein Hauptwettkampf ist erforderlich",
  INVALID_HIGHLIGHT: "Start oder Highlight-Datum ist ungültig",
  MULTIPLE_HIGHLIGHTS_SAME_WEEK: "Pro Kalenderwoche kann ein Hauptwettkampf geplant werden",
  SEASON_START_NORMALIZED: "Saisonbeginn wurde auf Montag gesetzt",
};

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));

const mesoLabels = {
  INTRODUCTION: "EZ",
  BASE: "GZ",
  PREPARATION: "VZ",
  COMPETITION: "WZ",
  TRANSITION: "ÜZ",
} as const;

export function MacroPlanningWizard({
  groupId,
  season,
  existingNodes,
  step,
  onStepChange,
  onClose,
}: {
  groupId: string;
  season: PlanNode;
  existingNodes: PlanNode[];
  step: "setup" | "review";
  onStepChange: (step: "setup" | "review") => void;
  onClose: () => void;
}) {
  const initialReview = step === "review"
    ? generateSeason({
        start: season.startDate,
        highlights: (season.highlights ?? []).map(({ date }) => date),
      })
    : null;
  const [startDate, setStartDate] = useState(season.startDate);
  const [highlights, setHighlights] = useState<SeasonHighlight[]>(season.highlights ?? []);
  const [preview, setPreview] = useState<Season | null>(initialReview?.data ?? null);
  const [feedback, setFeedback] = useState<PlanningFeedback[]>(initialReview?.feedback ?? []);
  const [error, setError] = useState<string | null>(
    initialReview && !initialReview.data
      ? initialReview.feedback.map((item) => feedbackLabels[item.code]).join(" · ")
      : null,
  );
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const savePeriodization = useMutation(api.training.saveSeasonPeriodization);

  function invalidatePreview() {
    setPreview(null);
    setFeedback([]);
    setError(null);
    setReplaceConfirmed(false);
  }

  function updateHighlight(index: number, patch: Partial<SeasonHighlight>) {
    setHighlights((current) => current.map((item, i) => i === index ? { ...item, ...patch } : item));
    invalidatePreview();
  }

  function buildPreview() {
    if (highlights.some((item) => !item.title.trim() || !item.date)) {
      setError("Jeder Hauptwettkampf braucht einen Namen und ein Datum.");
      return;
    }
    const duplicateDate = new Set(highlights.map((item) => item.date)).size !== highlights.length;
    if (duplicateDate) {
      setError("Pro Datum kann nur ein Hauptwettkampf geplant werden.");
      return;
    }
    const result = generateSeason({
      start: startDate,
      highlights: highlights.map(({ date }) => date),
    });
    setFeedback(result.feedback);
    if (!result.data) {
      setError(result.feedback.map((item) => feedbackLabels[item.code]).join(" · "));
      return;
    }
    setError(null);
    setPreview(result.data);
    setReplaceConfirmed(false);
    onStepChange("review");
  }

  async function save() {
    if (!preview) {
      buildPreview();
      return;
    }
    if (existingNodes.length && !replaceConfirmed) {
      setReplaceConfirmed(true);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const result = await savePeriodization({
        groupId: groupId as Id<"trainingGroups">,
        seasonId: season.id,
        expectedUpdatedAt: season.updatedAt,
        expectedNodes: existingNodes.map(({ id, updatedAt }) => ({ id, updatedAt })),
        startDate,
        highlights: highlights.map(({ title, date }) => ({ title: title.trim(), date })),
        replaceExisting: existingNodes.length > 0,
      });
      toast.success(`${result.macroCount} Makros · ${result.mesoCount} Mesozyklen · ${result.microCount} Planwochen angelegt`);
      onClose();
    } catch (saveError) {
      const code = saveError instanceof Error ? saveError.message : "";
      setError(code.includes("PLAN_CHANGED_SINCE_OPEN")
        ? "Die Planung wurde zwischenzeitlich geändert. Öffne den Wizard erneut."
        : code.includes("INVALID_PERIODIZATION")
          ? "Die Eingaben ergeben keine gültige Saisonplanung."
          : "Die Saisonplanung konnte nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Saison periodisieren"
        description="Hauptwettkämpfe strukturieren die Makrozyklen, Trainingsphasen und Planwochen."
        backLabel="Zur Trainingsgruppe"
        onBack={onClose}
      />
      <ContentPanel className="space-y-4 p-3 sm:p-5">
        <nav aria-label="Planungsschritte" className="border-b border-ink/15 pb-2">
          <ol className="flex items-center gap-2 text-sm">
            <li aria-current={step === "setup" ? "step" : undefined} className={`flex items-center gap-2 rounded border px-2 py-1 ${step === "setup" ? "border-ink bg-lime font-extrabold" : "border-ink/15 text-ink-soft"}`}>
              <span className="grid size-5 place-items-center rounded-full border border-current text-xs">1</span>
              Eckdaten
            </li>
            <li aria-hidden="true" className="h-px min-w-4 flex-1 bg-ink/20" />
            <li aria-current={step === "review" ? "step" : undefined} className={`flex items-center gap-2 rounded border px-2 py-1 ${step === "review" ? "border-ink bg-lime font-extrabold" : "border-ink/15 text-ink-soft"}`}>
              <span className="grid size-5 place-items-center rounded-full border border-current text-xs">2</span>
              Vorschau
            </li>
          </ol>
        </nav>

        {step === "setup" ? (
          <PageSection id="periodization-input" title="Saison und Hauptwettkämpfe" className="space-y-2">
            <div className="grid max-w-xl gap-2 sm:grid-cols-[minmax(180px,0.8fr)_minmax(240px,1.2fr)] sm:items-end">
              <label className="grid gap-1 text-sm font-bold">
                Saisonbeginn
                <Input type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); invalidatePreview(); }} />
              </label>
              <p className="pb-2 text-xs text-ink-soft">Der Beginn wird auf Montag normalisiert. Das Saisonende ergibt sich aus dem letzten Hauptwettkampf und der Erholung danach.</p>
            </div>
            <ol className="max-w-3xl space-y-1.5">
              {highlights.map((highlight, index) => (
                <li key={index} className="grid min-w-0 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_2rem] items-end gap-1.5 rounded border border-ink/15 bg-paper/50 p-1.5">
                  <label className="grid min-w-0 gap-0.5 text-[11px] font-bold leading-tight">
                    Hauptwettkampf
                    <Input className="h-8 min-w-0 px-2 text-sm" value={highlight.title} placeholder="Name" onChange={(event) => updateHighlight(index, { title: event.target.value })} />
                  </label>
                  <label className="grid min-w-0 gap-0.5 text-[11px] font-bold leading-tight">
                    Datum
                    <Input className="h-8 min-w-0 px-1.5 text-sm" type="date" value={highlight.date} onChange={(event) => updateHighlight(index, { date: event.target.value })} />
                  </label>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label={`${highlight.title || `Hauptwettkampf ${index + 1}`} entfernen`} onClick={() => { setHighlights((current) => current.filter((_, i) => i !== index)); invalidatePreview(); }}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ol>
            <Button type="button" variant="outline" size="sm" onClick={() => { setHighlights((current) => [...current, { title: "", date: "" }]); invalidatePreview(); }}>
              <Plus aria-hidden="true" /> Hauptwettkampf
            </Button>
          </PageSection>
        ) : (
          <div className="space-y-4">
            {preview && (
              <PageSection
                id="periodization-preview"
                title={`${dateLabel(preview.start)} – ${dateLabel(preview.end)}`}
                actions={<span className="text-xs font-semibold text-ink-soft">{preview.macrocycles.length} Makros</span>}
                className="space-y-3"
              >
                <MacroProposalTimeline
                  seasonStart={preview.start}
                  seasonEnd={preview.end}
                  highlights={highlights}
                  macros={preview.macrocycles.map((macro) => ({ startDate: macro.start, endDate: macro.end }))}
                  selectedIndex={0}
                  onSelect={() => {}}
                />
                <ol className="space-y-2">
                  {preview.macrocycles.map((macro, index) => (
                    <li key={`${macro.start}-${macro.highlight}`} className="rounded border border-ink/15 bg-white p-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <strong>Makro {index + 1} · {dateLabel(macro.start)} – {dateLabel(macro.end)}</strong>
                        <span className="text-xs text-ink-soft">Highlight {dateLabel(macro.highlight)} · ÜZ {macro.transitionWeeks} Wo</span>
                      </div>
                      <ol className="mt-1 flex flex-wrap gap-1">
                        {macro.mesocycles.map((meso) => (
                          <li key={`${meso.type}-${meso.occurrence}`} className="rounded bg-paper px-1.5 py-0.5 text-xs font-semibold">
                            {mesoLabels[meso.type]}{meso.type === "BASE" ? meso.occurrence : ""} · {meso.microcycles.length} Wo
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>
              </PageSection>
            )}
            {feedback.length > 0 && (
              <ul aria-label="Planungsfeedback" className="space-y-1">
                {feedback.map((item, index) => (
                  <li key={`${item.code}-${item.range?.start ?? index}`} className={`rounded border px-2 py-1 text-sm ${item.severity === "warning" || item.severity === "error" ? "border-coral/50 bg-coral/5" : "border-ink/15 bg-paper/50"}`}>
                    {feedbackLabels[item.code]}
                    {item.parameters?.durationWeeks ? ` · ${item.parameters.durationWeeks} Wochen` : ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && <p className="rounded border border-destructive/40 bg-destructive/5 p-2 text-sm font-semibold text-destructive" role="alert">{error}</p>}
        {replaceConfirmed && (
          <p className="rounded border border-coral/50 bg-coral/5 p-2 text-sm" role="alert">
            Beim Übernehmen werden {existingNodes.length} bestehende Makro-, Meso- und Mikrozyklen ersetzt.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3">
          {step === "setup" ? (
            <>
              <Button type="button" variant="outline" onClick={onClose}>Abbrechen</Button>
              <Button type="button" disabled={!highlights.length} onClick={buildPreview}>Vorschau <ArrowRight aria-hidden="true" /></Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={() => { setError(null); setReplaceConfirmed(false); onStepChange("setup"); }}>
                <ChevronLeft aria-hidden="true" /> Eingaben anpassen
              </Button>
              <Button type="button" disabled={saving || !preview} onClick={() => void save()}>
                {saving ? "Speichern …" : replaceConfirmed ? "Planung ersetzen" : "Saison übernehmen"}
              </Button>
            </>
          )}
        </div>
      </ContentPanel>
    </div>
  );
}

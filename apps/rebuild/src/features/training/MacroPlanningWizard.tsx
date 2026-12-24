import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useMutation } from "convex/react";
import { ArrowRight, ChevronLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  ContentPanel,
  PageHeader,
  PageSection,
} from "@/components/layout/page-layout";
import { Input } from "@/components/ui/input";
import { CycleTimeline } from "@/features/training/CycleTimeline";
import type {
  PlanNode,
  SeasonHighlight,
} from "@/features/training/planningModel";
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
  MULTIPLE_HIGHLIGHTS_SAME_WEEK:
    "Pro Kalenderwoche kann ein Hauptwettkampf geplant werden",
  SEASON_START_NORMALIZED: "Saisonbeginn wurde auf Montag gesetzt",
};

import { dateLabel } from "./planningDates";
import { phaseLabel } from "./planningModel";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const options = {
  trainingStage: {
    label: "Trainingsetappe",
    values: {
      GLT: "Grundlagentraining",
      ABT: "Aufbautraining",
      AST: "Anschlusstraining",
      HLT: "Hochleistungstraining",
    },
  },
  distanceProfile: {
    label: "Distanzprofil",
    values: {
      SPRINT: "Sprint",
      MIDDLE: "Mittelstrecke",
      LONG: "Langstrecke",
      ALLROUND: "Allround",
    },
  },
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
  const [profile, setProfile] = useState(() => ({
    trainingStage: season.trainingStage,
    distanceProfile: season.distanceProfile,
  }));
  const [revision] = useState(() => ({
    expectedUpdatedAt: season.updatedAt,
    expectedNodes: existingNodes.map(({ id, updatedAt }) => ({
      id,
      updatedAt,
    })),
  }));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [initialReview] = useState(() =>
    step === "review"
      ? generateSeason({
          ...profile,
          start: season.startDate,
          highlights: (season.highlights ?? []).map(({ date }) => date),
        })
      : null,
  );
  const [startDate, setStartDate] = useState(season.startDate);
  const [highlights, setHighlights] = useState<SeasonHighlight[]>(
    season.highlights?.length ? season.highlights : [{ title: "", date: "" }],
  );
  const [preview, setPreview] = useState<Season | null>(
    initialReview?.data ?? null,
  );
  const [feedback, setFeedback] = useState<PlanningFeedback[]>(
    initialReview?.feedback ?? [],
  );
  const [error, setError] = useState<string | null>(
    initialReview && !initialReview.data
      ? initialReview.feedback
          .filter((item) => item.severity === "error")
          .map((item) => feedbackLabels[item.code])
          .join(" · ")
      : null,
  );
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const clearPeriodization = useMutation(api.training.clearSeasonPeriodization);
  const clearing =
    highlights.length === 0 && Boolean(season.highlights?.length);
  const notices = feedback.filter(
    (item) =>
      item.severity === "warning" ||
      item.code === "SEASON_START_NORMALIZED" ||
      item.code === "TRANSITION_SKIPPED",
  );
  const savePeriodization = useMutation(api.training.saveSeasonPeriodization);

  function invalidatePreview() {
    setSelectedIndex(0);
    setPreview(null);
    setFeedback([]);
    setError(null);
    setReplaceConfirmed(false);
  }

  function updateHighlight(index: number, patch: Partial<SeasonHighlight>) {
    setHighlights((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
    invalidatePreview();
  }

  function buildPreview() {
    const result = generateSeason({
      ...profile,
      start: startDate,
      highlights: highlights.map(({ date }) => date),
    });
    setFeedback(result.feedback);
    if (!result.data) {
      setError(
        result.feedback
          .filter((item) => item.severity === "error")
          .map((item) => feedbackLabels[item.code])
          .join(" · "),
      );
      return;
    }
    setError(null);
    setPreview(result.data);
    setReplaceConfirmed(false);
    onStepChange("review");
  }

  async function save(confirmed = false) {
    if (!preview && !clearing) {
      buildPreview();
      return;
    }
    if ((clearing || revision.expectedNodes.length) && !confirmed) {
      setReplaceConfirmed(true);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (clearing) {
        await clearPeriodization({
          groupId: season.groupId,
          seasonId: season.id,
          ...revision,
        });
        toast.success("Periodisierung entfernt");
        onClose();
        return;
      }
      await savePeriodization({
        groupId: groupId as Id<"trainingGroups">,
        seasonId: season.id,
        ...revision,
        ...profile,
        startDate,
        highlights: highlights.map(({ title, date }) => ({
          title: title.trim(),
          date,
        })),
        replaceExisting: confirmed,
      });
      toast.success("Saison gespeichert");
      onClose();
    } catch (saveError) {
      const code = saveError instanceof Error ? saveError.message : "";
      setError(
        code.includes("PLAN_CHANGED_SINCE_OPEN")
          ? "Die Planung wurde zwischenzeitlich geändert. Bitte erneut öffnen."
          : code.includes("INVALID_PERIODIZATION")
            ? "Die Eingaben ergeben keine gültige Saisonplanung."
            : "Die Saisonplanung konnte nicht gespeichert werden.",
      );
    } finally {
      setSaving(false);
    }
  }

  const activeStep = preview ? step : "setup";
  return (
    <div className="space-y-5">
      <PageHeader
        title="Saison periodisieren"
        backLabel="Trainingsgruppe"
        onBack={onClose}
      />
      <ContentPanel className="space-y-4 p-3 sm:p-5">
        <nav
          aria-label="Planungsschritte"
          className="border-b border-ink/15 pb-2"
        >
          <ol className="flex items-center gap-2 text-sm">
            <li
              aria-current={activeStep === "setup" ? "step" : undefined}
              className={`flex items-center gap-2 rounded border px-2 py-1 ${activeStep === "setup" ? "border-ink bg-lime font-extrabold" : "border-ink/15 text-ink-soft"}`}
            >
              <span className="grid size-5 place-items-center rounded-full border border-current text-xs">
                1
              </span>
              Eckdaten
            </li>
            <li aria-hidden="true" className="h-px min-w-4 flex-1 bg-ink/20" />
            <li
              aria-current={activeStep === "review" ? "step" : undefined}
              className={`flex items-center gap-2 rounded border px-2 py-1 ${activeStep === "review" ? "border-ink bg-lime font-extrabold" : "border-ink/15 text-ink-soft"}`}
            >
              <span className="grid size-5 place-items-center rounded-full border border-current text-xs">
                2
              </span>
              Vorschau
            </li>
          </ol>
        </nav>

        {activeStep === "setup" ? (
          <PageSection
            id="periodization-input"
            title="Saison und Hauptwettkämpfe"
            className="space-y-2"
          >
            <div className="grid max-w-xl gap-2 sm:grid-cols-[minmax(180px,0.8fr)_minmax(240px,1.2fr)] sm:items-end">
              <label className="grid gap-1 text-sm font-bold">
                Saisonbeginn
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => {
                    setStartDate(event.target.value);
                    invalidatePreview();
                  }}
                />
              </label>
              <p className="pb-2 text-xs text-ink-soft">
                Start am Montag der gewählten Woche. Das Ende wird berechnet.
              </p>
            </div>
            <details
              className="max-w-xl text-sm"
              open={
                profile.trainingStage !== undefined ||
                profile.distanceProfile !== undefined
              }
            >
              <summary className="cursor-pointer font-bold">
                Saisonprofil (optional)
              </summary>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {(["trainingStage", "distanceProfile"] as const).map(
                  (field) => (
                    <div key={field} className="grid gap-1">
                      {options[field].label}
                      <Select
                        value={profile[field] ?? "none"}
                        onValueChange={(value) => {
                          setProfile((previous) => ({
                            ...previous,
                            [field]: value === "none" ? undefined : value,
                          }));
                          invalidatePreview();
                        }}
                      >
                        <SelectTrigger
                          aria-label={options[field].label}
                          className="w-full"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Keine Angabe</SelectItem>
                          {Object.entries(options[field].values).map(
                            ([key, label]) => (
                              <SelectItem key={key} value={key}>
                                {label}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  ),
                )}
              </div>
            </details>
            <ol className="max-w-3xl space-y-1.5">
              {highlights.map((highlight, index) => (
                <li
                  key={index}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_2rem] sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_2rem] items-end gap-1.5 rounded border border-ink/15 bg-paper/50 p-1.5"
                >
                  <label className="col-span-2 sm:col-span-1 grid min-w-0 gap-0.5 text-[11px] font-bold leading-tight">
                    Name (optional)
                    <Input
                      maxLength={255}
                      className="h-8 min-w-0 px-2 text-sm"
                      value={highlight.title}
                      onChange={(event) =>
                        updateHighlight(index, { title: event.target.value })
                      }
                    />
                  </label>
                  <label className="grid min-w-0 gap-0.5 text-[11px] font-bold leading-tight">
                    Datum
                    <Input
                      className="h-8 min-w-0 px-1.5 text-sm"
                      type="date"
                      value={highlight.date}
                      onChange={(event) =>
                        updateHighlight(index, { date: event.target.value })
                      }
                    />
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={`${highlight.title || `Hauptwettkampf ${index + 1}`} entfernen`}
                    onClick={() => {
                      setHighlights((current) =>
                        current.filter((_, i) => i !== index),
                      );
                      invalidatePreview();
                    }}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ol>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setHighlights((current) => [
                  ...current,
                  { title: "", date: "" },
                ]);
                invalidatePreview();
              }}
            >
              <Plus aria-hidden="true" /> Hauptwettkampf
            </Button>
          </PageSection>
        ) : (
          <div className="space-y-4">
            {preview && (
              <PageSection
                id="periodization-preview"
                title={`${dateLabel(preview.start)} – ${dateLabel(preview.end)}`}
                actions={
                  <span className="text-xs font-semibold text-ink-soft">
                    {preview.macrocycles.length} Makros
                  </span>
                }
                className="space-y-3"
              >
                <CycleTimeline
                  startDate={preview.start}
                  endDate={preview.end}
                  highlights={highlights}
                  cycles={preview.macrocycles.map((macro, i) => ({
                    label: `Makro ${i + 1}`,
                    startDate: macro.start,
                    endDate: macro.end,
                  }))}
                  selectedIndex={selectedIndex}
                  onSelect={setSelectedIndex}
                />
                <ol className="space-y-2">
                  {preview.macrocycles.map((macro, index) => (
                    <li
                      key={`${macro.start}-${macro.highlight}`}
                      className={`rounded border p-2 ${selectedIndex === index ? "border-ink bg-lime/10" : "border-ink/15 bg-white"}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <strong>
                          Makro {index + 1} · {dateLabel(macro.start)} –{" "}
                          {dateLabel(macro.end)}
                        </strong>
                        <span className="text-xs text-ink-soft">
                          {highlights.find((h) => h.date === macro.highlight)
                            ?.title || "Hauptwettkampf"}{" "}
                          · {dateLabel(macro.highlight)}
                        </span>
                      </div>
                      <ol className="mt-1 flex flex-wrap gap-1">
                        {macro.mesocycles.map((meso) => (
                          <li
                            key={`${meso.type}-${meso.occurrence}`}
                            className="rounded bg-paper px-1.5 py-0.5 text-xs font-semibold"
                          >
                            {phaseLabel(meso.type, meso.occurrence)} ·{" "}
                            {meso.microcycles.length} Wo
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>
              </PageSection>
            )}
            {preview && notices.length > 0 && (
              <ul aria-label="Planungsfeedback" className="space-y-1">
                {notices.map((item, index) => (
                  <li
                    key={`${item.code}-${item.range?.start ?? index}`}
                    className={`rounded border px-2 py-1 text-sm ${item.severity === "warning" || item.severity === "error" ? "border-coral/50 bg-coral/5" : "border-ink/15 bg-paper/50"}`}
                  >
                    {item.scope === "MACROCYCLE" && item.range && (
                      <strong>
                        Makro{" "}
                        {preview.macrocycles.findIndex(
                          (m) => m.start === item.range?.start,
                        ) + 1}{" "}
                        ·{" "}
                      </strong>
                    )}
                    {feedbackLabels[item.code]}
                    {item.suggestedRange &&
                      ` · ${dateLabel(item.suggestedRange.start)} – ${dateLabel(item.suggestedRange.end)}`}
                    {item.parameters?.durationWeeks
                      ? ` · ${item.parameters.durationWeeks} Wochen`
                      : ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && (
          <p
            className="rounded border border-destructive/40 bg-destructive/5 p-2 text-sm font-semibold text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
        <AlertDialog open={replaceConfirmed} onOpenChange={setReplaceConfirmed}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {clearing ? "Periodisierung entfernen?" : "Planung ersetzen?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {clearing
                  ? `Alle Hauptwettkämpfe und ${revision.expectedNodes.length} Zyklen einschließlich manueller Änderungen werden gelöscht. Saison und Zeitraum bleiben erhalten.`
                  : `Die neue Planung ersetzt ${revision.expectedNodes.length} Zyklen. Manuelle Änderungen können verloren gehen.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Abbrechen</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground"
                onClick={() => void save(true)}
              >
                {clearing ? "Periodisierung entfernen" : "Planung ersetzen"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3">
          {activeStep === "setup" ? (
            <>
              <Button type="button" variant="outline" onClick={onClose}>
                Abbrechen
              </Button>
              {clearing ? (
                <Button
                  variant="destructive"
                  disabled={saving}
                  onClick={() => void save()}
                >
                  Periodisierung entfernen
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={
                    !startDate ||
                    !highlights.length ||
                    highlights.some((h) => !h.date)
                  }
                  onClick={buildPreview}
                >
                  Vorschau <ArrowRight aria-hidden="true" />
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setError(null);
                  setReplaceConfirmed(false);
                  onStepChange("setup");
                }}
              >
                <ChevronLeft aria-hidden="true" /> Eingaben anpassen
              </Button>
              <Button
                type="button"
                disabled={saving || !preview}
                onClick={() => void save()}
              >
                {saving ? "Speichern …" : "Saison übernehmen"}
              </Button>
            </>
          )}
        </div>
      </ContentPanel>
    </div>
  );
}

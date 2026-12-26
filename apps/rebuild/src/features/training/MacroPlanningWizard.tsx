import { displayEvents } from "./holidayDisplay";
import { PickOne } from "./ResourceFields";
import { holidayStates, type HolidayState } from "./holidayStates";
import { Popover } from "radix-ui";
import { Info, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useMutation } from "convex/react";
import { EventList } from "./EventStrip";
import { EventEditor } from "./EventEditor";
import {
  chronological,
  seasonEvents,
  adjustEvents,
  eventFeedback,
  validEvent,
  type AdditionalEvent,
  type SeasonEvent,
} from "./seasonEvents";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ContentPanel, PageHeader } from "@/components/layout/page-layout";
import { Input } from "@/components/ui/input";
import { CycleTimeline } from "@/features/training/CycleTimeline";
import type { PlanNode } from "@/features/training/planningModel";
import {
  planSeason,
  type FeedbackCode,
} from "@/features/training/seasonPeriodization";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const feedbackLabels: Record<FeedbackCode, string> = {
  ...eventFeedback,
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

import { dateLabel, days } from "./planningDates";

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
      GLT: { label: "Grundlagentraining", hint: "Technik und Koordination" },
      ABT: { label: "Aufbautraining", hint: "Technik und Belastbarkeit" },
      AST: {
        label: "Anschlusstraining",
        hint: "Spezialisierung und höhere Intensität",
      },
      HLT: {
        label: "Hochleistungstraining",
        hint: "Individuelle Leistungsoptimierung",
      },
    },
  },
  distanceProfile: {
    label: "Distanzprofil",
    values: {
      SPRINT: { label: "Sprint", hint: "50–100 m · Schnelligkeit und Kraft" },
      MIDDLE: {
        label: "Mittelstrecke",
        hint: "200–400 m · Tempo und Ausdauer",
      },
      LONG: { label: "Langstrecke", hint: "ab 800 m · aerobe Ausdauer" },
      ALLROUND: {
        label: "Allround",
        hint: "verschiedene Strecken · Vielseitigkeit",
      },
    },
  },
} as const;

function SeasonProfileHelp() {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button
          type="button"
          className="absolute -top-1.5 right-0"
          variant="ghost"
          size="icon-sm"
          aria-label="Saisonprofil erklären"
        >
          <Info aria-hidden />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Saisonprofil erklärt"
          className="z-50 w-96 max-w-[calc(100vw-1.5rem)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto rounded-lg border-2 border-ink bg-white p-4 text-sm text-ink shadow-lg"
        >
          <div className="flex items-center justify-between">
            <strong>Was bewirkt das Saisonprofil?</strong>
            <Popover.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Schließen">
                <X aria-hidden />
              </Button>
            </Popover.Close>
          </div>
          <p className="mt-1">
            Beide Angaben sind optional. Sie werden für die Saison gespeichert.
            Termine, Phasen und Wochen bleiben unverändert.
          </p>
          {Object.values(options).map((group) => (
            <section
              key={group.label}
              className="mt-3 border-t border-ink/15 pt-2"
            >
              <h3 className="mb-1 font-bold">{group.label}</h3>
              <ul className="space-y-1 text-xs leading-5 text-ink-soft">
                {Object.values(group.values).map(({ label, hint }) => (
                  <li key={label}>
                    <span className="font-semibold text-ink">{label}</span> ·{" "}
                    {hint}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function MacroPlanningWizard({
  groupId,
  season,
  existingNodes,

  onClose,
}: {
  groupId: string;
  season: PlanNode;
  existingNodes: PlanNode[];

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
  const [startDate, setStartDate] = useState(season.startDate);
  const [events, setEvents] = useState<SeasonEvent[]>(() => {
    const entries = seasonEvents(season);
    return entries.length || season.holidayState || season.publicHolidayState
      ? entries
      : [{ kind: "A", date: "", title: "" }];
  });
  const [holidayState, setHolidayState] = useState(season.holidayState);
  const [publicHolidayState, setPublicHolidayState] = useState(
    season.publicHolidayState,
  );
  const holidayChanged =
    holidayState !== season.holidayState ||
    publicHolidayState !== season.publicHolidayState;
  const entries = events.filter(
    (e) =>
      !(
        e.kind === "A" &&
        !e.date &&
        !e.title &&
        !e.endDate &&
        (holidayChanged || events.some((other) => other.kind !== "A")) &&
        !season.highlights?.length
      ),
  );
  const ordered = chronological(entries);
  const highlights = ordered.filter((e) => e.kind === "A");
  const extras = ordered.filter((e): e is AdditionalEvent => e.kind !== "A");
  const ready =
    startDate && highlights.length && highlights.every((h) => h.date);
  const result = ready ? planSeason(startDate, ordered, profile) : null;
  const malformed = entries.some((e) => !validEvent(e) || e.week?.length === 0);
  const preview = result?.data;
  const display = displayEvents(
    ordered,
    holidayState,
    preview ?? { start: season.startDate, end: season.endDate },
    publicHolidayState,
  );
  const onlyEvents =
    Boolean(
      holidayChanged ||
        holidayState ||
        publicHolidayState ||
        extras.length ||
        season.events?.length,
    ) &&
    startDate === season.startDate &&
    profile.trainingStage === season.trainingStage &&
    profile.distanceProfile === season.distanceProfile &&
    JSON.stringify(highlights.map((h) => [h.date, h.title, h.endDate])) ===
      JSON.stringify(
        seasonEvents({ highlights: season.highlights }).map((h) => [
          h.date,
          h.title,
          h.endDate,
        ]),
      );
  const saveEvents = useMutation(api.training.saveSeasonEvents);
  const feedback =
    result?.feedback ??
    adjustEvents({ start: season.startDate, end: season.endDate }, extras)
      .feedback;
  const [error, setError] = useState<string | null>(null);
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
    setError(null);
    setReplaceConfirmed(false);
  }

  async function save(confirmed = false) {
    if (malformed || (!preview && !clearing && !onlyEvents)) {
      return;
    }
    if (
      !onlyEvents &&
      (clearing || revision.expectedNodes.length) &&
      !confirmed
    ) {
      setReplaceConfirmed(true);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (onlyEvents) {
        const calendarOnly =
          holidayChanged &&
          JSON.stringify(extras) === JSON.stringify(season.events ?? []);
        await saveEvents({
          groupId: season.groupId,
          seasonId: season.id,
          ...revision,
          events: calendarOnly ? undefined : extras,
          holidayState: holidayState ?? null,
          publicHolidayState: publicHolidayState ?? null,
        });
        toast.success(
          calendarOnly
            ? "Kalenderanzeige gespeichert"
            : "Ereignisse gespeichert",
        );
        onClose();
        return;
      }
      if (clearing) {
        await clearPeriodization({
          groupId: season.groupId,
          seasonId: season.id,
          events: extras,
          holidayState: holidayState ?? null,
          publicHolidayState: publicHolidayState ?? null,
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
        events: extras,
        holidayState: holidayState ?? null,
        publicHolidayState: publicHolidayState ?? null,
        highlights: highlights.map(({ title, date, endDate }) => ({
          ...(endDate ? { endDate } : {}),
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
        code.includes("FIXED_LIMIT")
          ? "Zyklen mit Vorschlagsgrenzen würden entfallen. Entferne zuerst die Grenzen der betroffenen Zeiträume."
          : code.includes("SEASON_OVERLAP")
            ? "Die berechnete Saison überschneidet sich mit einer anderen Saison der Gruppe."
            : code.includes("PLAN_CHANGED_SINCE_OPEN")
              ? "Die Planung wurde zwischenzeitlich geändert. Bitte erneut öffnen."
              : code.includes("MANUAL_CYCLE_CONFLICT")
                ? "Manuelle Zyklen schützen die bisherigen Grenzen. Zuerst die manuelle Planung prüfen."
                : code.includes("INVALID_EVENT")
                  ? "Zeiträume und abweichende Wochen prüfen."
                  : code.includes("INVALID_PERIODIZATION")
                    ? "Die Eingaben ergeben keine gültige Saisonplanung."
                    : "Die Saisonplanung konnte nicht gespeichert werden.",
      );
    } finally {
      setSaving(false);
    }
  }

  const invalid = feedback.find((f) => f.severity === "error");
  return (
    <div className="space-y-5">
      <PageHeader
        title={existingNodes.length ? "Saison bearbeiten" : "Saison planen"}
        backLabel="Gruppe"
        onBack={onClose}
      />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(330px,2fr)_minmax(0,3fr)]">
        <ContentPanel className="space-y-5 p-4 sm:p-5">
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
          <div className="space-y-1 text-sm">
            <PickOne
              label="Schulferien anzeigen"
              options={{ off: "Aus", ...holidayStates }}
              value={holidayState ?? "off"}
              change={(v) => {
                setHolidayState(v === "off" ? undefined : (v as HolidayState));
                invalidatePreview();
              }}
            />
            <PickOne
              label="Feiertage anzeigen"
              options={{ off: "Aus", ...holidayStates }}
              value={publicHolidayState ?? "off"}
              change={(v) => {
                setPublicHolidayState(
                  v === "off" ? undefined : (v as HolidayState),
                );
                invalidatePreview();
              }}
            />
            {publicHolidayState && (
              <p className="text-xs text-ink-soft">
                Landesweite Feiertage · nur Anzeige.
              </p>
            )}
            {holidayState && (
              <p className="text-xs text-ink-soft">
                Nur Anzeige · keine Trainingsänderung.{" "}
                <a
                  className="underline"
                  href="https://www.openholidaysapi.org/"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenHolidays
                </a>{" "}
                (ODbL) · ab Herbst 2030 lückenhaft.
              </p>
            )}
          </div>
          <EventEditor
            groupId={season.groupId}
            events={events}
            change={(rows) => {
              setEvents(rows);
              invalidatePreview();
            }}
          />
          <div className="relative">
            <details
              className="max-w-xl text-sm"
              open={
                profile.trainingStage !== undefined ||
                profile.distanceProfile !== undefined
              }
            >
              <summary className="mr-10 cursor-pointer font-bold">
                Saisonprofil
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
                            ([key, { label }]) => (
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
            <SeasonProfileHelp />
          </div>
        </ContentPanel>
        <section
          className="min-w-0 space-y-3"
          aria-label="Vorschau"
          aria-live="polite"
        >
          {malformed && events.some((e) => e.date && !validEvent(e)) && (
            <p role="alert" className="text-destructive">
              Datum oder Zeitraum prüfen
            </p>
          )}
          {preview ? (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <h2 className="font-extrabold">Vorschau</h2>
                <span className="text-sm">
                  {dateLabel(preview.start)} – {dateLabel(preview.end)}
                </span>
              </div>
              <ContentPanel padded={false} className="divide-y divide-ink/15">
                <EventList compact events={display} />
                {preview.macrocycles.map((macro, i) => (
                  <CycleTimeline
                    key={macro.highlight}
                    number={i + 1}
                    range={macro}
                    events={display}
                    longest={Math.max(...preview.macrocycles.map(days))}
                    title={
                      highlights.find((h) => h.date === macro.highlight)?.title
                    }
                    highlight={macro.highlight}
                    phases={macro.mesocycles}
                  />
                ))}
              </ContentPanel>
              {notices.length > 0 && (
                <ul
                  aria-label="Planungsfeedback"
                  className="space-y-1 text-sm text-ink-soft"
                >
                  {notices.map((item, index) => (
                    <li key={index} className="border-l-2 border-coral pl-2">
                      {item.scope === "MACROCYCLE" &&
                        preview.macrocycles.length > 1 &&
                        "Makro " +
                          (preview.macrocycles.findIndex(
                            (m) => m.start === item.range?.start,
                          ) +
                            1) +
                          " · "}
                      {feedbackLabels[item.code]}
                      {item.parameters?.cause && " · " + item.parameters.cause}
                      {item.range &&
                        item.code in eventFeedback &&
                        " · " + dateLabel(item.range.start)}
                      {item.suggestedRange &&
                        " · " +
                          dateLabel(item.suggestedRange.start) +
                          " – " +
                          dateLabel(item.suggestedRange.end)}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : onlyEvents ? (
            <>
              <EventList events={display} />
              {notices.map((n, i) => (
                <p key={i}>{feedbackLabels[n.code]}</p>
              ))}
            </>
          ) : invalid ? (
            <p role="alert" className="font-bold text-destructive">
              {feedbackLabels[invalid.code]}
            </p>
          ) : (
            <p className="text-sm text-ink-soft">
              {clearing
                ? "Die Saison bleibt ohne Zyklen erhalten."
                : "Für die Vorschau Saisonbeginn und Wettkampfdaten eintragen."}
            </p>
          )}
        </section>
      </div>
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
              {clearing
                ? "Periodisierung entfernen?"
                : "Saisonzyklen neu berechnen?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {clearing
                ? "Alle Hauptwettkämpfe und die gesamte Zyklusstruktur einschließlich manueller Änderungen werden gelöscht. Die Saison und ihr Zeitraum bleiben erhalten."
                : "Die App berechnet Makrozyklen, Trainingsphasen und die Zuordnung der Kalenderwochen neu. Nicht mehr passende Zyklen entfallen. Bei einem Konflikt mit manuell bearbeiteten Zyklen wird das Speichern gestoppt."}
              <strong className="mt-3 block text-foreground">
                Deine Normalwoche, geplanten und abgeschlossenen Einheiten sowie
                Trainingspläne bleiben unverändert.
              </strong>
              <span className="mt-2 block">
                Änderungen an Ereignissen wirken sich auf künftige Übernahmen
                der Normalwoche aus.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              className={
                clearing
                  ? "bg-destructive text-destructive-foreground"
                  : undefined
              }
              onClick={() => void save(true)}
            >
              {clearing ? "Periodisierung entfernen" : "Zyklen neu berechnen"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <div className="flex flex-wrap justify-end gap-2 border-t border-ink/20 pt-4">
        <Button variant="outline" disabled={saving} onClick={onClose}>
          Abbrechen
        </Button>
        <Button
          disabled={
            saving || malformed || (!preview && !clearing && !onlyEvents)
          }
          variant={clearing ? "destructive" : "default"}
          onClick={() => void save()}
        >
          {saving
            ? "Speichern …"
            : clearing
              ? "Periodisierung entfernen"
              : "Saison speichern"}
        </Button>
      </div>
    </div>
  );
}

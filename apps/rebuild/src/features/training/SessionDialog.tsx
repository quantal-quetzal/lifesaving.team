import { preferredGoals } from "./load/rules";
import { FocusPicker } from "./FocusPicker";
import { loadEnabled } from "./load/LoadCurve";
import type { Trainer } from "../organizations/trainers";
import { PickOne, Lanes } from "./ResourceFields";
import type { Venue } from "./trainingContext";
import { TrainerSelect } from "../organizations/TrainerSelect";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  scheduleFields,
  weekdays,
  scheduleError,
  validTiming,
  type Timing,
  type Slot,
  overlaps,
} from "./weekModel";

type Draft = Timing & { day: string; goalMeters?: number | null };
export function SessionDialog({
  trainers,
  initial,
  venues,
  template,
  editing,
  templateSlots,
  close,
  save,
}: {
  trainers: Trainer[];
  initial: Draft;
  venues: Venue[];
  template: boolean;
  editing: boolean;
  templateSlots?: Slot[];
  close: () => void;
  save: (value: Draft, days: number[]) => Promise<void>;
}) {
  const [days, selectDays] = useState<number[]>([]);
  const [draft, set] = useState(initial);
  const keepLegacy =
    draft.focuses === undefined &&
    !!initial.objective &&
    initial.objective === draft.objective;

  const multiple = !!templateSlots && !editing;
  const chosen = multiple ? days : template ? [Number(draft.day)] : [];
  const conflict = templateSlots?.find(
    (s) => chosen.includes(s.weekday) && overlaps(draft, s),
  );
  const venue = venues.find((v) => v._id === draft.venueId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const title =
    (template ? "Zeitfenster" : "Training") +
    (editing ? " bearbeiten" : " anlegen");
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <DialogContent className="max-h-[92dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {template ? "Normalwoche" : "Einzeltermin"}
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4 text-sm font-bold"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy || conflict || (multiple && !days.length)) return;
            setBusy(true);
            try {
              await save(
                {
                  ...scheduleFields(draft),
                  focuses: keepLegacy ? undefined : (draft.focuses ?? []),
                  day: draft.day,
                  goalMeters:
                    !template && loadEnabled && draft.activity === "Wasser"
                      ? (draft.goalMeters ?? null)
                      : undefined,
                  objective: draft.objective?.trim() || undefined,
                  location: draft.venueId ? "" : draft.location.trim(),
                },
                chosen,
              );
              close();
            } catch (err) {
              setError(scheduleError(err));
              setBusy(false);
            }
          }}
        >
          <fieldset className="grid gap-3 min-w-0">
            <legend className="sr-only">Termin</legend>
            {multiple ? (
              <fieldset className="min-w-0">
                <legend className="mb-1">An welchen Tagen?</legend>
                <div className="grid grid-cols-7 gap-1">
                  {weekdays.map((name, index) => {
                    const day = index + 1;
                    const active = days.includes(day);
                    return (
                      <Button
                        key={name}
                        type="button"
                        className="min-w-0 px-0 h-10"
                        variant={active ? "default" : "outline"}
                        aria-label={name}
                        aria-pressed={active}
                        onClick={() => {
                          setError("");
                          selectDays(
                            active
                              ? days.filter((d) => d !== day)
                              : [...days, day].sort((a, b) => a - b),
                          );
                        }}
                      >
                        {name.slice(0, 2)}
                      </Button>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs font-normal text-ink-soft">
                  Gleiche Uhrzeit? Mehrere Tage zusammen auswählen.
                </p>
              </fieldset>
            ) : template ? (
              <PickOne
                label="Wochentag"
                value={draft.day}
                options={Object.fromEntries(
                  weekdays.map((day, i) => [i + 1, day]),
                )}
                change={(day) => set({ ...draft, day })}
              />
            ) : (
              <label>
                Datum
                <Input
                  required
                  type="date"
                  min="1899-01-01"
                  max="2202-12-31"
                  value={draft.day}
                  onChange={(e) => set({ ...draft, day: e.target.value })}
                />
              </label>
            )}
            <div className="grid grid-cols-2 gap-3">
              <label>
                Beginn
                <Input
                  required
                  type="time"
                  value={draft.time}
                  onChange={(e) => set({ ...draft, time: e.target.value })}
                />
              </label>
              <label>
                Dauer (Min.)
                <Input
                  required
                  type="number"
                  min={1}
                  max={1440}
                  value={draft.minutes || ""}
                  onChange={(e) =>
                    set({ ...draft, minutes: Number(e.target.value) })
                  }
                />
              </label>
            </div>
          </fieldset>
          <fieldset className="grid min-w-0 gap-3 border-t border-ink/15 pt-4">
            <legend className="sr-only">Einheit</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <PickOne
                label="Trainingsart"
                value={draft.activity}
                options={{
                  Wasser: "Wasser",
                  Kraft: "Kraft",
                  Athletik: "Athletik",
                  Sonstiges: "Sonstiges",
                }}
                change={(activity) =>
                  set({ ...draft, activity: activity as Timing["activity"] })
                }
              />
              <TrainerSelect
                people={trainers}
                value={draft.trainerId}
                change={(trainerId) => set({ ...draft, trainerId })}
              />
            </div>
            {loadEnabled && (
              <FocusPicker
                legacy={
                  keepLegacy &&
                  Object.values(preferredGoals).some((rule) =>
                    rule.test(initial.objective ?? ""),
                  )
                }
                value={draft.focuses}
                change={(focuses) => set({ ...draft, focuses })}
              />
            )}
            <label>
              Notiz zur Einheit
              <Input
                placeholder="Optional"
                maxLength={120}
                value={draft.objective ?? ""}
                onChange={(e) => set({ ...draft, objective: e.target.value })}
              />
            </label>
          </fieldset>
          <fieldset className="grid min-w-0 gap-3 border-t border-ink/15 pt-4">
            <legend className="sr-only">Ort</legend>
            {venues.some((v) => !v.archived || v === venue) && (
              <PickOne
                label="Trainingsstätte"
                value={draft.venueId ?? "none"}
                options={{
                  none: "Anderer Ort",
                  ...Object.fromEntries(
                    venues
                      .filter((v) => !v.archived || v === venue)
                      .map((v) => [
                        v._id,
                        v.name + (v.archived ? " (Archiv)" : ""),
                      ]),
                  ),
                }}
                change={(id) =>
                  set({
                    ...draft,
                    venueId: id === "none" ? undefined : (id as Venue["_id"]),
                    poolMeters: undefined,
                    lanes: undefined,
                  })
                }
              />
            )}
            {!draft.venueId && (
              <label>
                Ort (optional)
                <Input
                  value={draft.location}
                  maxLength={120}
                  onChange={(e) => set({ ...draft, location: e.target.value })}
                />
              </label>
            )}
            {draft.activity === "Wasser" && (
              <div className="grid grid-cols-2 gap-3">
                <PickOne
                  label="Bahnlänge"
                  value={String(draft.poolMeters ?? "auto")}
                  options={{
                    auto: venue?.poolMeters
                      ? venue.poolMeters + " m vom Ort"
                      : "Offen",
                    "25": "25 m",
                    "50": "50 m",
                  }}
                  change={(v) =>
                    set({
                      ...draft,
                      poolMeters: v === "25" ? 25 : v === "50" ? 50 : undefined,
                    })
                  }
                />
                <Lanes
                  max={venue?.lanes}
                  value={draft.lanes}
                  change={(lanes) => set({ ...draft, lanes })}
                />
              </div>
            )}
          </fieldset>
          {!template && loadEnabled && draft.activity === "Wasser" && (
            <label>
              Zielumfang (m)
              <Input
                type="number"
                min={1}
                max={100000}
                placeholder="Automatisch"
                value={draft.goalMeters ?? ""}
                onChange={(e) =>
                  set({
                    ...draft,
                    goalMeters: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </label>
          )}
          {!validTiming(draft) && draft.minutes > 0 && (
            <p role="alert">Das Training muss am selben Tag enden.</p>
          )}
          {conflict ? (
            <p role="alert" className="text-destructive">
              {weekdays[conflict.weekday - 1]} um {conflict.time} Uhr ist
              bereits Training.
            </p>
          ) : (
            error && <p role="alert">{error}</p>
          )}
          <DialogFooter className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              type="button"
              variant="outline"
              onClick={close}
              disabled={busy}
            >
              Abbrechen
            </Button>
            <Button
              disabled={
                busy ||
                !!conflict ||
                !validTiming(draft) ||
                (multiple && !days.length)
              }
            >
              {multiple && days.length > 1
                ? days.length + " Zeiten speichern"
                : "Speichern"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

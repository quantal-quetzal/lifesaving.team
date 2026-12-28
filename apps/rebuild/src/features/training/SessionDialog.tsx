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
} from "./weekModel";

type Draft = Timing & { day: string };
export function SessionDialog({
  trainers,
  initial,
  venues,
  template,
  editing,
  close,
  save,
}: {
  trainers: Trainer[];
  initial: Draft;
  venues: Venue[];
  template: boolean;
  editing: boolean;
  close: () => void;
  save: (value: Draft) => Promise<void>;
}) {
  const [draft, set] = useState(initial);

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
            setBusy(true);
            try {
              await save({
                ...scheduleFields(draft),
                day: draft.day,
                objective: draft.objective?.trim() || undefined,
                location: draft.venueId ? "" : draft.location.trim(),
              });
              close();
            } catch (err) {
              setError(scheduleError(err));
              setBusy(false);
            }
          }}
        >
          <fieldset className="grid gap-3 min-w-0">
            <legend className="sr-only">Termin</legend>
            {template ? (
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
            <label>
              Schwerpunkt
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
          {!validTiming(draft) && draft.minutes > 0 && (
            <p role="alert">Das Training muss am selben Tag enden.</p>
          )}
          {error && <p role="alert">{error}</p>}
          <DialogFooter className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              type="button"
              variant="outline"
              onClick={close}
              disabled={busy}
            >
              Abbrechen
            </Button>
            <Button disabled={busy || !validTiming(draft)}>Speichern</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

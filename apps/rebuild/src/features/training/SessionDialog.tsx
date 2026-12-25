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
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import {
  occupancyLabels,
  weekdays,
  scheduleError,
  validTiming,
  type Timing,
} from "./weekModel";

type Draft = Timing & { day: string };
export function SessionDialog({
  initial,
  template,
  editing,
  close,
  save,
}: {
  initial: Draft;
  template: boolean;
  editing: boolean;
  close: () => void;
  save: (value: Draft) => Promise<void>;
}) {
  const [draft, set] = useState(initial);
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
              await save({ ...draft, location: draft.location.trim() });
              close();
            } catch (err) {
              setError(scheduleError(err));
              setBusy(false);
            }
          }}
        >
          {template ? (
            <div>
              Wochentag
              <Select
                value={draft.day}
                onValueChange={(day) => set({ ...draft, day })}
              >
                <SelectTrigger aria-label="Wochentag" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {weekdays.map((day, i) => (
                    <SelectItem key={day} value={String(i + 1)}>
                      {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
          <div>
            Trainingsart
            <Select
              value={draft.activity}
              onValueChange={(v) =>
                set({ ...draft, activity: v as Timing["activity"] })
              }
            >
              <SelectTrigger aria-label="Trainingsart" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Wasser", "Kraft", "Athletik", "Sonstiges"].map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label>
            Ort (optional)
            <Input
              value={draft.location}
              maxLength={120}
              onChange={(e) => set({ ...draft, location: e.target.value })}
            />
          </label>
          {draft.activity === "Wasser" && (
            <details>
              <summary className="cursor-pointer">
                Bedingungen und Ziele
              </summary>
              <div className="mt-3 grid gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    Bahnlänge
                    <Select
                      value={draft.poolMeters?.toString() ?? "none"}
                      onValueChange={(v) =>
                        set({
                          ...draft,
                          poolMeters:
                            v === "none" ? undefined : v === "25" ? 25 : 50,
                        })
                      }
                    >
                      <SelectTrigger className="w-full" aria-label="Bahnlänge">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Offen</SelectItem>
                        <SelectItem value="25">25 m</SelectItem>
                        <SelectItem value="50">50 m</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    Bahnbelegung
                    <Select
                      value={draft.occupancy ?? "none"}
                      onValueChange={(v) =>
                        set({
                          ...draft,
                          occupancy:
                            v === "none"
                              ? undefined
                              : (v as Timing["occupancy"]),
                        })
                      }
                    >
                      <SelectTrigger
                        className="w-full"
                        aria-label="Bahnbelegung"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Offen</SelectItem>
                        <SelectItem value="LOW">
                          {occupancyLabels.LOW}
                        </SelectItem>
                        <SelectItem value="MEDIUM">
                          {occupancyLabels.MEDIUM}
                        </SelectItem>
                        <SelectItem value="HIGH">
                          {occupancyLabels.HIGH}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <label>
                  Material (kommagetrennt)
                  <Input
                    maxLength={200}
                    value={draft.equipment ?? ""}
                    onChange={(e) =>
                      set({ ...draft, equipment: e.target.value })
                    }
                  />
                </label>
                <label>
                  Trainingsziel
                  <Input
                    maxLength={80}
                    value={draft.objective ?? ""}
                    onChange={(e) =>
                      set({ ...draft, objective: e.target.value })
                    }
                  />
                </label>
                <label>
                  Bevorzugte Teilstrecke (m)
                  <Input
                    type="number"
                    min={1}
                    max={10000}
                    value={draft.preferredMeters ?? ""}
                    onChange={(e) =>
                      set({
                        ...draft,
                        preferredMeters: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </label>
              </div>
            </details>
          )}
          {!validTiming(draft) && draft.minutes > 0 && (
            <p role="alert">Das Training muss am selben Tag enden.</p>
          )}
          {error && <p role="alert">{error}</p>}
          <DialogFooter>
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

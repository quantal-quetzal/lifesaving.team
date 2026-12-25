import {
  FocusFields,
  StockFields,
  VenueDialog,
  PickOne,
  Lanes,
} from "./ResourceFields";
import type { Preferences, Venue } from "./trainingContext";
import type { Id } from "../../../convex/_generated/dataModel";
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
  groupId,
  venues,
  preferences,
  template,
  editing,
  close,
  save,
}: {
  initial: Draft;
  groupId: Id<"trainingGroups">;
  venues: Venue[];
  preferences?: Preferences;
  template: boolean;
  editing: boolean;
  close: () => void;
  save: (value: Draft, prefs: Preferences) => Promise<void>;
}) {
  const [draft, set] = useState(initial);
  const [prefs, setPrefs] = useState(preferences ?? {});
  const [venueEdit, editVenue] = useState<Venue | "new" | null>(null);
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
              const value = {
                ...draft,
                location: draft.venueId ? "" : draft.location.trim(),
              };
              if (value.activity !== "Wasser") {
                delete value.lanes;
                delete value.poolMeters;
                delete value.poolUnknown;
                delete value.occupancy;
              }
              await save(value, prefs);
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
          <div className="grid gap-1">
            <PickOne
              label="Trainingsstätte"
              value={draft.venueId ?? "none"}
              options={{
                none: "Ohne Trainingsstätte",
                ...Object.fromEntries(
                  venues
                    .filter((v) => !v.archived || venue === v)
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
                })
              }
            />
            <div className="flex flex-wrap gap-1">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => editVenue("new")}
              >
                Neue Trainingsstätte
              </Button>
              {venue && (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => editVenue(venue)}
                >
                  Ort bearbeiten
                </Button>
              )}
              {venues.some((v) => v.archived) && (
                <details>
                  <summary>Archiv</summary>
                  {venues
                    .filter((v) => v.archived)
                    .map((v) => (
                      <Button
                        key={v._id}
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => editVenue(v)}
                      >
                        {v.name}
                      </Button>
                    ))}
                </details>
              )}
            </div>
            {!draft.venueId && (
              <details open={initial.location ? true : undefined}>
                <summary className="cursor-pointer">Einmaliger Ort</summary>
                <label>
                  Ort (optional)
                  <Input
                    value={draft.location}
                    maxLength={120}
                    onChange={(e) =>
                      set({ ...draft, location: e.target.value })
                    }
                  />
                </label>
              </details>
            )}
          </div>
          <details>
            <summary className="cursor-pointer">Verfügbare Ressourcen</summary>
            <div className="mt-3 grid gap-3">
              {draft.activity === "Wasser" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <PickOne
                      label="Bahnlänge"
                      value={
                        draft.poolUnknown
                          ? "unknown"
                          : String(draft.poolMeters ?? "none")
                      }
                      options={{
                        none: venue?.poolMeters
                          ? venue.poolMeters + " m vom Ort"
                          : "Offen",
                        unknown: "Unbekannt",
                        "25": "25 m",
                        "50": "50 m",
                      }}
                      change={(v) =>
                        set({
                          ...draft,
                          poolUnknown: v === "unknown" ? true : undefined,
                          poolMeters:
                            v === "25" ? 25 : v === "50" ? 50 : undefined,
                        })
                      }
                    />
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
                  <Lanes
                    max={venue?.lanes}
                    value={draft.lanes}
                    change={(lanes) => set({ ...draft, lanes })}
                  />
                </>
              )}
              {draft.equipment && draft.materials === undefined && (
                <p>Material aus Altbestand · {draft.equipment}</p>
              )}
              <StockFields
                venue={venue}
                value={draft.materials}
                change={(materials) => set({ ...draft, materials })}
              />
            </div>
          </details>
          {draft.activity === "Wasser" && (
            <FocusFields
              template={template}
              value={template ? prefs : (draft.targets ?? {})}
              change={(v) =>
                template
                  ? setPrefs(v)
                  : set({
                      ...draft,
                      targets: {
                        objectives: v.objectives,
                        contents: v.contents,
                        methods: v.methods,
                      },
                    })
              }
            />
          )}
          {draft.objective && (
            <p className="font-normal">Früheres Ziel · {draft.objective}</p>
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
        {venueEdit && (
          <VenueDialog
            groupId={groupId}
            venue={venueEdit === "new" ? undefined : venueEdit}
            close={() => editVenue(null)}
            saved={(venueId) => {
              if (venueId || venue === venueEdit) set({ ...draft, venueId });
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

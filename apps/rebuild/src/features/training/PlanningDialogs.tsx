import { plainDay, plainDate, weekMonday, dateLabel } from "./planningDates";
import type { FormEvent } from "react";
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
import { planLabels } from "@/features/training/planningModel";
import type { PlanDraft } from "@/features/training/planningModel";

export function PlanningDialogs({
  draft,
  onDraftChange,
  onSave,
  descendants,
  removesHighlight,
  onDeleteCancel,
  onDelete,
}: {
  draft: PlanDraft | null;
  onDraftChange: (draft: PlanDraft | null) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  descendants: number;
  removesHighlight: boolean;
  onDeleteCancel: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <Dialog
        open={draft !== null}
        onOpenChange={(open) => !open && onDraftChange(null)}
      >
        <DialogContent>
          <form onSubmit={onSave} className="space-y-5">
            <DialogHeader>
              <DialogTitle>
                {draft?.nodeId
                  ? `${planLabels[draft.kind]} bearbeiten`
                  : `${planLabels[draft?.kind ?? "SEASON"]} planen`}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Zeitraum mit lokalem Start- und Enddatum festlegen.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-bold">
                {draft?.kind === "MICRO" ? "Tag der Woche" : "Beginn"}
                <Input
                  required
                  type="date"
                  value={draft?.startDate ?? ""}
                  onChange={(event) =>
                    draft &&
                    onDraftChange(
                      draft.kind === "MICRO" && event.target.value
                        ? {
                            ...draft,
                            startDate: weekMonday(event.target.value),
                            endDate: plainDate(
                              plainDay(weekMonday(event.target.value)) + 6,
                            ),
                          }
                        : { ...draft, startDate: event.target.value },
                    )
                  }
                />
              </label>
              {draft?.kind === "MICRO" ? (
                <p className="self-end py-2 text-sm">
                  {draft.startDate &&
                    dateLabel(draft.startDate) +
                      " – " +
                      dateLabel(draft.endDate)}
                </p>
              ) : (
                <label className="grid gap-1.5 text-sm font-bold">
                  Ende
                  <Input
                    required
                    type="date"
                    value={draft?.endDate ?? ""}
                    onChange={(event) =>
                      draft &&
                      onDraftChange({ ...draft, endDate: event.target.value })
                    }
                  />
                </label>
              )}
            </div>
            {draft && (
              <details>
                <summary className="cursor-pointer text-sm font-bold">
                  Grenzen je Trainingsvorschlag
                  {draft.maxMeters || draft.maxZone ? " · aktiv" : ""}
                </summary>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <label>
                    Max. Meter
                    <Input
                      type="number"
                      step={0.5}
                      min={0.5}
                      max={1000000}
                      placeholder="Offen"
                      value={draft.maxMeters ?? ""}
                      onChange={(e) =>
                        onDraftChange({
                          ...draft,
                          maxMeters: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                    />
                  </label>
                  <label>
                    Max. BZ
                    <Input
                      type="number"
                      min={1}
                      max={8}
                      placeholder="Offen"
                      value={draft.maxZone ?? ""}
                      onChange={(e) =>
                        onDraftChange({
                          ...draft,
                          maxZone: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                    />
                  </label>
                </div>
              </details>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onDraftChange(null)}
              >
                Abbrechen
              </Button>
              <Button type="submit">Speichern</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={descendants > 0}
        onOpenChange={(open) => !open && onDeleteCancel()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {descendants > 1
                ? "Planung mit Unterzyklen löschen?"
                : "Planung löschen?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {removesHighlight
                ? "Der Hauptwettkampf und alle untergeordneten Zyklen werden ebenfalls gelöscht."
                : descendants > 1
                  ? `Diese Aktion entfernt ${descendants} Planungsebenen einschließlich aller darunterliegenden Zyklen.`
                  : "Diese Planungsebene wird dauerhaft entfernt."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={onDelete}
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

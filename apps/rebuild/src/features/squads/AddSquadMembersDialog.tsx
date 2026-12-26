import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SearchInput } from "@/components/layout/ExpandableSearch";
import type { Athlete } from "@/features/athletes/model";
import { searchAthletes } from "@/features/athletes/athleteSearch";
import { formatPlainDate } from "@/features/athletes/dateInput";

type Props = {
  open: boolean;
  contextLabel?: string;
  athletes: Athlete[];
  existingIds: Set<string>;
  onOpenChange: (open: boolean) => void;
  onAdd: (athleteIds: string[]) => boolean | Promise<boolean>;
};

export function AddSquadMembersDialog({
  open,
  contextLabel = "Kader",
  athletes,
  existingIds,
  onOpenChange,
  onAdd,
}: Props) {
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const availableAthletes = useMemo(
    () => athletes.filter((athlete) => !existingIds.has(athlete.id)),
    [athletes, existingIds],
  );
  const filteredAthletes = useMemo(
    () => searchAthletes(availableAthletes, query),
    [availableAthletes, query],
  );

  function close(nextOpen: boolean) {
    if (!nextOpen) {
      setSelectedIds([]);
      setQuery("");
      setError("");
    }
    onOpenChange(nextOpen);
  }

  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving || !selectedIds.length) return;
    setSaving(true);
    setError("");
    try {
      if (await onAdd(selectedIds)) close(false);
      else setError("Mitgliedschaften konnten nicht gespeichert werden.");
    } catch {
      setError("Mitgliedschaften konnten nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && close(next)}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Athlet:innen zu {contextLabel} hinzufügen</DialogTitle>
        </DialogHeader>
        {availableAthletes.length > 0 ? (
          <>
            <label
              className="grid gap-2 text-sm font-bold"
              htmlFor="squad-athlete-search"
            >
              Name suchen
              <SearchInput
                autoFocus
                id="squad-athlete-search"
                onValueChange={setQuery}
                value={query}
              />
            </label>
            <p
              aria-live="polite"
              className="text-xs font-semibold text-ink-soft"
            >
              {selectedIds.length} ausgewählt
            </p>
            <div className="grid max-h-[min(42dvh,24rem)] gap-1 overflow-y-auto rounded-md border border-ink/15 p-1">
              {filteredAthletes.length ? (
                filteredAthletes.map((athlete) => {
                  const checked = selectedIds.includes(athlete.id);
                  return (
                    <label
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded px-2 py-1 hover:bg-lime/25 has-[[data-state=checked]]:bg-lime/25"
                      key={athlete.id}
                    >
                      <Checkbox
                        disabled={saving}
                        checked={checked}
                        aria-label={`Zuordnen: ${athlete.name}`}
                        onCheckedChange={(value) => {
                          setError("");
                          setSelectedIds((current) =>
                            value
                              ? [...current, athlete.id]
                              : current.filter((id) => id !== athlete.id),
                          );
                        }}
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {athlete.name}
                      </span>
                      <span className="text-xs tabular-nums text-ink-soft">
                        {athlete.dateOfBirth
                          ? formatPlainDate(athlete.dateOfBirth)
                          : ""}
                      </span>
                    </label>
                  );
                })
              ) : (
                <p className="px-2 py-5 text-sm text-ink-soft">Keine Treffer</p>
              )}
            </div>
          </>
        ) : (
          <p className="py-5 text-sm text-ink-soft">
            {athletes.length
              ? "Alle aktiven Athlet:innen sind bereits zugeordnet."
              : "Keine aktiven Athlet:innen in der Organisation."}
          </p>
        )}
        {error && (
          <p className="text-sm font-semibold text-destructive" role="alert">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            disabled={saving}
            onClick={() => close(false)}
            variant="outline"
          >
            Abbrechen
          </Button>
          <Button disabled={saving || !selectedIds.length} onClick={save}>
            Hinzufügen{selectedIds.length ? ` (${selectedIds.length})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

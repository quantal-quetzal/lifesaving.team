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
import { Input } from "@/components/ui/input";
import type { Athlete } from "@/features/athletes/model";

type Props = {
  open: boolean;
  athletes: Athlete[];
  existingIds: Set<string>;
  onOpenChange: (open: boolean) => void;
  onAdd: (athleteIds: string[]) => boolean;
};

export function AddSquadMembersDialog({
  open,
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
  const filteredAthletes = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("de");
    if (!search) return availableAthletes;
    return availableAthletes.filter((athlete) =>
      athlete.name.toLocaleLowerCase("de").includes(search),
    );
  }, [availableAthletes, query]);

  function close(nextOpen: boolean) {
    if (!nextOpen) {
      setSelectedIds([]);
      setQuery("");
      setError("");
    }
    onOpenChange(nextOpen);
  }

  function save() {
    if (!selectedIds.length) return;
    if (!onAdd(selectedIds)) {
      setError("Mitgliedschaften konnten nicht gespeichert werden.");
      return;
    }
    close(false);
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Athlet:innen zum Kader hinzufügen</DialogTitle>
        </DialogHeader>
        {availableAthletes.length > 0 ? (
          <>
            <label
              className="grid gap-2 text-sm font-bold"
              htmlFor="squad-athlete-search"
            >
              Suchen
              <Input
                autoComplete="off"
                id="squad-athlete-search"
                onChange={(event) => setQuery(event.target.value)}
                type="search"
                value={query}
              />
            </label>
            <p
              aria-live="polite"
              className="text-xs font-semibold text-ink-soft"
            >
              {selectedIds.length} ausgewählt
            </p>
            <div className="grid max-h-80 gap-1 overflow-y-auto rounded-md border p-2">
              {filteredAthletes.length ? (
                filteredAthletes.map((athlete) => {
                  const checked = selectedIds.includes(athlete.id);
                  return (
                    <label
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded px-2 py-1 hover:bg-lime/25"
                      key={athlete.id}
                    >
                      <Checkbox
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
                          ? new Intl.DateTimeFormat("de-DE").format(
                              new Date(`${athlete.dateOfBirth}T00:00:00`),
                            )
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
              ? "Alle Athlet:innen sind bereits in diesem Kader."
              : "Keine aktiven Athlet:innen in der Organisation."}
          </p>
        )}
        {error && (
          <p className="text-sm font-semibold text-destructive" role="alert">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button onClick={() => close(false)} variant="outline">
            Abbrechen
          </Button>
          <Button disabled={!selectedIds.length} onClick={save}>
            Hinzufügen{selectedIds.length ? ` (${selectedIds.length})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

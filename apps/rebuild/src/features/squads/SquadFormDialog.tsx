import { nanoid } from "nanoid";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { CompetitionSquad } from "./model";

type Props = {
  open: boolean;
  squad?: CompetitionSquad;
  defaultYear?: number;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, name: string, year: number) => boolean;
};

export function SquadFormDialog({
  open,
  squad,
  defaultYear = new Date().getFullYear(),
  onOpenChange,
  onSave,
}: Props) {
  const [name, setName] = useState(squad?.name ?? "");
  const [year, setYear] = useState(String(squad?.year ?? defaultYear));
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedYear = Number(year);
    if (!name.trim()) {
      setError("Name erforderlich.");
      return;
    }
    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1900 ||
      parsedYear > 2100
    ) {
      setError("Bitte ein gültiges Wettkampfjahr eingeben.");
      return;
    }
    if (!onSave(squad?.id ?? nanoid(), name, parsedYear)) {
      setError("Kader konnte nicht gespeichert werden.");
      return;
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {squad ? "Kader bearbeiten" : "Kader anlegen"}
          </DialogTitle>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={submit}>
          <label className="grid gap-2 text-sm font-bold" htmlFor="squad-name">
            Name
            <Input
              autoFocus
              id="squad-name"
              maxLength={255}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              value={name}
            />
          </label>
          <label className="grid gap-2 text-sm font-bold" htmlFor="squad-year">
            Wettkampfjahr
            <Input
              id="squad-year"
              inputMode="numeric"
              onChange={(event) => {
                setYear(event.target.value);
                setError("");
              }}
              type="number"
              value={year}
            />
          </label>
          {error && (
            <p className="text-sm font-semibold text-destructive" role="alert">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Abbrechen
            </Button>
            <Button type="submit">{squad ? "Speichern" : "Anlegen"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

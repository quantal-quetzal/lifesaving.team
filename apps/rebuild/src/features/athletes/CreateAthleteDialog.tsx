import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { parseDateInput } from "./dateInput";
import type { AthleteGender } from "./model";

type CreateAthleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (
    name: string,
    dateOfBirth: string | null,
    gender: AthleteGender,
  ) => boolean;
};

const genderOptions: { value: AthleteGender; label: string }[] = [
  { value: "UNKNOWN", label: "Keine Angabe" },
  { value: "FEMALE", label: "Weiblich" },
  { value: "MALE", label: "Männlich" },
  { value: "OTHER", label: "Divers" },
];

export function CreateAthleteDialog({
  open,
  onOpenChange,
  onCreate,
}: CreateAthleteDialogProps) {
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<AthleteGender>("UNKNOWN");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<"name" | "date" | null>(null);

  function reset() {
    setName("");
    setDateOfBirth("");
    setGender("UNKNOWN");
    setError("");
    setErrorField(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name erforderlich.");
      setErrorField("name");
      return;
    }
    const parsedDate = parseDateInput(dateOfBirth);
    if (dateOfBirth.trim() && !parsedDate) {
      setError("Geburtsdatum ungültig.");
      setErrorField("date");
      return;
    }
    if (!onCreate(trimmedName, parsedDate, gender)) {
      setError("Athlet konnte nicht angelegt werden.");
      setErrorField(null);
      return;
    }

    changeOpen(false);
  }

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Athlet:in anlegen</DialogTitle>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={submit}>
          <label
            className="grid gap-2 text-sm font-bold"
            htmlFor="athlete-name"
          >
            Name
            <Input
              autoFocus
              aria-describedby={
                errorField === "name" ? "athlete-name-error" : undefined
              }
              aria-invalid={errorField === "name"}
              id="athlete-name"
              maxLength={255}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
                setErrorField(null);
              }}
              value={name}
            />
          </label>
          <label
            className="grid gap-2 text-sm font-bold"
            htmlFor="athlete-birth-date"
          >
            Geburtsdatum
            <Input
              aria-describedby={
                errorField === "date"
                  ? "athlete-birth-date-help athlete-birth-date-error"
                  : "athlete-birth-date-help"
              }
              aria-invalid={errorField === "date"}
              id="athlete-birth-date"
              onChange={(event) => {
                setDateOfBirth(event.target.value);
                setError("");
                setErrorField(null);
              }}
              inputMode="numeric"
              type="text"
              value={dateOfBirth}
            />
            <span
              className="text-xs font-medium text-ink-soft"
              id="athlete-birth-date-help"
            >
              TT.MM.JJJJ · TT.MM.JJ · TTMMJJJJ · TTMMJJ
            </span>
          </label>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-bold" id="athlete-gender-label">
              Geschlecht
            </legend>
            <RadioGroup
              aria-labelledby="athlete-gender-label"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              onValueChange={(value) => {
                setGender(value as AthleteGender);
                setError("");
                setErrorField(null);
              }}
              value={gender}
            >
              {genderOptions.map((option) => {
                const labelId = `gender-${option.value.toLowerCase()}`;
                const radioId = `${labelId}-radio`;

                return (
                  <div
                    className="flex min-h-10 items-center gap-2 rounded-md border border-ink/35 px-3 text-xs font-semibold has-[[data-state=checked]]:border-ink has-[[data-state=checked]]:bg-lime/40"
                    key={option.value}
                  >
                    <RadioGroupItem
                      aria-labelledby={labelId}
                      id={radioId}
                      value={option.value}
                    />
                    <label
                      className="cursor-pointer"
                      htmlFor={radioId}
                      id={labelId}
                    >
                      {option.label}
                    </label>
                  </div>
                );
              })}
            </RadioGroup>
          </fieldset>
          {error && (
            <p
              className="text-sm font-medium text-destructive"
              id={
                errorField === "name"
                  ? "athlete-name-error"
                  : errorField === "date"
                    ? "athlete-birth-date-error"
                    : undefined
              }
              role="alert"
            >
              {error}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Abbrechen
              </Button>
            </DialogClose>
            <Button type="submit">Anlegen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

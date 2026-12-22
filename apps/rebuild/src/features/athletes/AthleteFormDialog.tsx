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
import { formatDateInput, parseDateInput } from "./dateInput";
import type { Athlete, AthleteAddress, AthleteGender } from "./model";

type AthleteFormDialogProps = {
  open: boolean;
  athlete?: Athlete;
  expandOptionalFields?: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (
    name: string,
    dateOfBirth: string | null,
    gender: AthleteGender,
    address: AthleteAddress | null,
    organizationEntryDate: string | null,
  ) => boolean;
};

const genderOptions: { value: AthleteGender; label: string }[] = [
  { value: "UNKNOWN", label: "Keine Angabe" },
  { value: "FEMALE", label: "Weiblich" },
  { value: "MALE", label: "Männlich" },
  { value: "OTHER", label: "Divers" },
];

export function AthleteFormDialog({
  open,
  athlete,
  expandOptionalFields = false,
  onOpenChange,
  onSave,
}: AthleteFormDialogProps) {
  const [name, setName] = useState(athlete?.name ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(
    formatDateInput(athlete?.dateOfBirth ?? null),
  );
  const [gender, setGender] = useState<AthleteGender>(
    athlete?.gender ?? "UNKNOWN",
  );
  const [addressLine1, setAddressLine1] = useState(
    athlete?.address?.addressLine1 ?? "",
  );
  const [addressLine2, setAddressLine2] = useState(
    athlete?.address?.addressLine2 ?? "",
  );
  const [zipCode, setZipCode] = useState(athlete?.address?.zipCode ?? "");
  const [city, setCity] = useState(athlete?.address?.city ?? "");
  const [country, setCountry] = useState(athlete?.address?.country ?? "");
  const [addressOpen, setAddressOpen] = useState(
    Boolean(athlete?.address) || expandOptionalFields,
  );
  const [organizationEntryDate, setOrganizationEntryDate] = useState(
    formatDateInput(athlete?.organizationEntryDate ?? null),
  );
  const [membershipOpen, setMembershipOpen] = useState(
    Boolean(athlete?.organizationEntryDate) || expandOptionalFields,
  );
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<
    "name" | "date" | "entryDate" | null
  >(null);

  function reset() {
    setName(athlete?.name ?? "");
    setDateOfBirth(formatDateInput(athlete?.dateOfBirth ?? null));
    setGender(athlete?.gender ?? "UNKNOWN");
    setAddressLine1(athlete?.address?.addressLine1 ?? "");
    setAddressLine2(athlete?.address?.addressLine2 ?? "");
    setZipCode(athlete?.address?.zipCode ?? "");
    setCity(athlete?.address?.city ?? "");
    setCountry(athlete?.address?.country ?? "");
    setAddressOpen(Boolean(athlete?.address) || expandOptionalFields);
    setOrganizationEntryDate(
      formatDateInput(athlete?.organizationEntryDate ?? null),
    );
    setMembershipOpen(
      Boolean(athlete?.organizationEntryDate) || expandOptionalFields,
    );
    setError("");
    setErrorField(null);
  }

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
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
    const parsedEntryDate = parseDateInput(organizationEntryDate);
    if (organizationEntryDate.trim() && !parsedEntryDate) {
      setError("Eintrittsdatum ungültig.");
      setErrorField("entryDate");
      return;
    }

    const addressValues = {
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      zipCode: zipCode.trim(),
      city: city.trim(),
      country: country.trim(),
    };
    const addressIsEmpty = Object.values(addressValues).every(
      (value) => !value,
    );
    const address: AthleteAddress | null = addressIsEmpty
      ? null
      : { ...addressValues, country: addressValues.country || "Deutschland" };

    if (!onSave(trimmedName, parsedDate, gender, address, parsedEntryDate)) {
      setError("Änderungen konnten nicht gespeichert werden.");
      setErrorField(null);
      return;
    }

    changeOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {athlete ? "Athlet:in bearbeiten" : "Athlet:in anlegen"}
          </DialogTitle>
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
              inputMode="numeric"
              onChange={(event) => {
                setDateOfBirth(event.target.value);
                setError("");
                setErrorField(null);
              }}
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
          {athlete && (
            <>
              <details
                className="border-t border-ink/15 pt-4"
                onToggle={(event) => setAddressOpen(event.currentTarget.open)}
                open={addressOpen}
              >
                <summary className="cursor-pointer text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                  Adresse
                </summary>
                <fieldset className="mt-3 grid gap-3">
                  <label
                    className="grid gap-2 text-sm font-bold"
                    htmlFor="athlete-address-line-1"
                  >
                    Straße und Hausnummer
                    <Input
                      id="athlete-address-line-1"
                      maxLength={255}
                      onChange={(event) => setAddressLine1(event.target.value)}
                      value={addressLine1}
                    />
                  </label>
                  <label
                    className="grid gap-2 text-sm font-bold"
                    htmlFor="athlete-address-line-2"
                  >
                    Adresszusatz
                    <Input
                      id="athlete-address-line-2"
                      maxLength={255}
                      onChange={(event) => setAddressLine2(event.target.value)}
                      value={addressLine2}
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-[minmax(7rem,0.55fr)_1fr]">
                    <label
                      className="grid content-start gap-2 text-sm font-bold"
                      htmlFor="athlete-zip-code"
                    >
                      Postleitzahl
                      <Input
                        autoComplete="postal-code"
                        id="athlete-zip-code"
                        maxLength={255}
                        onChange={(event) => setZipCode(event.target.value)}
                        value={zipCode}
                      />
                    </label>
                    <label
                      className="grid content-start gap-2 text-sm font-bold"
                      htmlFor="athlete-city"
                    >
                      Ort
                      <Input
                        autoComplete="address-level2"
                        id="athlete-city"
                        onChange={(event) => setCity(event.target.value)}
                        value={city}
                      />
                    </label>
                  </div>
                  <label
                    className="grid gap-2 text-sm font-bold"
                    htmlFor="athlete-country"
                  >
                    Land
                    <Input
                      autoComplete="country-name"
                      id="athlete-country"
                      onChange={(event) => setCountry(event.target.value)}
                      value={country}
                    />
                  </label>
                </fieldset>
              </details>
              <details
                className="border-t border-ink/15 pt-4"
                onToggle={(event) =>
                  setMembershipOpen(event.currentTarget.open)
                }
                open={membershipOpen}
              >
                <summary className="cursor-pointer text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                  Vereinszugehörigkeit
                </summary>
                <fieldset className="mt-3 grid gap-3">
                  <label
                    className="grid gap-2 text-sm font-bold"
                    htmlFor="athlete-entry-date"
                  >
                    Eintrittsdatum
                    <Input
                      aria-describedby={
                        errorField === "entryDate"
                          ? "athlete-entry-date-help athlete-entry-date-error"
                          : "athlete-entry-date-help"
                      }
                      aria-invalid={errorField === "entryDate"}
                      id="athlete-entry-date"
                      inputMode="numeric"
                      onChange={(event) => {
                        setOrganizationEntryDate(event.target.value);
                        setError("");
                        setErrorField(null);
                      }}
                      type="text"
                      value={organizationEntryDate}
                    />
                    <span
                      className="text-xs font-medium text-ink-soft"
                      id="athlete-entry-date-help"
                    >
                      TT.MM.JJJJ · TT.MM.JJ · TTMMJJJJ · TTMMJJ
                    </span>
                  </label>
                </fieldset>
              </details>
            </>
          )}
          {error && (
            <p
              className="text-sm font-medium text-destructive"
              id={
                errorField === "name"
                  ? "athlete-name-error"
                  : errorField === "date"
                    ? "athlete-birth-date-error"
                    : errorField === "entryDate"
                      ? "athlete-entry-date-error"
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
            <Button type="submit">{athlete ? "Speichern" : "Anlegen"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

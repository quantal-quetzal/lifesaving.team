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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatDateInput,
  parseDateInput,
  getCurrentLocalDate,
} from "./dateInput";
import {
  certificateTypes,
  type AthleteCertificate,
  type CertificateExaminer,
  type CertificateType,
} from "./model";

type Props = {
  open: boolean;
  certificate?: AthleteCertificate;
  examiners: CertificateExaminer[];
  onOpenChange: (open: boolean) => void;
  onManageExaminers: () => void;
  onSave: (
    id: string,
    type: CertificateType,
    date: string,
    location: string,
    examinerId: string | null,
  ) => boolean;
};

export function CertificateFormDialog(props: Props) {
  const { open, onOpenChange, certificate } = props;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {certificate ? "Abzeichen bearbeiten" : "Abzeichen eintragen"}
          </DialogTitle>
        </DialogHeader>
        <CertificateForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
export function CertificateForm({
  certificate,
  onSave,
  onOpenChange,
  examiners,
  onManageExaminers,
  options = certificateTypes,
}: Omit<Props, "open" | "onOpenChange" | "onManageExaminers"> & {
  onOpenChange?: Props["onOpenChange"];
  options?: readonly CertificateType[];
  onManageExaminers?: Props["onManageExaminers"];
}) {
  const [type, setType] = useState<CertificateType>(
    certificate?.type ?? options[0] ?? "DRSA Silber",
  );
  const [date, setDate] = useState(formatDateInput(certificate?.date ?? null));
  const [location, setLocation] = useState(certificate?.examLocation ?? "");
  const [examinerId, setExaminerId] = useState(
    certificate?.examinerId ?? "none",
  );
  const [error, setError] = useState("");
  const isDrsa = type.startsWith("DRSA");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedDate = parseDateInput(date);
    if (!parsedDate) {
      setError("Datum ungültig.");
      return;
    }
    if (parsedDate > getCurrentLocalDate())
      return setError("Das Abzeichendatum darf nicht in der Zukunft liegen.");
    if (location.trim().length > 255) {
      setError("Der Prüfungsort darf höchstens 255 Zeichen lang sein.");
      return;
    }
    if (isDrsa && !location.trim()) {
      setError("Für DRSA-Abzeichen ist der Prüfungsort erforderlich.");
      return;
    }
    const selectedExaminer = examinerId === "none" ? null : examinerId;
    if (isDrsa && !selectedExaminer) {
      setError("Für DRSA-Abzeichen ist eine prüfende Person erforderlich.");
      return;
    }
    if (
      !onSave(
        certificate?.id ?? nanoid(),
        type,
        parsedDate,
        location.trim(),
        selectedExaminer,
      )
    ) {
      setError("Abzeichen konnte nicht gespeichert werden.");
      return;
    }
    onOpenChange?.(false);
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <label className="grid gap-2 text-sm font-bold">
        Abzeichen
        <Select
          value={type}
          onValueChange={(value) => {
            setType(value as CertificateType);
            setError("");
          }}
        >
          <SelectTrigger aria-label="Abzeichen">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label
        className="grid gap-2 text-sm font-bold"
        htmlFor="certificate-date"
      >
        Datum
        <Input
          autoFocus={!!onOpenChange}
          id="certificate-date"
          inputMode="numeric"
          onChange={(event) => {
            setDate(event.target.value);
            setError("");
          }}
          placeholder="TT.MM.JJJJ"
          value={date}
        />
      </label>
      <label
        className="grid gap-2 text-sm font-bold"
        htmlFor="certificate-location"
      >
        Prüfungsort{isDrsa ? " *" : " (optional)"}
        <Input
          id="certificate-location"
          maxLength={255}
          onChange={(event) => {
            setLocation(event.target.value);
            setError("");
          }}
          value={location}
        />
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Prüfer:in{isDrsa ? " *" : " (optional)"}
        <Select value={examinerId} onValueChange={setExaminerId}>
          <SelectTrigger aria-label="Prüfer:in">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Keine Angabe</SelectItem>
            {examiners.map((examiner) => (
              <SelectItem key={examiner.id} value={examiner.id}>
                {examiner.name}
                {examiner.licenseNumber ? ` · ${examiner.licenseNumber}` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      {onManageExaminers && (
        <Button
          className="justify-self-start"
          onClick={onManageExaminers}
          type="button"
          variant="outline"
        >
          Prüfer:innen verwalten
        </Button>
      )}
      {error && (
        <p className="text-sm font-semibold text-destructive" role="alert">
          {error}
        </p>
      )}
      {onOpenChange ? (
        <DialogFooter>
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            Abbrechen
          </Button>
          <Button type="submit">Speichern</Button>
        </DialogFooter>
      ) : (
        <Button size="sm" className="justify-self-start" type="submit">
          Abzeichen speichern
        </Button>
      )}
    </form>
  );
}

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
import { formatDateInput, parseDateInput } from "./dateInput";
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

export function CertificateFormDialog({
  open,
  certificate,
  examiners,
  onOpenChange,
  onManageExaminers,
  onSave,
}: Props) {
  const [type, setType] = useState<CertificateType>(
    certificate?.type ?? "Seepferdchen",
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
        certificate?.id ?? crypto.randomUUID(),
        type,
        parsedDate,
        location,
        selectedExaminer,
      )
    ) {
      setError("Abzeichen konnte nicht gespeichert werden.");
      return;
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {certificate ? "Abzeichen bearbeiten" : "Abzeichen eintragen"}
          </DialogTitle>
        </DialogHeader>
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
                {certificateTypes.map((option) => (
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
              autoFocus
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
                    {examiner.licenseNumber
                      ? ` · ${examiner.licenseNumber}`
                      : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <Button
            className="justify-self-start"
            onClick={onManageExaminers}
            type="button"
            variant="outline"
          >
            Prüfer:innen verwalten
          </Button>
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
            <Button type="submit">Speichern</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

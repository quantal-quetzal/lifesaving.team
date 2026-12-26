import { nanoid } from "nanoid";
import { useRef, useState, type FormEvent } from "react";
import { FileUp } from "lucide-react";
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
  formatDateInput,
  getCurrentLocalDate,
  parseDateInput,
} from "./dateInput";
import type { AthleteHealthDeclaration } from "./healthDeclarationModel";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

type HealthDeclarationFile = Pick<
  AthleteHealthDeclaration,
  "fileUrl" | "fileName" | "mimeType"
>;

type Props = {
  open: boolean;
  declaration?: AthleteHealthDeclaration;
  onOpenChange: (open: boolean) => void;
  onSave: (
    id: string,
    signedAt: string,
    file: HealthDeclarationFile,
  ) => boolean;
};

function isSupportedFile(file: File): boolean {
  return (
    file.size > 0 &&
    file.size <= MAX_FILE_BYTES &&
    ["application/pdf", "image/jpeg", "image/png"].includes(file.type)
  );
}

export function HealthDeclarationFormDialog(props: Props) {
  const { open, onOpenChange, declaration } = props;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {declaration
              ? "Gesundheitsdeklaration bearbeiten"
              : "Gesundheitsdeklaration hinzufügen"}
          </DialogTitle>
        </DialogHeader>
        <HealthDeclarationForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
export function HealthDeclarationForm({
  declaration,
  onSave,
  onOpenChange,
}: Omit<Props, "open" | "onOpenChange" | "onManageExaminers"> & {
  onOpenChange?: Props["onOpenChange"];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [signedAt, setSignedAt] = useState(
    formatDateInput(declaration?.signedAt ?? getCurrentLocalDate()),
  );
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<"date" | "file" | "save">();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedDate = parseDateInput(signedAt);
    if (!parsedDate) {
      setError("Bitte ein gültiges Unterschriftsdatum eingeben.");
      setErrorField("date");
      return;
    }
    if (parsedDate > getCurrentLocalDate()) {
      setErrorField("date");
      return setError(
        "Das Unterschriftsdatum darf nicht in der Zukunft liegen.",
      );
    }
    if (file && !isSupportedFile(file)) {
      setError("Nur PDF, JPG oder PNG bis 10 MB.");
      setErrorField("file");
      return;
    }
    if (!file && !declaration) {
      setError("Bitte ein Dokument auswählen.");
      setErrorField("file");
      return;
    }

    const nextUrl = file ? URL.createObjectURL(file) : declaration!.fileUrl;
    const nextFile = {
      fileUrl: nextUrl,
      storageId: file ? undefined : declaration?.storageId,
      fileName: file?.name ?? declaration!.fileName,
      mimeType: (file?.type ??
        declaration!.mimeType) as AthleteHealthDeclaration["mimeType"],
    };
    if (!onSave(declaration?.id ?? nanoid(), parsedDate, nextFile)) {
      if (file) URL.revokeObjectURL(nextUrl);
      setError("Deklaration konnte nicht gespeichert werden.");
      setErrorField("save");
      return;
    }

    onOpenChange?.(false);
  }

  const currentFileName = file?.name ?? declaration?.fileName;

  return (
    <form className="grid gap-5" onSubmit={submit}>
      <label
        className="grid gap-2 text-sm font-bold"
        htmlFor="health-declaration-date"
      >
        Unterschrieben am
        <Input
          aria-describedby={
            error
              ? "health-declaration-date-help health-declaration-error"
              : "health-declaration-date-help"
          }
          aria-invalid={errorField === "date"}
          autoFocus={!!onOpenChange}
          id="health-declaration-date"
          inputMode="numeric"
          onChange={(event) => {
            setSignedAt(event.target.value);
            setError("");
            setErrorField(undefined);
          }}
          type="text"
          value={signedAt}
        />
        <span
          className="text-xs font-medium text-ink-soft"
          id="health-declaration-date-help"
        >
          TT.MM.JJJJ · TT.MM.JJ · TTMMJJJJ · TTMMJJ
        </span>
      </label>
      <div className="grid gap-2">
        <span className="text-sm font-bold">Dokument</span>
        <Input
          accept="application/pdf,image/jpeg,image/png"
          className="sr-only"
          tabIndex={-1}
          aria-label="Dokument auswählen"
          onChange={(event) => {
            const nextFile = event.target.files?.[0];
            setError("");
            if (nextFile && isSupportedFile(nextFile)) {
              setFile(nextFile);
              setErrorField(undefined);
            } else if (nextFile) {
              setFile(undefined);
              setError("Nur PDF, JPG oder PNG bis 10 MB.");
              setErrorField("file");
            }
            event.target.value = "";
          }}
          ref={inputRef}
          type="file"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => inputRef.current?.click()}
            type="button"
            variant="outline"
          >
            <FileUp aria-hidden="true" />
            {currentFileName ? "Datei ersetzen" : "Datei auswählen"}
          </Button>
          {currentFileName && (
            <span className="max-w-56 truncate text-sm text-ink-soft">
              {currentFileName}
            </span>
          )}
        </div>
        <p className="text-xs text-ink-soft">
          PDF, JPG oder PNG · maximal 10 MB.
        </p>
      </div>
      {error && (
        <p
          className="text-sm font-semibold text-destructive"
          id="health-declaration-error"
          role="alert"
        >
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
          Erklärung speichern
        </Button>
      )}
    </form>
  );
}

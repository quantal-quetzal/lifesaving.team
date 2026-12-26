import { useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePrivateFileUrl } from "@/convex/usePrivateFileUrl";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import type { Athlete } from "./model";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

type Props = {
  athlete: Athlete;
  onSavePhoto: (
    photoUrl: string | null,
    mimeType: Athlete["passportPhotoMimeType"],
  ) => boolean;
};

export function AthletePhotoSection({ athlete, onSavePhoto }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const protectedPhoto = usePrivateFileUrl(
    athlete.passportPhotoStorageId
      ? {
          kind: "athlete-photo",
          athleteId: athlete.id,
          storageId: athlete.passportPhotoStorageId,
        }
      : null,
  );
  const photoUrl = athlete.passportPhotoStorageId
    ? protectedPhoto.url
    : athlete.passportPhotoUrl;
  const hasPhoto = Boolean(
    athlete.passportPhotoStorageId || athlete.passportPhotoUrl,
  );

  function choosePhoto(file: File | undefined) {
    if (!file) return;
    if (
      file.size <= 0 ||
      file.size > MAX_PHOTO_BYTES ||
      (file.type !== "image/jpeg" && file.type !== "image/png")
    ) {
      setError("Nur JPG oder PNG bis 5 MB.");
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    if (!onSavePhoto(nextUrl, file.type)) {
      URL.revokeObjectURL(nextUrl);
      setError("Foto konnte nicht gespeichert werden.");
      return;
    }

    if (athlete.passportPhotoUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(athlete.passportPhotoUrl);
    }
    setError("");
  }

  function removePhoto() {
    if (!onSavePhoto(null, null)) {
      setError("Foto konnte nicht entfernt werden.");
      return;
    }
    if (athlete.passportPhotoUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(athlete.passportPhotoUrl);
    }
    setError("");
  }

  return (
    <div className="flex flex-wrap items-start gap-5">
      {photoUrl ? (
        <img
          alt={`Passfoto von ${athlete.name}`}
          className="h-28 w-21 sm:h-36 sm:w-27 rounded-md border border-ink/15 object-cover"
          src={photoUrl}
        />
      ) : (
        <div
          aria-busy={protectedPhoto.status === "loading"}
          aria-label={
            protectedPhoto.status === "loading"
              ? "Passfoto wird geladen"
              : "Kein Passfoto vorhanden"
          }
          className="grid h-28 w-21 sm:h-36 sm:w-27 place-items-center rounded-md border-2 border-dashed border-ink/35 bg-paper text-center text-xs font-semibold text-ink-soft"
          role="img"
        >
          {protectedPhoto.status === "loading"
            ? "Foto wird geladen"
            : protectedPhoto.status === "unavailable"
              ? "Foto nicht verfügbar"
              : "Kein Foto"}
        </div>
      )}
      <div className="grid min-w-0 content-start gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            accept="image/jpeg,image/png"
            className="sr-only"
            tabIndex={-1}
            aria-label="Passfoto auswählen"
            onChange={(event) => {
              choosePhoto(event.target.files?.[0]);
              event.target.value = "";
            }}
            ref={inputRef}
            type="file"
          />
          <Button onClick={() => inputRef.current?.click()} size="sm">
            <Upload aria-hidden="true" />
            {hasPhoto ? "Foto ersetzen" : "Foto hinzufügen"}
          </Button>
          {hasPhoto && (
            <RowActionsMenu label="Weitere Fotoaktionen">
              {" "}
              <DropdownMenuItem onSelect={removePhoto} variant="destructive">
                <Trash2 aria-hidden="true" />
                Foto entfernen
              </DropdownMenuItem>
            </RowActionsMenu>
          )}
        </div>
        <p className="max-w-xs text-xs text-ink-soft">
          JPG oder PNG, maximal 5 MB.
        </p>
        {error && (
          <p className="text-sm font-semibold text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

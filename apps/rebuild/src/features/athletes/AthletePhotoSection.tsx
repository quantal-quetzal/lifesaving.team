import { useRef, useState } from "react";
import { MoreHorizontal, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
      {athlete.passportPhotoUrl ? (
        <img
          alt={`Passfoto von ${athlete.name}`}
          className="h-40 w-30 rounded-md border-2 border-ink object-cover"
          src={athlete.passportPhotoUrl}
        />
      ) : (
        <div
          aria-label="Kein Passfoto vorhanden"
          className="grid h-40 w-30 place-items-center rounded-md border-2 border-dashed border-ink/35 bg-paper text-center text-xs font-semibold text-ink-soft"
          role="img"
        >
          Kein Foto
        </div>
      )}
      <div className="grid content-start gap-3">
        <div className="flex items-center gap-2">
          <Input
            accept="image/jpeg,image/png"
            className="sr-only"
            onChange={(event) => {
              choosePhoto(event.target.files?.[0]);
              event.target.value = "";
            }}
            ref={inputRef}
            type="file"
          />
          <Button onClick={() => inputRef.current?.click()} size="sm">
            <Upload aria-hidden="true" />
            {athlete.passportPhotoUrl ? "Foto ersetzen" : "Foto hinzufügen"}
          </Button>
          {athlete.passportPhotoUrl && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Weitere Fotoaktionen"
                  size="sm"
                  variant="outline"
                >
                  <MoreHorizontal aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={removePhoto} variant="destructive">
                  <Trash2 aria-hidden="true" />
                  Foto entfernen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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

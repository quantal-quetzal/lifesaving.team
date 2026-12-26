import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { AthletePhotoSection } from "@/features/athletes/AthletePhotoSection";
import { CertificateForm } from "@/features/athletes/CertificateFormDialog";
import { HealthDeclarationForm } from "@/features/athletes/HealthDeclarationFormDialog";
import type {
  Athlete,
  AthleteAddress,
  CertificateExaminer,
  CertificateType,
} from "@/features/athletes/model";
import type { HealthDeclarationMimeType } from "@/features/athletes/healthDeclarationModel";
import { certificateTypes } from "@/features/athletes/model";
import { formatDateInput, parseDateInput } from "@/features/athletes/dateInput";
import { getRequiredCertificateTypes } from "@/features/athletes/startAuthorization";

type Props = {
  athlete: Athlete;
  open: boolean;
  year: number;
  addressComplete: boolean;
  examiners: CertificateExaminer[];
  hasCertificate: boolean;
  hasHealthDeclaration: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveProfile: (
    athlete: Athlete,
    dateOfBirth: string | null,
    address: AthleteAddress | null,
    entryDate: string | null,
  ) => boolean;
  onSavePhoto: (
    athleteId: string,
    url: string,
    mimeType: "image/jpeg" | "image/png",
  ) => boolean;
  onSaveCertificate: (
    athleteId: string,
    id: string,
    type: CertificateType,
    date: string,
    location: string,
    examinerId: string | null,
  ) => boolean;
  onSaveHealthDeclaration: (
    athleteId: string,
    id: string,
    signedAt: string,
    file: {
      fileUrl: string;
      fileName: string;
      mimeType: HealthDeclarationMimeType;
    },
  ) => boolean;
};

export function AthleteRequirementDialog(props: Props) {
  const { athlete, open } = props;
  const [birthDate, setBirthDate] = useState(() =>
    formatDateInput(athlete?.dateOfBirth ?? null),
  );
  const [entryDate, setEntryDate] = useState(() =>
    formatDateInput(athlete?.organizationEntryDate ?? null),
  );
  const [address, setAddress] = useState<AthleteAddress>(
    () =>
      athlete?.address ?? {
        addressLine1: "",
        addressLine2: "",
        zipCode: "",
        city: "",
        country: "Deutschland",
      },
  );
  const [error, setError] = useState("");

  const relevantCertificateTypes = athlete.dateOfBirth
    ? getRequiredCertificateTypes(athlete.dateOfBirth, `${props.year}-12-31`)
    : certificateTypes.filter((value) => value !== "Seepferdchen");
  const addressFieldsComplete = Boolean(
    address.addressLine1.trim() &&
      address.zipCode.trim() &&
      address.city.trim(),
  );
  const missingProfile =
    !athlete.dateOfBirth ||
    !props.addressComplete ||
    !athlete.organizationEntryDate;

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedBirthDate = parseDateInput(birthDate);
    const parsedEntryDate = parseDateInput(entryDate);
    if (!athlete.dateOfBirth && !parsedBirthDate)
      return setError("Bitte ein gültiges Geburtsdatum eingeben.");
    if (!athlete.organizationEntryDate && !parsedEntryDate)
      return setError("Bitte ein gültiges Eintrittsdatum eingeben.");
    if (!props.addressComplete && !addressFieldsComplete)
      return setError("Bitte Straße, Postleitzahl und Ort ergänzen.");
    const normalizedAddress = addressFieldsComplete
      ? { ...address, country: address.country.trim() || "Deutschland" }
      : athlete.address;
    if (
      props.onSaveProfile(
        athlete,
        parsedBirthDate ?? athlete.dateOfBirth,
        normalizedAddress,
        parsedEntryDate ?? athlete.organizationEntryDate,
      )
    )
      setError("");
    else setError("Stammdaten konnten nicht gespeichert werden.");
  }

  const missingPhoto =
    !athlete.passportPhotoStorageId && !athlete.passportPhotoUrl;
  const sections = [
    missingProfile,
    missingPhoto,
    !props.hasCertificate,
    !props.hasHealthDeclaration,
  ];
  const first = sections.indexOf(true);
  return (
    <Dialog open={open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Angaben ergänzen · {athlete.name}</DialogTitle>
          <DialogDescription>
            Kader {props.year} · {sections.filter(Boolean).length} offene
            Bereiche
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {first === -1 && (
            <p role="status" className="font-semibold text-emerald-800">
              Alle Angaben vollständig.
            </p>
          )}
          {missingProfile && (
            <details
              open={first === 0}
              className="group rounded-lg border border-ink/15 open:bg-paper/45"
            >
              <summary className="cursor-pointer rounded-lg px-3 py-3 text-sm hover:bg-ink/5">
                <h3 className="inline font-bold">Stammdaten</h3>
              </summary>
              <div className="grid gap-3 px-3 pb-3">
                <form
                  className="grid gap-3 sm:grid-cols-2"
                  onSubmit={saveProfile}
                >
                  {!athlete.dateOfBirth && (
                    <label className="grid gap-1 text-sm font-semibold">
                      Geburtsdatum
                      <Input
                        inputMode="numeric"
                        placeholder="TT.MM.JJJJ"
                        value={birthDate}
                        onChange={(event) => setBirthDate(event.target.value)}
                      />
                    </label>
                  )}
                  {!athlete.organizationEntryDate && (
                    <label className="grid gap-1 text-sm font-semibold">
                      Eintrittsdatum
                      <Input
                        inputMode="numeric"
                        placeholder="TT.MM.JJJJ"
                        value={entryDate}
                        onChange={(event) => setEntryDate(event.target.value)}
                      />
                    </label>
                  )}
                  {!props.addressComplete && (
                    <fieldset className="grid gap-3 sm:col-span-2">
                      <legend className="text-sm font-semibold">Adresse</legend>
                      <Input
                        aria-label="Straße und Hausnummer"
                        placeholder="Straße und Hausnummer"
                        value={address.addressLine1}
                        onChange={(event) =>
                          setAddress({
                            ...address,
                            addressLine1: event.target.value,
                          })
                        }
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          aria-label="Postleitzahl"
                          placeholder="Postleitzahl"
                          value={address.zipCode}
                          onChange={(event) =>
                            setAddress({
                              ...address,
                              zipCode: event.target.value,
                            })
                          }
                        />
                        <Input
                          aria-label="Ort"
                          placeholder="Ort"
                          value={address.city}
                          onChange={(event) =>
                            setAddress({ ...address, city: event.target.value })
                          }
                        />
                      </div>
                    </fieldset>
                  )}
                  <Button className="justify-self-start" size="sm">
                    Stammdaten speichern
                  </Button>
                </form>
              </div>
            </details>
          )}
          {missingPhoto && (
            <details
              open={first === 1}
              className="group rounded-lg border border-ink/15 open:bg-paper/45"
            >
              <summary className="cursor-pointer rounded-lg px-3 py-3 text-sm hover:bg-ink/5">
                <h3 className="inline font-bold">Passfoto</h3>
              </summary>
              <div className="grid gap-3 px-3 pb-3">
                <AthletePhotoSection
                  athlete={athlete}
                  onSavePhoto={(url, mime) =>
                    !!url && !!mime && props.onSavePhoto(athlete.id, url, mime)
                  }
                />
              </div>
            </details>
          )}
          {!props.hasCertificate && (
            <details
              open={first === 2}
              className="group rounded-lg border border-ink/15 open:bg-paper/45"
            >
              <summary className="cursor-pointer rounded-lg px-3 py-3 text-sm hover:bg-ink/5">
                <h3 className="inline font-bold">
                  Startberechtigungsabzeichen
                </h3>
              </summary>
              <div className="grid gap-3 px-3 pb-3">
                <CertificateForm
                  key={athlete.dateOfBirth}
                  options={relevantCertificateTypes}
                  examiners={props.examiners}
                  onSave={(...args) =>
                    props.onSaveCertificate(athlete.id, ...args)
                  }
                />
              </div>
            </details>
          )}
          {!props.hasHealthDeclaration && (
            <details
              open={first === 3}
              className="group rounded-lg border border-ink/15 open:bg-paper/45"
            >
              <summary className="cursor-pointer rounded-lg px-3 py-3 text-sm hover:bg-ink/5">
                <h3 className="inline font-bold">Gesundheitserklärung</h3>
              </summary>
              <div className="grid gap-3 px-3 pb-3">
                <HealthDeclarationForm
                  onSave={(...args) =>
                    props.onSaveHealthDeclaration(athlete.id, ...args)
                  }
                />
              </div>
            </details>
          )}
          {error && (
            <p
              className="sticky bottom-0 rounded bg-red-50 p-2 text-sm font-semibold text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => props.onOpenChange(false)} variant="outline">
            Schließen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

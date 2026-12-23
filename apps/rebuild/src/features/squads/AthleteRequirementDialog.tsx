import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Athlete, AthleteAddress, CertificateExaminer, CertificateType } from "@/features/athletes/model";
import type { HealthDeclarationMimeType } from "@/features/athletes/healthDeclarationModel";
import { certificateTypes } from "@/features/athletes/model";
import { formatDateInput, getCurrentLocalDate, parseDateInput } from "@/features/athletes/dateInput";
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
  onSaveProfile: (athlete: Athlete, dateOfBirth: string | null, address: AthleteAddress | null, entryDate: string | null) => boolean;
  onSavePhoto: (athleteId: string, url: string, mimeType: "image/jpeg" | "image/png") => boolean;
  onSaveCertificate: (athleteId: string, id: string, type: CertificateType, date: string, location: string, examinerId: string | null) => boolean;
  onSaveHealthDeclaration: (athleteId: string, id: string, signedAt: string, file: { fileUrl: string; fileName: string; mimeType: HealthDeclarationMimeType }) => boolean;
};

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_HEALTH_BYTES = 10 * 1024 * 1024;
const supportedHealthTypes = ["application/pdf", "image/jpeg", "image/png"] as const;

export function AthleteRequirementDialog(props: Props) {
  const { athlete, open } = props;
  const photoRef = useRef<HTMLInputElement>(null);
  const healthRef = useRef<HTMLInputElement>(null);
  const [birthDate, setBirthDate] = useState(() => formatDateInput(athlete?.dateOfBirth ?? null));
  const [entryDate, setEntryDate] = useState(() => formatDateInput(athlete?.organizationEntryDate ?? null));
  const [address, setAddress] = useState<AthleteAddress>(() => athlete?.address ?? { addressLine1: "", addressLine2: "", zipCode: "", city: "", country: "Deutschland" });
  const [certificateType, setCertificateType] = useState<CertificateType>(() =>
    (athlete?.dateOfBirth
      ? getRequiredCertificateTypes(athlete.dateOfBirth, `${props.year}-12-31`)[0]
      : undefined) ?? "DRSA Silber",
  );
  const [certificateDate, setCertificateDate] = useState("");
  const [location, setLocation] = useState("");
  const [examinerId, setExaminerId] = useState("none");
  const [healthDate, setHealthDate] = useState(() => formatDateInput(getCurrentLocalDate()));
  const [photo, setPhoto] = useState<File | null>(null);
  const [healthFile, setHealthFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const drsa = certificateType.startsWith("DRSA");
  const relevantCertificateTypes = athlete.dateOfBirth
    ? getRequiredCertificateTypes(athlete.dateOfBirth, `${props.year}-12-31`)
    : certificateTypes.filter((value) => value !== "Seepferdchen");
  const addressFieldsComplete = Boolean(address.addressLine1.trim() && address.zipCode.trim() && address.city.trim());
  const missingProfile = !athlete.dateOfBirth || !props.addressComplete || !athlete.organizationEntryDate;

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedBirthDate = parseDateInput(birthDate);
    const parsedEntryDate = parseDateInput(entryDate);
    if (!athlete.dateOfBirth && !parsedBirthDate) return setError("Bitte ein gültiges Geburtsdatum eingeben.");
    if (!athlete.organizationEntryDate && !parsedEntryDate) return setError("Bitte ein gültiges Eintrittsdatum eingeben.");
    if (!props.addressComplete && !addressFieldsComplete) return setError("Bitte Straße, Postleitzahl und Ort ergänzen.");
    const normalizedAddress = addressFieldsComplete ? { ...address, country: address.country.trim() || "Deutschland" } : athlete.address;
    if (props.onSaveProfile(athlete, parsedBirthDate ?? athlete.dateOfBirth, normalizedAddress, parsedEntryDate ?? athlete.organizationEntryDate)) setError("");
    else setError("Stammdaten konnten nicht gespeichert werden.");
  }

  function savePhoto() {
    if (!photo || !["image/jpeg", "image/png"].includes(photo.type) || photo.size <= 0 || photo.size > MAX_PHOTO_BYTES) {
      setError("Passfoto: JPG oder PNG bis 5 MB auswählen.");
      return;
    }
    const url = URL.createObjectURL(photo);
    if (props.onSavePhoto(athlete.id, url, photo.type as "image/jpeg" | "image/png")) setPhoto(null);
    else URL.revokeObjectURL(url);
  }

  function saveCertificate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedDate = parseDateInput(certificateDate);
    if (!parsedDate) return setError("Bitte ein gültiges Abzeichendatum eingeben.");
    if (parsedDate > getCurrentLocalDate()) return setError("Das Abzeichendatum darf nicht in der Zukunft liegen.");
    if (drsa && !location.trim()) return setError("Für DRSA-Abzeichen ist der Prüfungsort erforderlich.");
    if (drsa && examinerId === "none") return setError("Für DRSA-Abzeichen ist eine prüfende Person erforderlich.");
    if (props.onSaveCertificate(athlete.id, crypto.randomUUID(), certificateType, parsedDate, location.trim(), examinerId === "none" ? null : examinerId)) setError("");
    else setError("Abzeichen konnte nicht gespeichert werden.");
  }

  function saveHealthDeclaration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedDate = parseDateInput(healthDate);
    if (!parsedDate) return setError("Bitte ein gültiges Unterschriftsdatum eingeben.");
    if (parsedDate > getCurrentLocalDate()) return setError("Das Unterschriftsdatum darf nicht in der Zukunft liegen.");
    if (!healthFile || healthFile.size <= 0 || healthFile.size > MAX_HEALTH_BYTES || !supportedHealthTypes.includes(healthFile.type as (typeof supportedHealthTypes)[number])) return setError("Bitte PDF, JPG oder PNG bis 10 MB auswählen.");
    if (props.onSaveHealthDeclaration(athlete.id, crypto.randomUUID(), parsedDate, { fileUrl: URL.createObjectURL(healthFile), fileName: healthFile.name, mimeType: healthFile.type as HealthDeclarationMimeType })) {
      setHealthFile(null);
    } else setError("Gesundheitserklärung konnte nicht gespeichert werden.");
  }

  return (
    <Dialog open={open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Angaben ergänzen · {athlete.name}</DialogTitle>
          <DialogDescription>Nur für Kader {props.year} fehlende Angaben.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6">
          {missingProfile && <section className="grid gap-3 border-b border-ink/15 pb-5">
            <h3 className="font-bold">Stammdaten</h3>
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={saveProfile}>
              {!athlete.dateOfBirth && <label className="grid gap-1 text-sm font-semibold">Geburtsdatum<Input inputMode="numeric" placeholder="TT.MM.JJJJ" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} /></label>}
              {!athlete.organizationEntryDate && <label className="grid gap-1 text-sm font-semibold">Eintrittsdatum<Input inputMode="numeric" placeholder="TT.MM.JJJJ" value={entryDate} onChange={(event) => setEntryDate(event.target.value)} /></label>}
              {!props.addressComplete && <fieldset className="grid gap-3 sm:col-span-2"><legend className="text-sm font-semibold">Adresse</legend><Input aria-label="Straße und Hausnummer" placeholder="Straße und Hausnummer" value={address.addressLine1} onChange={(event) => setAddress({ ...address, addressLine1: event.target.value })} /><div className="grid gap-3 sm:grid-cols-2"><Input aria-label="Postleitzahl" placeholder="Postleitzahl" value={address.zipCode} onChange={(event) => setAddress({ ...address, zipCode: event.target.value })} /><Input aria-label="Ort" placeholder="Ort" value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} /></div></fieldset>}
              <Button className="justify-self-start" size="sm">Stammdaten speichern</Button>
            </form>
          </section>}
          {!athlete.passportPhotoStorageId && !athlete.passportPhotoUrl && <section className="grid gap-3 border-b border-ink/15 pb-5"><h3 className="font-bold">Passfoto</h3><div className="flex flex-wrap items-center gap-3"><Input accept="image/jpeg,image/png" aria-label="Passfoto auswählen" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} ref={photoRef} type="file" />{photo && <Button onClick={savePhoto} size="sm" type="button">Foto speichern</Button>}</div></section>}
          {!props.hasCertificate && <section className="grid gap-3 border-b border-ink/15 pb-5"><h3 className="font-bold">Startberechtigungsabzeichen</h3><form className="grid gap-3 sm:grid-cols-2" onSubmit={saveCertificate}><label className="grid gap-1 text-sm font-semibold">Abzeichen<Select value={certificateType} onValueChange={(value) => setCertificateType(value as CertificateType)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{relevantCertificateTypes.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label><label className="grid gap-1 text-sm font-semibold">Datum<Input inputMode="numeric" placeholder="TT.MM.JJJJ" value={certificateDate} onChange={(event) => setCertificateDate(event.target.value)} /></label>{drsa && <><label className="grid gap-1 text-sm font-semibold">Prüfungsort<Input value={location} onChange={(event) => setLocation(event.target.value)} /></label><label className="grid gap-1 text-sm font-semibold">Prüfer:in<Select value={examinerId} onValueChange={setExaminerId}><SelectTrigger><SelectValue placeholder="Prüfer:in auswählen" /></SelectTrigger><SelectContent><SelectItem value="none">Auswählen</SelectItem>{props.examiners.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent></Select></label></>}<Button className="justify-self-start" size="sm">Abzeichen speichern</Button></form></section>}
          {!props.hasHealthDeclaration && <section className="grid gap-3 pb-2"><h3 className="font-bold">Gesundheitserklärung</h3><form className="grid gap-3 sm:grid-cols-2" onSubmit={saveHealthDeclaration}><label className="grid gap-1 text-sm font-semibold">Unterschriftsdatum<Input inputMode="numeric" placeholder="TT.MM.JJJJ" value={healthDate} onChange={(event) => setHealthDate(event.target.value)} /></label><label className="grid gap-1 text-sm font-semibold">Dokument<Input accept="application/pdf,image/jpeg,image/png" onChange={(event) => setHealthFile(event.target.files?.[0] ?? null)} ref={healthRef} type="file" /></label><Button className="justify-self-start" size="sm">Erklärung speichern</Button></form></section>}
          {error && <p className="text-sm font-semibold text-destructive" role="alert">{error}</p>}
        </div>
        <DialogFooter><Button onClick={() => props.onOpenChange(false)} variant="outline">Schließen</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

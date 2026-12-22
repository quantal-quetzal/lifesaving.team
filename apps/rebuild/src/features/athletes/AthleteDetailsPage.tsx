import { useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AthleteFormDialog } from "./AthleteFormDialog";
import { AthleteCertificatesSection } from "./AthleteCertificatesSection";
import type {
  Athlete,
  AthleteAddress,
  AthleteCertificate,
  CertificateExaminer,
  CertificateType,
} from "./model";

type AthleteDetailsPageProps = {
  athlete: Athlete;
  organizationId: string;
  certificates: AthleteCertificate[];
  examiners: CertificateExaminer[];
  onSaveCertificate: (
    id: string,
    type: CertificateType,
    date: string,
    location: string,
    examinerId: string | null,
  ) => boolean;
  onDeleteCertificate: (id: string) => boolean;
  onSaveExaminer: (id: string, name: string, licenseNumber: string) => boolean;
  onDeleteExaminer: (id: string) => boolean;
  onBack: () => void;
  onUpdate: (
    name: string,
    dateOfBirth: string | null,
    gender: Athlete["gender"],
    address: AthleteAddress | null,
    organizationEntryDate: string | null,
  ) => boolean;
};

const genderLabels: Record<Athlete["gender"], string> = {
  FEMALE: "Weiblich",
  MALE: "Männlich",
  OTHER: "Divers",
  UNKNOWN: "Keine Angabe",
};

export function AthleteDetailsPage({
  athlete,
  organizationId,
  certificates,
  examiners,
  onSaveCertificate,
  onDeleteCertificate,
  onSaveExaminer,
  onDeleteExaminer,
  onBack,
  onUpdate,
}: AthleteDetailsPageProps) {
  const [editOpen, setEditOpen] = useState(false);

  return (
    <section className="mx-auto w-full max-w-5xl self-stretch">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Button onClick={onBack} size="sm" variant="ghost">
          <ArrowLeft aria-hidden="true" />
          Athlet:innen
        </Button>
        <Button onClick={() => setEditOpen(true)} size="sm" variant="secondary">
          <Pencil aria-hidden="true" />
          Bearbeiten
        </Button>
      </div>
      <h1 className="border-b-2 border-ink pb-5 text-3xl font-black tracking-[-0.06em]">
        {athlete.name}
      </h1>
      <h2 className="mt-6 text-lg font-extrabold">Stammdaten</h2>
      <dl className="mt-6 grid max-w-2xl gap-5 rounded-lg border-2 border-ink bg-white p-5 sm:grid-cols-2 sm:p-7">
        <div className="grid content-start gap-1">
          <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
            Geburtsdatum
          </dt>
          <dd className="font-semibold tabular-nums">
            {athlete.dateOfBirth
              ? new Intl.DateTimeFormat("de-DE").format(
                  new Date(`${athlete.dateOfBirth}T00:00:00`),
                )
              : "–"}
          </dd>
        </div>
        <div className="grid content-start gap-1">
          <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
            Geschlecht
          </dt>
          <dd className="font-semibold">{genderLabels[athlete.gender]}</dd>
        </div>
      </dl>
      {athlete.address &&
        Object.values(athlete.address).some((value) => value.trim()) && (
          <section className="mt-7 max-w-2xl">
            <h2 className="mb-3 text-lg font-extrabold">Adresse</h2>
            <address className="not-italic">
              <p>
                {[athlete.address.addressLine1, athlete.address.addressLine2]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p>
                {[athlete.address.zipCode, athlete.address.city]
                  .filter(Boolean)
                  .join(" ")}
              </p>
              {athlete.address.country && <p>{athlete.address.country}</p>}
            </address>
          </section>
        )}
      {athlete.organizationEntryDate && (
        <section className="mt-7 max-w-2xl">
          <h2 className="mb-3 text-lg font-extrabold">Vereinszugehörigkeit</h2>
          <dl className="rounded-lg border-2 border-ink bg-white p-5 sm:p-7">
            <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
              Eintrittsdatum
            </dt>
            <dd className="mt-1 font-semibold tabular-nums">
              {new Intl.DateTimeFormat("de-DE").format(
                new Date(`${athlete.organizationEntryDate}T00:00:00`),
              )}
            </dd>
          </dl>
        </section>
      )}
      <AthleteCertificatesSection
        certificates={certificates}
        examiners={examiners}
        onDeleteCertificate={onDeleteCertificate}
        onDeleteExaminer={onDeleteExaminer}
        onSaveCertificate={onSaveCertificate}
        onSaveExaminer={onSaveExaminer}
        organizationId={organizationId}
        athleteId={athlete.id}
      />
      <AthleteFormDialog
        athlete={athlete}
        onOpenChange={setEditOpen}
        onSave={onUpdate}
        open={editOpen}
      />
    </section>
  );
}

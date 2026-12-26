import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ContentPanel,
  PageHeader,
  PageLayout,
  PageSection,
} from "@/components/layout/page-layout";
import { AthleteFormDialog } from "./AthleteFormDialog";
import { AthleteCertificatesSection } from "./AthleteCertificatesSection";
import { AthletePhotoSection } from "./AthletePhotoSection";
import { AthleteHealthDeclarationsSection } from "./AthleteHealthDeclarationsSection";
import { AthleteSignedDocumentsSection } from "./AthleteSignedDocumentsSection";
import { formatPlainDate } from "./dateInput";
import type {
  AthleteHealthDeclaration,
  HealthDeclarationMimeType,
} from "./healthDeclarationModel";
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
  healthDeclarations: AthleteHealthDeclaration[];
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
  onSaveHealthDeclaration: (
    id: string,
    signedAt: string,
    file: {
      fileUrl: string;
      fileName: string;
      mimeType: HealthDeclarationMimeType;
    },
  ) => boolean;
  onDeleteHealthDeclaration: (id: string) => boolean;
  onBack: () => void;
  backLabel: string;
  canAccessSignedDocuments: boolean;
  onSavePhoto: (
    photoUrl: string | null,
    mimeType: Athlete["passportPhotoMimeType"],
  ) => boolean;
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
  healthDeclarations,
  onSaveCertificate,
  onDeleteCertificate,
  onSaveExaminer,
  onDeleteExaminer,
  onSaveHealthDeclaration,
  onDeleteHealthDeclaration,
  onBack,
  backLabel,
  canAccessSignedDocuments,
  onSavePhoto,
  onUpdate,
}: AthleteDetailsPageProps) {
  const [editOpen, setEditOpen] = useState(false);

  return (
    <PageLayout className="max-w-4xl">
      <PageHeader
        actions={
          <Button
            onClick={() => setEditOpen(true)}
            size="sm"
            variant="secondary"
          >
            <Pencil aria-hidden="true" />
            Bearbeiten
          </Button>
        }
        backLabel={backLabel}
        description={athlete.archived ? "Archiviert" : undefined}
        onBack={onBack}
        title={athlete.name}
      />
      <PageSection
        className="max-w-4xl"
        id="athlete-master-data"
        title="Stammdaten"
      >
        <ContentPanel>
          <dl className="grid grid-cols-2 gap-4 [overflow-wrap:anywhere] lg:grid-cols-3">
            <div className="grid content-start gap-1">
              <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                Geburtsdatum
              </dt>
              <dd className="font-semibold tabular-nums">
                {athlete.dateOfBirth ? formatPlainDate(athlete.dateOfBirth) : "–"}
              </dd>
            </div>
            <div className="grid content-start gap-1">
              <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                Geschlecht
              </dt>
              <dd className="font-semibold">{genderLabels[athlete.gender]}</dd>
            </div>
            {athlete.organizationEntryDate && (
              <div className="grid content-start gap-1">
                <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                  Eintrittsdatum
                </dt>
                <dd className="font-semibold tabular-nums">
                  {formatPlainDate(athlete.organizationEntryDate)}
                </dd>
              </div>
            )}
            {athlete.address &&
              Object.values(athlete.address).some((value) => value.trim()) && (
                <div className="grid content-start gap-1 col-span-full border-t border-ink/10 pt-3">
                  <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                    Adresse
                  </dt>
                  <dd>
                    <address className="not-italic">
                      <p>
                        {[
                          athlete.address.addressLine1,
                          athlete.address.addressLine2,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <p>
                        {[athlete.address.zipCode, athlete.address.city]
                          .filter(Boolean)
                          .join(" ")}
                      </p>
                      {athlete.address.country && (
                        <p>{athlete.address.country}</p>
                      )}
                    </address>
                  </dd>
                </div>
              )}
          </dl>
        </ContentPanel>
      </PageSection>
      <PageSection className="max-w-4xl" id="athlete-photo" title="Passfoto">
        <ContentPanel>
          <AthletePhotoSection athlete={athlete} onSavePhoto={onSavePhoto} />
        </ContentPanel>
      </PageSection>
      <AthleteHealthDeclarationsSection
        declarations={healthDeclarations}
        onDelete={onDeleteHealthDeclaration}
        onSave={onSaveHealthDeclaration}
        organizationId={organizationId}
        athleteId={athlete.id}
      />
      {canAccessSignedDocuments && (
        <AthleteSignedDocumentsSection athleteId={athlete.id} />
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
    </PageLayout>
  );
}

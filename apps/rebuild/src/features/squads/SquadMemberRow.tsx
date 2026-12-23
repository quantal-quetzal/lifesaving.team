import {
  BookUser,
  Cake,
  Camera,
  Download,
  FileSignature,
  HeartPulse,
  LogIn,
  Pencil,
  ShieldCheck,
  UsersRound,
  PenLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  TableCell,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import type { Athlete } from "@/features/athletes/model";
import { formatPlainDate } from "@/features/athletes/dateInput";
import type { AthleteHealthDeclaration } from "@/features/athletes/healthDeclarationModel";
import type { findStartAuthorizationCertificate } from "@/features/athletes/startAuthorization";

type QualifyingCertificate = ReturnType<typeof findStartAuthorizationCertificate>;

type Props = {
  athlete: Athlete;
  selected: boolean;
  selectionDisabled: boolean;
  signaturePending: boolean;
  qualifyingCertificate: QualifyingCertificate;
  healthDeclaration: AthleteHealthDeclaration | null;
  profileChecks: { addressComplete: boolean; organizationEntryDateSet: boolean };
  photoAvailable: boolean;
  packet: { status: string; requiresGuardian: boolean } | null;
  athleteSigned: boolean;
  guardianSigned: boolean;
  onSelect: (selected: boolean) => void;
  onOpen: () => void;
  onEdit: () => void;
  onDownloadPdf: () => void;
  onCreateSignatureLink: () => void;
};

function RequirementStatusIcon({
  label,
  complete,
  icon: Icon,
}: {
  label: string;
  complete: boolean;
  icon: typeof BookUser;
}) {
  const statusLabel = `${label}: ${complete ? "vollständig" : "fehlt"}`;
  return (
    <span
      aria-label={statusLabel}
      className={complete ? "text-emerald-700" : "text-muted-foreground"}
      role="listitem"
      title={statusLabel}
    >
      <Icon aria-hidden="true" className="size-4" />
    </span>
  );
}

export function SquadMemberRow({
  athlete,
  selected,
  selectionDisabled,
  signaturePending,
  qualifyingCertificate,
  healthDeclaration,
  profileChecks,
  photoAvailable,
  packet,
  athleteSigned,
  guardianSigned,
  onSelect,
  onOpen,
  onEdit,
  onDownloadPdf,
  onCreateSignatureLink,
}: Props) {
  const profileComplete = Boolean(
    profileChecks.addressComplete &&
      profileChecks.organizationEntryDateSet &&
      athlete.dateOfBirth,
  );
  const documentsComplete = Boolean(
    qualifyingCertificate && photoAvailable && healthDeclaration,
  );
  const completeCount = [
    athlete.dateOfBirth,
    profileChecks.addressComplete,
    profileChecks.organizationEntryDateSet,
    photoAvailable,
    qualifyingCertificate,
    healthDeclaration,
  ].filter(Boolean).length;

  return (
    <TableRow>
      <TableCell>
        <Checkbox
          aria-label={`${athlete.name} auswählen`}
          checked={selected}
          disabled={selectionDisabled}
          onCheckedChange={(checked) => onSelect(checked === true)}
        />
      </TableCell>
      <TableHead scope="row">
        <Button
          className="h-auto min-h-0 p-0 font-bold text-ink underline decoration-transparent underline-offset-2 hover:decoration-current"
          onClick={onOpen}
          size="sm"
          variant="link"
        >
          {athlete.name}
        </Button>
      </TableHead>
      <TableCell className="hidden tabular-nums sm:table-cell">
        {athlete.dateOfBirth ? formatPlainDate(athlete.dateOfBirth) : "–"}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <span
            aria-label={`Athlet:in ${athleteSigned ? "hat unterschrieben" : "hat noch nicht unterschrieben"}`}
            className={athleteSigned ? "text-emerald-700" : "text-muted-foreground"}
            title={`Athlet:in ${athleteSigned ? "hat unterschrieben" : "hat noch nicht unterschrieben"}`}
          >
            <PenLine aria-hidden="true" className="size-4" />
          </span>
          <span
            aria-label={
              !packet
                ? "Noch keine Unterschriftsanfrage"
                : packet.requiresGuardian
                  ? `Sorgeberechtigte:r ${guardianSigned ? "hat unterschrieben" : "hat noch nicht unterschrieben"}`
                  : "Keine Unterschrift einer sorgeberechtigten Person erforderlich"
            }
            className={
              !packet
                ? "text-muted-foreground"
                : packet.requiresGuardian && guardianSigned
                  ? "text-emerald-700"
                  : packet.requiresGuardian
                    ? "text-muted-foreground"
                    : "text-muted-foreground/30"
            }
            title={
              !packet
                ? "Noch keine Unterschriftsanfrage"
                : packet.requiresGuardian
                  ? `Sorgeberechtigte:r ${guardianSigned ? "hat unterschrieben" : "hat noch nicht unterschrieben"}`
                  : "Keine Unterschrift einer sorgeberechtigten Person erforderlich"
            }
          >
            <UsersRound aria-hidden="true" className="size-4" />
          </span>
          {packet?.status === "REJECTED" && (
            <span className="text-xs font-semibold text-destructive">Überarbeitung</span>
          )}
          {packet?.status === "READY_FOR_REVIEW" && (
            <span className="text-xs font-semibold">Prüfung</span>
          )}
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          {packet
            ? `${athleteSigned ? "Athlet:in unterschrieben" : "Athlet:in offen"}${packet.requiresGuardian ? ` · ${guardianSigned ? "Sorgeberechtigte:r unterschrieben" : "Sorgeberechtigte:r offen"}` : ""}`
            : "Keine Anfrage"}
        </p>
      </TableCell>
      <TableCell>
        <div
          aria-label={`${athlete.name}: Vollständigkeit der Unterlagen`}
          className="flex items-center gap-2"
          role="list"
        >
          <RequirementStatusIcon complete={Boolean(athlete.dateOfBirth)} icon={Cake} label="Geburtsdatum" />
          <RequirementStatusIcon complete={profileChecks.addressComplete} icon={BookUser} label="Adresse" />
          <RequirementStatusIcon complete={profileChecks.organizationEntryDateSet} icon={LogIn} label="Eintrittsdatum" />
          <RequirementStatusIcon complete={photoAvailable} icon={Camera} label="Foto" />
          <RequirementStatusIcon complete={Boolean(qualifyingCertificate)} icon={ShieldCheck} label="Gültiges Abzeichen" />
          <RequirementStatusIcon complete={Boolean(healthDeclaration)} icon={HeartPulse} label="Gültige Gesundheitserklärung" />
        </div>
        <p className="mt-1 text-xs text-ink-soft">{completeCount}/6 vollständig</p>
        {qualifyingCertificate && (
          <p className="mt-1 text-xs text-ink-soft">
            {qualifyingCertificate.certificate.type} · {formatPlainDate(qualifyingCertificate.certificate.date)}
            {qualifyingCertificate.combinedExercise && <> · Kombi {formatPlainDate(qualifyingCertificate.combinedExercise.date)}</>}
          </p>
        )}
        {(!profileComplete || !documentsComplete) && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            {!profileComplete && (
              <Button className="mt-1 h-auto min-h-0 px-0 py-0 text-xs" onClick={onEdit} size="sm" variant="link">
                <Pencil aria-hidden="true" />Angaben ergänzen
              </Button>
            )}
            {!documentsComplete && (
              <Button className="mt-1 h-auto min-h-0 px-0 py-0 text-xs" onClick={onOpen} size="sm" variant="link">
                Unterlagen öffnen
              </Button>
            )}
          </div>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-2 whitespace-nowrap">
          <RowActionsMenu label={`Weitere Aktionen für ${athlete.name}`}>
            <DropdownMenuItem disabled={signaturePending} onSelect={onCreateSignatureLink}>
              <FileSignature aria-hidden="true" />
              Unterschriftslink erstellen
            </DropdownMenuItem>
          </RowActionsMenu>
          <Button
            aria-label={`Startberechtigung für ${athlete.name} als PDF herunterladen`}
            onClick={onDownloadPdf}
            size="sm"
            variant="outline"
          >
            <Download aria-hidden="true" />PDF
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

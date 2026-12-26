import { Download, FileSignature, ChevronRight, Check } from "lucide-react";
import { SignatureStatus } from "./SignatureStatus";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import type { Athlete } from "@/features/athletes/model";
import { formatPlainDate } from "@/features/athletes/dateInput";

import type { findStartAuthorizationCertificate } from "@/features/athletes/startAuthorization";

type QualifyingCertificate = ReturnType<
  typeof findStartAuthorizationCertificate
>;

type Props = {
  athlete: Athlete;
  selected: boolean;
  selectionDisabled: boolean;
  signaturePending: boolean;
  qualifyingCertificate: QualifyingCertificate;
  missing: string[];
  packet: {
    status: string;
    requiresGuardian: boolean;
    canReview?: boolean;
  } | null;
  athleteSigned: boolean;
  guardianSigned: boolean;
  onSelect: (selected: boolean) => void;
  onOpen: () => void;
  onReview?: () => void;
  onCompleteRequirements: () => void;
  onDownloadPdf: () => void;
  onCreateSignatureLink: () => void;
};

export function SquadMemberRow({
  athlete,
  selected,
  selectionDisabled,
  signaturePending,
  qualifyingCertificate,
  missing,
  packet,
  athleteSigned,
  guardianSigned,
  onSelect,
  onOpen,
  onReview,
  onCompleteRequirements,
  onDownloadPdf,
  onCreateSignatureLink,
}: Props) {
  const signed =
    packet?.status === "AWAITING_SIGNATURES" || packet?.status === "SIGNING";
  return (
    <TableRow data-selected={selected}>
      <TableCell className="w-10 pr-0">
        <Checkbox
          aria-label={athlete.name + " auswählen"}
          checked={selected}
          disabled={selectionDisabled}
          onCheckedChange={(v) => onSelect(v === true)}
        />
      </TableCell>
      <TableHead scope="row">
        <button
          type="button"
          className="text-left font-bold leading-tight hover:underline focus-visible:outline-ring"
          onClick={onOpen}
        >
          {athlete.name}
        </button>
        <div className="mt-1 text-xs font-normal text-ink-soft tabular-nums">
          {athlete.dateOfBirth
            ? formatPlainDate(athlete.dateOfBirth)
            : "Geburtsdatum fehlt"}
        </div>
      </TableHead>
      <TableCell>
        {packet?.status === "READY_FOR_REVIEW" &&
        packet.canReview &&
        onReview ? (
          <button
            type="button"
            onClick={onReview}
            className="rounded-full hover:underline"
            aria-label={"Unterschriften von " + athlete.name + " prüfen"}
          >
            <SignatureStatus status={packet.status} />
          </button>
        ) : (
          <SignatureStatus status={packet?.status} />
        )}
        {signed && (
          <span className="ml-1 inline-block text-xs text-ink-soft">
            {!athleteSigned ? "Athlet:in offen" : "Athlet:in unterschrieben"}
            {packet?.requiresGuardian &&
              (guardianSigned
                ? " · Sorgeberechtigte unterschrieben"
                : " · Sorgeberechtigte offen")}
          </span>
        )}
      </TableCell>
      <TableCell>
        {missing.length ? (
          <button
            type="button"
            title={missing.join(", ")}
            aria-label={"Angaben ergänzen für " + athlete.name}
            onClick={onCompleteRequirements}
            className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1 text-left text-xs hover:underline"
          >
            <span className="tabular-nums font-semibold text-ink-soft">
              {6 - missing.length}/6 vollständig
            </span>
            <span className="inline-flex items-center font-bold text-blue-800">
              Angaben ergänzen
              <ChevronRight className="size-4" aria-hidden />
            </span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
            <Check className="size-4" aria-hidden />
            6/6 vollständig
          </span>
        )}
        {qualifyingCertificate && (
          <div className="text-xs text-ink-soft">
            {qualifyingCertificate.certificate.type} ·{" "}
            {formatPlainDate(qualifyingCertificate.certificate.date)}
            {qualifyingCertificate.combinedExercise &&
              " · Kombi " +
                formatPlainDate(qualifyingCertificate.combinedExercise.date)}
          </div>
        )}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          <RowActionsMenu label={"Weitere Aktionen für " + athlete.name}>
            <DropdownMenuItem
              disabled={signaturePending}
              onSelect={onCreateSignatureLink}
            >
              <FileSignature aria-hidden />
              Unterschriftslink erstellen
            </DropdownMenuItem>
          </RowActionsMenu>
          <Button
            title="Startberechtigung als PDF"
            aria-label={
              "Startberechtigung für " + athlete.name + " als PDF herunterladen"
            }
            onClick={onDownloadPdf}
            size="icon"
            variant="outline"
          >
            <Download aria-hidden />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

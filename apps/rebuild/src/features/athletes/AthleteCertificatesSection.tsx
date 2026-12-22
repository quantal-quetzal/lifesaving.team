import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CertificateFormDialog } from "./CertificateFormDialog";
import { ExaminerManagerDialog } from "./ExaminerManagerDialog";
import { getAthleteCertificates } from "./certificateState";
import type {
  AthleteCertificate,
  CertificateExaminer,
  CertificateType,
} from "./model";

type Props = {
  organizationId: string;
  athleteId: string;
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
};

export function AthleteCertificatesSection({
  organizationId,
  athleteId,
  certificates,
  examiners,
  onSaveCertificate,
  onDeleteCertificate,
  onSaveExaminer,
  onDeleteExaminer,
}: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [editingCertificate, setEditingCertificate] =
    useState<AthleteCertificate>();
  const [deleteTarget, setDeleteTarget] = useState<AthleteCertificate>();
  const athleteCertificates = getAthleteCertificates(
    certificates,
    organizationId,
    athleteId,
  );
  const organizationExaminers = examiners
    .filter((examiner) => examiner.organizationId === organizationId)
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
  const referencedExaminerIds = useMemo(
    () =>
      new Set(
        certificates
          .filter(
            (certificate) =>
              certificate.organizationId === organizationId &&
              certificate.examinerId,
          )
          .map((certificate) => certificate.examinerId as string),
      ),
    [certificates, organizationId],
  );

  function createCertificate() {
    setEditingCertificate(undefined);
    setFormOpen(true);
  }

  function editCertificate(certificate: AthleteCertificate) {
    setEditingCertificate(certificate);
    setFormOpen(true);
  }

  function confirmDelete() {
    if (deleteTarget) onDeleteCertificate(deleteTarget.id);
    setDeleteTarget(undefined);
  }

  return (
    <section className="mt-8 max-w-4xl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Abzeichen</h2>
        <Button onClick={createCertificate} size="sm">
          <Plus aria-hidden="true" />
          Abzeichen eintragen
        </Button>
      </div>
      {athleteCertificates.length ? (
        <div className="overflow-hidden rounded-lg border-2 border-ink bg-white">
          <Table aria-label="Abzeichen">
            <TableHeader className="bg-lime/40">
              <TableRow>
                <TableHead>Abzeichen</TableHead>
                <TableHead>Datum und Ort</TableHead>
                <TableHead>Prüfer:in</TableHead>
                <TableHead>
                  <span className="sr-only">Aktionen</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {athleteCertificates.map((certificate) => {
                const examiner = organizationExaminers.find(
                  ({ id }) => id === certificate.examinerId,
                );
                return (
                  <TableRow key={certificate.id}>
                    <TableHead className="font-bold" scope="row">
                      {certificate.type}
                    </TableHead>
                    <TableCell className="tabular-nums">
                      <p>
                        {new Intl.DateTimeFormat("de-DE").format(
                          new Date(`${certificate.date}T00:00:00`),
                        )}
                      </p>
                      {certificate.examLocation && (
                        <p className="text-xs font-medium text-ink-soft">
                          {certificate.examLocation}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {examiner ? (
                        <>
                          <span>{examiner.name}</span>
                          {examiner.licenseNumber && (
                            <span className="block text-xs text-ink-soft">
                              {examiner.licenseNumber}
                            </span>
                          )}
                        </>
                      ) : (
                        "–"
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          aria-label={`${certificate.type} bearbeiten`}
                          onClick={() => editCertificate(certificate)}
                          size="icon-sm"
                          variant="ghost"
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          aria-label={`${certificate.type} löschen`}
                          onClick={() => setDeleteTarget(certificate)}
                          size="icon-sm"
                          variant="ghost"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="rounded-lg border border-ink/25 bg-white px-4 py-5 text-sm font-medium text-ink-soft">
          Keine Abzeichen
        </p>
      )}

      {formOpen && (
        <CertificateFormDialog
          certificate={editingCertificate}
          examiners={organizationExaminers}
          onManageExaminers={() => setManagerOpen(true)}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditingCertificate(undefined);
          }}
          onSave={(id, type, date, location, examinerId) =>
            onSaveCertificate(id, type, date, location, examinerId)
          }
          open={formOpen}
        />
      )}
      <ExaminerManagerDialog
        examiners={organizationExaminers}
        onDelete={onDeleteExaminer}
        onOpenChange={setManagerOpen}
        onSave={onSaveExaminer}
        open={managerOpen}
        referencedIds={referencedExaminerIds}
      />
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Abzeichen löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget &&
                `${deleteTarget.type} vom ${new Intl.DateTimeFormat("de-DE").format(new Date(`${deleteTarget.date}T00:00:00`))} wird aus diesem Athletenprofil entfernt.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(undefined)}>
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} variant="destructive">
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

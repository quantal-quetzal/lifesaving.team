import { useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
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
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateInput } from "./dateInput";
import { HealthDeclarationFormDialog } from "./HealthDeclarationFormDialog";
import { usePrivateFileUrl } from "@/convex/usePrivateFileUrl";
import type {
  AthleteHealthDeclaration,
  HealthDeclarationMimeType,
} from "./healthDeclarationModel";
import {
  getAthleteHealthDeclarations,
  getHealthDeclarationValidUntil,
  isHealthDeclarationValidForYear,
} from "./healthDeclarationState";

type Props = {
  organizationId: string;
  athleteId: string;
  declarations: AthleteHealthDeclaration[];
  onSave: (
    id: string,
    signedAt: string,
    file: {
      fileUrl: string;
      storageId?: string;
      fileName: string;
      mimeType: HealthDeclarationMimeType;
    },
  ) => boolean;
  onDelete: (declarationId: string) => boolean;
};

export function AthleteHealthDeclarationsSection({
  organizationId,
  athleteId,
  declarations,
  onSave,
  onDelete,
}: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingDeclaration, setEditingDeclaration] =
    useState<AthleteHealthDeclaration>();
  const [deleteTarget, setDeleteTarget] = useState<AthleteHealthDeclaration>();
  const athleteDeclarations = getAthleteHealthDeclarations(
    declarations,
    organizationId,
    athleteId,
  );
  const currentYear = new Date().getFullYear();

  function startCreate() {
    setEditingDeclaration(undefined);
    setFormOpen(true);
  }

  function startEdit(declaration: AthleteHealthDeclaration) {
    setEditingDeclaration(declaration);
    setFormOpen(true);
  }

  function confirmDelete() {
    if (deleteTarget) onDelete(deleteTarget.id);
    setDeleteTarget(undefined);
  }

  return (
    <>
      <PageSection
        actions={
          <Button onClick={startCreate} size="sm">
            <Plus aria-hidden="true" />
            Deklaration hinzufügen
          </Button>
        }
        className="max-w-4xl"
        id="athlete-health-declarations"
        title="Gesundheitsdeklarationen"
      >
        {athleteDeclarations.length ? (
          <ContentPanel padded={false}>
            <Table aria-label="Gesundheitsdeklarationen">
              <TableHeader>
                <TableRow>
                  <TableHead>Unterschrieben</TableHead>
                  <TableHead>Dokument</TableHead>
                  <TableHead>Gültigkeit</TableHead>
                  <TableHead>
                    <span className="sr-only">Aktionen</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {athleteDeclarations.map((declaration) => {
                  const valid = isHealthDeclarationValidForYear(
                    declaration.signedAt,
                    currentYear,
                  );
                  return (
                    <TableRow key={declaration.id}>
                      <TableCell className="whitespace-nowrap tabular-nums">
                        {formatDateInput(declaration.signedAt)}
                      </TableCell>
                      <TableCell data-label="Dokument">
                        <DeclarationFileLink declaration={declaration} />
                      </TableCell>
                      <TableCell data-label="Gültigkeit">
                        <span
                          className={
                            valid
                              ? "font-semibold text-green-800"
                              : "font-semibold text-destructive"
                          }
                        >
                          {valid
                            ? `Gültig bis ${formatDateInput(getHealthDeclarationValidUntil(declaration.signedAt))}`
                            : "Abgelaufen"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <RowActionsMenu
                          label={`Aktionen für ${declaration.fileName}`}
                        >
                          <DropdownMenuItem
                            onSelect={() => startEdit(declaration)}
                          >
                            Bearbeiten
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setDeleteTarget(declaration)}
                            variant="destructive"
                          >
                            <Trash2 aria-hidden="true" />
                            Löschen
                          </DropdownMenuItem>
                        </RowActionsMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ContentPanel>
        ) : (
          <ContentPanel>
            <p className="font-semibold text-ink-soft">
              Keine Gesundheitsdeklarationen
            </p>
          </ContentPanel>
        )}
      </PageSection>
      {formOpen && (
        <HealthDeclarationFormDialog
          declaration={editingDeclaration}
          onOpenChange={setFormOpen}
          onSave={onSave}
          open={formOpen}
        />
      )}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gesundheitsdeklaration löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              „{deleteTarget?.fileName}“ und der zugehörige Gültigkeitseintrag
              werden entfernt.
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
    </>
  );
}

function DeclarationFileLink({ declaration }: { declaration: AthleteHealthDeclaration }) {
  const protectedFile = usePrivateFileUrl(declaration.storageId
    ? { kind: "health-declaration", declarationId: declaration.id, storageId: declaration.storageId }
    : null);
  const fileUrl = declaration.storageId ? protectedFile.url : declaration.fileUrl;
  if (!fileUrl) {
    return (
      <span aria-busy={protectedFile.status === "loading"} className="text-ink-soft">
        {protectedFile.status === "loading" ? "Datei wird geladen" : "Datei nicht verfügbar"}
      </span>
    );
  }
  return (
    <a
      className="inline-flex max-w-64 items-center gap-1 truncate font-semibold underline decoration-ink/40 underline-offset-2 hover:decoration-current"
      href={fileUrl}
      rel="noreferrer"
      target="_blank"
    >
      <span className="truncate">{declaration.fileName}</span>
      <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
    </a>
  );
}

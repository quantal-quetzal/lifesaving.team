import { useState } from "react";
import { ExternalLink, MoreHorizontal, Plus, Trash2 } from "lucide-react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
              <TableHeader className="bg-lime/40">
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
                      <TableCell>
                        <a
                          className="inline-flex max-w-64 items-center gap-1 truncate font-semibold underline decoration-ink/40 underline-offset-2 hover:decoration-current"
                          href={declaration.fileUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <span className="truncate">
                            {declaration.fileName}
                          </span>
                          <ExternalLink
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                          />
                        </a>
                      </TableCell>
                      <TableCell>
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
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              aria-label={`Aktionen für ${declaration.fileName}`}
                              size="icon-sm"
                              variant="ghost"
                            >
                              <MoreHorizontal aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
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
                          </DropdownMenuContent>
                        </DropdownMenu>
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

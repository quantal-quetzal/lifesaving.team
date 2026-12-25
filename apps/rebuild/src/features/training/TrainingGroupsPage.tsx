import { TrainingWeek } from "./TrainingWeek";
import { entryWeek } from "./weekModel";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ContentPanel,
  PageHeader,
  PageLayout,
} from "@/components/layout/page-layout";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import { AddSquadMembersDialog } from "@/features/squads/AddSquadMembersDialog";
import { TrainingPlanning } from "@/features/training/TrainingPlanning";
import { formatPlainDate } from "@/features/athletes/dateInput";
import type { Athlete } from "@/features/athletes/model";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

type Group = {
  id: string;
  name: string;
  year: number;
  memberIds: string[];
};
type Props = {
  organizationId: string;
  athletes: Athlete[];
  year: number;
  selectedGroupId: string | null;
  selectedPlanId?: string;
  week?: string;
  normal?: boolean;
  onWeekChange: (group: string, week: string, normal: boolean) => void;
  planningWizard?: "periodization";
  planningWizardStep?: "setup" | "review";
  onYearChange: (year: number) => void;
  onSelectionChange: (groupId: string | null, year: number) => void;
  onPlanSelectionChange: (planId: string | undefined) => void;
  onPlanningWizardChange: (
    wizard: "periodization" | undefined,
    step?: "setup" | "review",
    planId?: string,
  ) => void;
};

export function TrainingGroupsPage({
  organizationId,
  athletes,
  year,
  selectedGroupId,
  selectedPlanId,
  week,
  normal = false,
  onWeekChange,
  planningWizard,
  planningWizardStep,
  onYearChange,
  onSelectionChange,
  onPlanSelectionChange,
  onPlanningWizardChange,
}: Props) {
  const currentYear = new Date().getFullYear();
  const groups = useQuery(api.training.listGroups, {
    organizationId: organizationId as Id<"organizations">,
    year,
  });
  const savedYears = useQuery(api.training.listYears, {
    organizationId: organizationId as Id<"organizations">,
  }) as number[] | undefined;
  const saveGroup = useMutation(api.training.saveGroup);
  const copyGroupToYear = useMutation(api.training.copyGroupToYear);
  const deleteGroup = useMutation(api.training.deleteGroup);
  const changeMembers = useMutation(api.training.changeMembers);
  const [editing, setEditing] = useState<Group | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Group | null>(null);
  const [groupFormOpen, setGroupFormOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const group = groups?.find((item) => item.id === selectedGroupId) ?? null;
  const athleteById = new Map(athletes.map((item) => [item.id, item]));
  const availableYears = [
    ...new Set([
      currentYear - 1,
      currentYear,
      currentYear + 1,
      ...(savedYears ?? []),
    ]),
  ].sort((a, b) => b - a);

  const report = (operation: Promise<unknown>, message: string) => {
    void operation.catch(() => toast.error(message));
  };
  function openCreate() {
    setEditing(null);
    setGroupFormOpen(true);
  }
  function openEdit(item: Group) {
    setEditing(item);
    setGroupFormOpen(true);
  }
  function groupMenu(item: Group) {
    const carryTargets = [
      { year: item.year + 1, label: `In ${item.year + 1} übernehmen` },
      {
        year: currentYear,
        label: `Ins aktuelle Jahr (${currentYear}) übernehmen`,
      },
    ].filter(
      (target, index, targets) =>
        target.year !== item.year &&
        targets.findIndex((other) => other.year === target.year) === index,
    );
    return (
      <RowActionsMenu label={`Aktionen für ${item.name} ${item.year}`}>
        {carryTargets.map(({ year: targetYear, label }) => (
          <DropdownMenuItem
            key={targetYear}
            onSelect={() =>
              report(
                copyGroupToYear({
                  groupId: item.id as Id<"trainingGroups">,
                  year: targetYear,
                }),
                `Gruppe konnte nicht in ${targetYear} übernommen werden.`,
              )
            }
          >
            <Copy aria-hidden="true" />
            {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onSelect={() => openEdit(item)}>
          <Pencil aria-hidden="true" />
          Bearbeiten
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => setDeleteTarget(item)}
          variant="destructive"
        >
          <Trash2 aria-hidden="true" />
          Löschen
        </DropdownMenuItem>
      </RowActionsMenu>
    );
  }

  if (planningWizard === "periodization") {
    if (!groups)
      return (
        <PageLayout>
          <p className="p-5 text-sm text-ink-soft" role="status">
            Trainingsplanung wird geladen …
          </p>
        </PageLayout>
      );
    if (!group)
      return (
        <PageLayout>
          <p className="p-5 text-sm text-ink-soft" role="status">
            Trainingsgruppe nicht gefunden.
          </p>
          <Button
            variant="outline"
            onClick={() => onSelectionChange(null, year)}
          >
            Zur Trainingsgruppe
          </Button>
        </PageLayout>
      );
    return (
      <PageLayout>
        <TrainingPlanning
          groupId={group.id}
          groupYear={group.year}
          groupName={group.name}
          selectedPlanId={selectedPlanId}
          onSelectionChange={onPlanSelectionChange}
          planningWizard={planningWizard}
          planningWizardStep={planningWizardStep}
          onPlanningWizardChange={onPlanningWizardChange}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      className={
        group
          ? "[&_h1]:[overflow-wrap:anywhere] max-sm:[&_header>div>div:first-child]:flex-col max-sm:[&_header>div>div:first-child]:items-start max-sm:[&_header>div]:items-start"
          : undefined
      }
    >
      {group ? (
        <>
          <PageHeader
            backLabel={`Trainingsgruppen · ${group.year}`}
            onBack={() => onSelectionChange(null, group.year)}
            title={group.name}
            actions={
              <div className="flex items-center gap-2">{groupMenu(group)}</div>
            }
          />
          <nav
            aria-label="Gruppenansicht"
            className="flex flex-wrap gap-1 border-b border-ink/15 pb-2"
          >
            {["Saison", "Training", "Normalwoche"].map((label, i) => {
              const active = i === (!week ? 0 : normal ? 2 : 1);
              return (
                <Button
                  key={label}
                  size="sm"
                  className="px-2 sm:px-4"
                  variant={active ? "outline" : "ghost"}
                  aria-current={active ? "page" : undefined}
                  onClick={() =>
                    i === 0
                      ? onPlanSelectionChange(undefined)
                      : onWeekChange(
                          group.id,
                          week ?? entryWeek(group.year),
                          i === 2,
                        )
                  }
                >
                  {label}
                </Button>
              );
            })}
          </nav>
          {week ? (
            <TrainingWeek
              key={group.id}
              groupId={group.id as Id<"trainingGroups">}
              monday={week}
              template={normal}
              change={(date, isTemplate) =>
                onWeekChange(group.id, date, isTemplate)
              }
            />
          ) : (
            <TrainingPlanning
              hasNormalWeek={group.hasNormalWeek}
              onOpenTemplate={(date) => onWeekChange(group.id, date, true)}
              onOpenWeek={(date) => onWeekChange(group.id, date, false)}
              groupId={group.id}
              groupYear={group.year}
              groupName={group.name}
              selectedPlanId={selectedPlanId}
              onSelectionChange={onPlanSelectionChange}
              planningWizard={planningWizard}
              planningWizardStep={planningWizardStep}
              onPlanningWizardChange={onPlanningWizardChange}
            />
          )}
          <details className="group">
            <summary className="cursor-pointer py-2 font-bold">
              Mitglieder ({group.memberIds.length})
            </summary>
            <Button
              onClick={() => setMembersOpen(true)}
              size="sm"
              variant="outline"
              className="mb-3"
            >
              <Plus aria-hidden="true" />
              Mitglieder hinzufügen
            </Button>

            <ContentPanel padded={false}>
              {group.memberIds.length ? (
                <Table
                  aria-label={`Mitglieder von ${group.name} ${group.year}`}
                >
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Geburtsdatum</TableHead>
                      <TableHead>
                        <span className="sr-only">Aktionen</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.memberIds
                      .map((id) => athleteById.get(id))
                      .filter((item): item is Athlete => Boolean(item))
                      .map((athlete) => (
                        <TableRow key={athlete.id}>
                          <TableHead scope="row">{athlete.name}</TableHead>
                          <TableCell>
                            {athlete.dateOfBirth
                              ? formatPlainDate(athlete.dateOfBirth)
                              : "–"}
                          </TableCell>
                          <TableCell className="text-right">
                            <RowActionsMenu
                              label={`Aktionen für ${athlete.name}`}
                            >
                              <DropdownMenuItem
                                onSelect={() =>
                                  report(
                                    changeMembers({
                                      groupId: group.id as Id<"trainingGroups">,
                                      athleteIds: [
                                        athlete.id as Id<"athletes">,
                                      ],
                                      add: false,
                                    }),
                                    "Athlet:in konnte nicht entfernt werden.",
                                  )
                                }
                                variant="destructive"
                              >
                                <Trash2 aria-hidden="true" />
                                Aus Gruppe entfernen
                              </DropdownMenuItem>
                            </RowActionsMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="p-5 text-sm font-semibold text-ink-soft">
                  Keine Mitglieder
                </p>
              )}
            </ContentPanel>
          </details>
          <AddSquadMembersDialog
            contextLabel="Trainingsgruppe"
            open={membersOpen}
            athletes={athletes.filter((item) => !item.archived)}
            existingIds={new Set(group.memberIds)}
            onOpenChange={setMembersOpen}
            onAdd={(ids) => {
              report(
                changeMembers({
                  groupId: group.id as Id<"trainingGroups">,
                  athleteIds: ids as Id<"athletes">[],
                  add: true,
                }),
                "Mitglieder konnten nicht gespeichert werden.",
              );
              return true;
            }}
          />
        </>
      ) : (
        <>
          <PageHeader
            title="Trainingsgruppen"
            actions={
              <div className="flex items-center gap-2">
                <Select
                  onValueChange={(value) => onYearChange(Number(value))}
                  value={String(year)}
                >
                  <SelectTrigger aria-label="Jahr auswählen" className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableYears.map((item) => (
                      <SelectItem key={item} value={String(item)}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={openCreate} size="sm">
                  <Plus aria-hidden="true" />
                  Gruppe anlegen
                </Button>
              </div>
            }
          />
          {groups?.length ? (
            <ContentPanel padded={false}>
              <Table aria-label={`Trainingsgruppen ${year}`}>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Athlet:innen</TableHead>
                    <TableHead>
                      <span className="sr-only">Aktionen</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups.map((item) => (
                    <TableRow key={item.id}>
                      <TableHead scope="row">
                        <button
                          aria-label={`Trainingsgruppe öffnen: ${item.name}`}
                          className="text-left font-bold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          onClick={() => onSelectionChange(item.id, item.year)}
                          type="button"
                        >
                          {item.name}
                        </button>
                      </TableHead>
                      <TableCell>{item.memberIds.length}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1">
                          {groupMenu(item)}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              onWeekChange(item.id, entryWeek(item.year), false)
                            }
                          >
                            Training
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ContentPanel>
          ) : groups ? (
            <ContentPanel>
              <Button onClick={openCreate} size="sm">
                <Plus aria-hidden="true" />
                Gruppe anlegen
              </Button>
            </ContentPanel>
          ) : null}
        </>
      )}
      {groupFormOpen && (
        <GroupDialog
          key={editing?.id ?? `new-${year}`}
          group={editing}
          defaultYear={year}
          onClose={() => setGroupFormOpen(false)}
          onSave={(name, groupYear) => {
            report(
              saveGroup({
                organizationId: organizationId as Id<"organizations">,
                ...(editing
                  ? { groupId: editing.id as Id<"trainingGroups"> }
                  : {}),
                name,
                year: groupYear,
              }),
              "Trainingsgruppe konnte nicht gespeichert werden.",
            );
            setGroupFormOpen(false);
          }}
        />
      )}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Trainingsgruppe löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name} · {deleteTarget?.year}. Die
              Mitgliederzuordnungen, die Normalwoche, die persönlichen
              Bibliotheken aller Trainer und die Saisonwurzel werden gelöscht.
              Athlet:innen bleiben erhalten.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!deleteTarget) return;
                report(
                  deleteGroup({
                    groupId: deleteTarget.id as Id<"trainingGroups">,
                  }).then(() => onSelectionChange(null, year)),
                  "Gruppe kann nach Beginn der Planung nicht gelöscht werden.",
                );
                setDeleteTarget(null);
              }}
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageLayout>
  );
}

function GroupDialog({
  group,
  defaultYear,
  onClose,
  onSave,
}: {
  group: Group | null;
  defaultYear: number;
  onClose: () => void;
  onSave: (name: string, year: number) => void;
}) {
  const [name, setName] = useState(group?.name ?? "");
  const [year, setYear] = useState(String(group?.year ?? defaultYear));
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericYear = Number(year);
    if (!name.trim()) return setError("Name erforderlich.");
    if (
      !Number.isInteger(numericYear) ||
      numericYear < 1900 ||
      numericYear > 2200
    )
      return setError("Bitte ein gültiges Jahr eingeben.");
    onSave(name.trim(), numericYear);
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {group ? "Trainingsgruppe bearbeiten" : "Trainingsgruppe anlegen"}
          </DialogTitle>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={submit}>
          <label className="grid gap-2 text-sm font-bold">
            Name
            <Input
              autoFocus
              maxLength={255}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
            />
          </label>
          <label className="grid gap-2 text-sm font-bold">
            Jahr
            <Input
              inputMode="numeric"
              type="number"
              min="1900"
              max="2200"
              value={year}
              onChange={(event) => setYear(event.target.value)}
            />
          </label>
          {error && (
            <p className="text-sm font-semibold text-destructive" role="alert">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button onClick={onClose} type="button" variant="outline">
              Abbrechen
            </Button>
            <Button type="submit">{group ? "Speichern" : "Anlegen"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

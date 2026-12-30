import { loadEnabled } from "./load/LoadCurve";
import { validReference, type Reference } from "./load/model";
import { TrainingWeek } from "./TrainingWeek";
import { entryWeek } from "./weekModel";
import { useState, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { TrainerSelect } from "../organizations/TrainerSelect";
import {
  trainerName,
  type Trainer,
  type TrainerId,
} from "../organizations/trainers";
import { useMutation, useQuery } from "convex/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { YearPicker } from "@/components/layout/YearPicker";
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
  referenceVolume?: Reference;
  trainerIds?: TrainerId[];
  leadTrainerId?: TrainerId;
  id: string;
  name: string;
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
  onPlanSelectionChange: (planId: string | undefined, year?: number) => void;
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
    year: selectedGroupId ? undefined : year,
  });
  const savedYears = useQuery(
    api.training.listYears,
    selectedGroupId
      ? "skip"
      : {
          organizationId: organizationId as Id<"organizations">,
        },
  ) as number[] | undefined;
  const saveGroup = useMutation(api.training.saveGroup);

  const deleteGroup = useMutation(api.training.deleteGroup);
  const changeMembers = useMutation(api.training.changeMembers);
  const [editing, setEditing] = useState<Group | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Group | null>(null);
  const [groupFormOpen, setGroupFormOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const group = groups?.find((item) => item.id === selectedGroupId) ?? null;
  const people = useQuery(
    api.schedule.trainers,
    groupFormOpen || group?.trainerIds?.length
      ? { organizationId: organizationId as Id<"organizations"> }
      : "skip",
  );
  const team = people?.filter((p) => group?.trainerIds?.includes(p._id)) ?? [];
  const athleteById = new Map(athletes.map((item) => [item.id, item]));
  const availableYears = [
    ...new Set([
      year,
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
    return (
      <RowActionsMenu label={`Aktionen für ${item.name}`}>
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
          filterYear={year}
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
            backLabel="Trainingsgruppen"
            onBack={() => onSelectionChange(null, year)}
            title={group.name}
            actions={
              <div className="flex items-center gap-2">{groupMenu(group)}</div>
            }
          />
          {!!team.length && (
            <p className="text-sm text-ink-soft [overflow-wrap:anywhere]">
              {team
                .map(
                  (p) =>
                    trainerName(p) +
                    (group.leadTrainerId === p._id ? " (Leitung)" : ""),
                )
                .join(" · ")}
            </p>
          )}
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
                      : onWeekChange(group.id, week ?? entryWeek(year), i === 2)
                  }
                >
                  {label}
                </Button>
              );
            })}
          </nav>
          {week ? (
            <TrainingWeek
              groupName={group.name}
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
              onOpenWeek={(date) => onWeekChange(group.id, date, false)}
              groupId={group.id}
              filterYear={year}
              groupName={group.name}
              selectedPlanId={selectedPlanId}
              onSelectionChange={onPlanSelectionChange}
              planningWizard={planningWizard}
              planningWizardStep={planningWizardStep}
              onPlanningWizardChange={onPlanningWizardChange}
            />
          )}
          <details
            className="group"
            key={"members-" + group.id}
            open={
              (group.memberIds.length === 0 && !week && !planningWizard) ||
              undefined
            }
          >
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
                <Table aria-label={`Mitglieder von ${group.name}`}>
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
            onAdd={async (ids) => {
              await changeMembers({
                groupId: group.id as Id<"trainingGroups">,
                athleteIds: ids as Id<"athletes">[],
                add: true,
              });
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
                <YearPicker
                  year={year}
                  years={availableYears}
                  onChange={onYearChange}
                />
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
                          onClick={() => onSelectionChange(item.id, year)}
                          type="button"
                        >
                          {item.name}
                        </button>
                        {!item.years.length && (
                          <span className="ml-2 text-xs text-ink-soft">
                            Ohne Saison
                          </span>
                        )}
                      </TableHead>
                      <TableCell data-label="Athlet:innen">
                        {item.memberIds.length}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1">
                          {groupMenu(item)}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              onWeekChange(item.id, entryWeek(year), false)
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
              <p className="text-sm text-ink-soft">
                Keine Trainingsgruppen für {year}.
              </p>
            </ContentPanel>
          ) : null}
        </>
      )}
      {groupFormOpen && (
        <GroupDialog
          key={editing?.id ?? `new-${year}`}
          group={editing}
          onClose={() => setGroupFormOpen(false)}
          people={people ?? []}
          onSave={async (name, trainerIds, leadTrainerId, referenceVolume) => {
            const id = await saveGroup({
              referenceVolume,
              trainerIds,
              leadTrainerId,
              organizationId: organizationId as Id<"organizations">,
              ...(editing
                ? { groupId: editing.id as Id<"trainingGroups"> }
                : {}),
              name,
            });
            setGroupFormOpen(false);
            if (!editing) onSelectionChange(id, year);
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
              {deleteTarget?.name}. Die Normalwoche und alle Gruppenzuordnungen
              werden gelöscht. Athlet:innen bleiben erhalten.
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
  people,
  group,

  onClose,
  onSave,
}: {
  group: Group | null;
  people: Trainer[];

  onClose: () => void;
  onSave: (
    name: string,
    trainerIds: TrainerId[],
    leadTrainerId?: TrainerId,
    referenceVolume?: Reference | null,
  ) => Promise<void>;
}) {
  const [distance, setDistance] = useState(
    String(group?.referenceVolume?.distanceMeters ?? ""),
  );
  const [duration, setDuration] = useState(
    String(group?.referenceVolume?.durationMinutes ?? ""),
  );
  const [name, setName] = useState(group?.name ?? "");
  const [ids, select] = useState(group?.trainerIds ?? []);
  const [lead, setLead] = useState(group?.leadTrainerId);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) return setError("Name erforderlich.");
    if (saving) return;
    setSaving(true);
    try {
      const ref =
        distance || duration
          ? {
              distanceMeters: Number(distance),
              durationMinutes: Number(duration),
            }
          : null;
      if (ref && !validReference(ref))
        return setError(
          "Meter und Minuten gemeinsam angeben oder beide Felder leeren.",
        );
      await onSave(name.trim(), ids, lead, loadEnabled ? ref : undefined);
    } catch (err) {
      setError(
        String(err).includes("TRAINING_GROUP_EXISTS")
          ? "Dieser Gruppenname ist schon vergeben."
          : "Gruppe konnte nicht gespeichert werden.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        className="max-h-[92dvh] overflow-y-auto"
        aria-describedby={undefined}
      >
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
          {loadEnabled && (
            <details open={!!group?.referenceVolume} className="text-sm">
              <summary className="cursor-pointer font-bold">
                Referenzumfang
              </summary>
              <p className="my-2 text-ink-soft">
                Wie viele Meter schwimmt die Gruppe üblicherweise in einer
                regulären Einheit inklusive Ein- und Ausschwimmen, Technik und
                Hauptserien? Änderungen gelten auch für automatische Vorschläge
                früherer Wochen. Manuelle Meterziele bleiben erhalten.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  Meter
                  <Input
                    type="number"
                    min={1}
                    max={100000}
                    placeholder="z. B. 2000"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                  />
                </label>
                <label>
                  Minuten
                  <Input
                    type="number"
                    min={1}
                    max={1440}
                    placeholder="z. B. 45"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </label>
              </div>
            </details>
          )}
          {people.some((p) => !p.archived) && (
            <fieldset>
              <legend className="text-sm font-bold">Trainerteam</legend>
              <div className="mt-1 max-h-40 divide-y divide-ink/10 overflow-auto rounded-md border border-ink/15 px-3">
                {people
                  .filter((p) => !p.archived)
                  .map((p) => (
                    <label
                      key={p._id}
                      className="flex items-center gap-2 py-2 text-sm [overflow-wrap:anywhere]"
                    >
                      <Checkbox
                        checked={ids.includes(p._id)}
                        onCheckedChange={(checked) => {
                          select(
                            checked
                              ? [...ids, p._id]
                              : ids.filter((id) => id !== p._id),
                          );
                          if (checked && ids.length === 0) setLead(p._id);
                          if (!checked && lead === p._id) setLead(undefined);
                        }}
                      />
                      {trainerName(p)}
                    </label>
                  ))}
              </div>
            </fieldset>
          )}
          <TrainerSelect
            label="Gruppenleitung"
            people={people.filter((p) => ids.includes(p._id))}
            value={lead}
            change={setLead}
          />
          {error && (
            <p className="text-sm font-semibold text-destructive" role="alert">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              disabled={saving}
              onClick={onClose}
              type="button"
              variant="outline"
            >
              Abbrechen
            </Button>
            <Button type="submit" disabled={saving || !name.trim()}>
              {saving ? "Speichern …" : group ? "Speichern" : "Anlegen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

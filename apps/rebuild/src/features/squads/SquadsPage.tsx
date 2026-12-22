import { useState } from "react";
import {
  ArrowLeft,
  MoreHorizontal,
  Plus,
  Trash2,
  Trophy,
  UserPlus,
} from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Athlete } from "@/features/athletes/model";
import { AddSquadMembersDialog } from "./AddSquadMembersDialog";
import type { CompetitionSquad, SquadMembership } from "./model";
import { getSquadMembers } from "./squadState";
import { SquadFormDialog } from "./SquadFormDialog";

type Props = {
  organizationId: string;
  squads: CompetitionSquad[];
  athletes: Athlete[];
  memberships: SquadMembership[];
  onSaveSquad: (id: string, name: string, year: number) => boolean;
  onDeleteSquad: (id: string) => boolean;
  onAddMembers: (squadId: string, athleteIds: string[]) => boolean;
  onRemoveMembers: (squadId: string, athleteIds: string[]) => boolean;
  onOpenAthlete: (athleteId: string) => void;
};

export function SquadsPage({
  organizationId,
  squads,
  athletes,
  memberships,
  onSaveSquad,
  onDeleteSquad,
  onAddMembers,
  onRemoveMembers,
  onOpenAthlete,
}: Props) {
  const [selectedSquadId, setSelectedSquadId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSquad, setEditingSquad] = useState<CompetitionSquad>();
  const [deleteTarget, setDeleteTarget] = useState<CompetitionSquad>();
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [removeMembersOpen, setRemoveMembersOpen] = useState(false);
  const squad = squads.find(
    (item) =>
      item.id === selectedSquadId && item.organizationId === organizationId,
  );
  const members = squad
    ? getSquadMembers(memberships, athletes, organizationId, squad.id)
    : [];
  const memberIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.organizationId === organizationId &&
          membership.squadId === squad?.id,
      )
      .map((membership) => membership.athleteId),
  );
  const activeAthletes = athletes.filter(
    (athlete) => athlete.organizationId === organizationId && !athlete.archived,
  );
  const allMembersSelected =
    members.length > 0 &&
    members.every((member) => selectedMemberIds.includes(member.id));

  function startCreate() {
    setEditingSquad(undefined);
    setFormOpen(true);
  }

  function startEdit(target: CompetitionSquad) {
    setEditingSquad(target);
    setFormOpen(true);
  }

  function closeForm(open: boolean) {
    setFormOpen(open);
    if (!open) setEditingSquad(undefined);
  }

  function confirmDeleteSquad() {
    if (!deleteTarget) return;
    if (onDeleteSquad(deleteTarget.id) && selectedSquadId === deleteTarget.id)
      setSelectedSquadId(null);
    setDeleteTarget(undefined);
  }

  function confirmRemoveMembers() {
    if (!squad) return;
    if (onRemoveMembers(squad.id, selectedMemberIds)) setSelectedMemberIds([]);
    setRemoveMembersOpen(false);
  }

  return (
    <section className="mx-auto w-full max-w-5xl self-stretch">
      {squad ? (
        <>
          <div className="mb-6 flex items-center justify-between gap-3">
            <Button
              onClick={() => {
                setSelectedSquadId(null);
                setSelectedMemberIds([]);
              }}
              size="sm"
              variant="ghost"
            >
              <ArrowLeft aria-hidden="true" />
              Kader
            </Button>
            <div className="flex gap-2">
              <Button
                onClick={() => startEdit(squad)}
                size="sm"
                variant="secondary"
              >
                Bearbeiten
              </Button>
              <Button
                onClick={() => setDeleteTarget(squad)}
                size="sm"
                variant="outline"
              >
                <Trash2 aria-hidden="true" />
                Löschen
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                Wettkampfjahr {squad.year}
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-[-0.06em]">
                {squad.name}
              </h1>
            </div>
            <Button onClick={() => setAddMembersOpen(true)} size="sm">
              <UserPlus aria-hidden="true" />
              Athlet:innen hinzufügen
            </Button>
          </div>
          <div className="mt-6 flex min-h-11 items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">
              Mitglieder{" "}
              <span className="text-sm font-semibold text-ink-soft">
                {members.length}
              </span>
            </h2>
            {selectedMemberIds.length > 0 && (
              <div aria-live="polite" className="flex items-center gap-3">
                <span className="text-sm font-semibold">
                  {selectedMemberIds.length} ausgewählt
                </span>
                <Button
                  onClick={() => setRemoveMembersOpen(true)}
                  size="sm"
                  variant="destructive"
                >
                  <Trash2 aria-hidden="true" />
                  Aus Kader entfernen
                </Button>
              </div>
            )}
          </div>
          {members.length ? (
            <div className="mt-2 overflow-hidden rounded-lg border-2 border-ink bg-white">
              <Table aria-label={`Mitglieder von ${squad.name}`}>
                <TableHeader className="bg-lime/40">
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        aria-label={
                          allMembersSelected
                            ? "Auswahl aufheben"
                            : "Alle Mitglieder auswählen"
                        }
                        checked={allMembersSelected}
                        onCheckedChange={(checked) =>
                          setSelectedMemberIds(
                            checked ? members.map((member) => member.id) : [],
                          )
                        }
                      />
                    </TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Geburtsdatum
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <Checkbox
                          aria-label={`${member.name} auswählen`}
                          checked={selectedMemberIds.includes(member.id)}
                          onCheckedChange={(checked) =>
                            setSelectedMemberIds((current) =>
                              checked
                                ? [...current, member.id]
                                : current.filter((id) => id !== member.id),
                            )
                          }
                        />
                      </TableCell>
                      <TableHead scope="row">
                        <Button
                          className="h-auto min-h-0 p-0 font-bold text-ink underline decoration-transparent underline-offset-2 hover:decoration-current"
                          onClick={() => onOpenAthlete(member.id)}
                          size="sm"
                          variant="link"
                        >
                          {member.name}
                        </Button>
                      </TableHead>
                      <TableCell className="hidden tabular-nums sm:table-cell">
                        {member.dateOfBirth
                          ? new Intl.DateTimeFormat("de-DE").format(
                              new Date(`${member.dateOfBirth}T00:00:00`),
                            )
                          : "–"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="mt-3 rounded-lg border-2 border-dashed border-ink/35 bg-white px-5 py-8 text-center">
              <p className="font-semibold">Noch keine Mitglieder</p>
              <Button
                className="mt-3"
                onClick={() => setAddMembersOpen(true)}
                size="sm"
                variant="outline"
              >
                <UserPlus aria-hidden="true" />
                Athlet:innen hinzufügen
              </Button>
            </div>
          )}
          {addMembersOpen && (
            <AddSquadMembersDialog
              athletes={activeAthletes}
              existingIds={memberIds}
              onAdd={(athleteIds) => onAddMembers(squad.id, athleteIds)}
              onOpenChange={setAddMembersOpen}
              open={addMembersOpen}
            />
          )}
          <AlertDialog
            open={removeMembersOpen}
            onOpenChange={setRemoveMembersOpen}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Mitgliedschaften entfernen?</AlertDialogTitle>
                <AlertDialogDescription>
                  {selectedMemberIds.length} Athlet:innen werden aus „
                  {squad.name}“ entfernt. Ihre Profile und andere
                  Kaderzuordnungen bleiben bestehen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmRemoveMembers}
                  variant="destructive"
                >
                  Entfernen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-5">
            <div>
              <h1 className="text-3xl font-black tracking-[-0.06em]">Kader</h1>
              <p className="mt-1 text-sm font-medium text-ink-soft">
                Wettkämpfe und Startberechtigungen organisieren
              </p>
            </div>
            <Button onClick={startCreate}>
              <Plus aria-hidden="true" />
              Kader anlegen
            </Button>
          </div>
          {squads.length ? (
            <div className="mt-6 overflow-hidden rounded-lg border-2 border-ink bg-white">
              <Table aria-label="Kader">
                <TableHeader className="bg-lime/40">
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Jahr</TableHead>
                    <TableHead>Mitglieder</TableHead>
                    <TableHead>
                      <span className="sr-only">Aktionen</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {squads.map((item) => {
                    const count = memberships.filter(
                      (membership) =>
                        membership.organizationId === organizationId &&
                        membership.squadId === item.id,
                    ).length;
                    return (
                      <TableRow
                        className="cursor-pointer"
                        key={item.id}
                        onClick={() => setSelectedSquadId(item.id)}
                      >
                        <TableHead scope="row">
                          <Button
                            aria-label={`Details für ${item.name} öffnen`}
                            className="h-auto min-h-0 p-0 font-bold text-ink underline decoration-transparent underline-offset-2 hover:decoration-current"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedSquadId(item.id);
                            }}
                            size="sm"
                            variant="link"
                          >
                            <Trophy aria-hidden="true" className="size-4" />
                            {item.name}
                          </Button>
                        </TableHead>
                        <TableCell className="tabular-nums">
                          {item.year}
                        </TableCell>
                        <TableCell>{count}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-label={`Aktionen für ${item.name}`}
                                onClick={(event) => event.stopPropagation()}
                                size="icon-sm"
                                variant="ghost"
                              >
                                <MoreHorizontal aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onSelect={() => startEdit(item)}
                              >
                                Bearbeiten
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setDeleteTarget(item)}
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
            </div>
          ) : (
            <div className="mt-6 rounded-lg border-2 border-dashed border-ink/35 bg-white px-5 py-10 text-center">
              <p className="font-semibold">Keine Kader</p>
              <Button
                className="mt-3"
                onClick={startCreate}
                size="sm"
                variant="outline"
              >
                <Plus aria-hidden="true" />
                Kader anlegen
              </Button>
            </div>
          )}
        </>
      )}

      {formOpen && (
        <SquadFormDialog
          onOpenChange={closeForm}
          onSave={onSaveSquad}
          open={formOpen}
          squad={editingSquad}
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
            <AlertDialogTitle>Kader löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              „{deleteTarget?.name}“ und seine Mitgliedschaften werden gelöscht.
              Athlet:innenprofile und ihre Mitgliedschaften in anderen Kadern
              bleiben bestehen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(undefined)}>
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSquad}
              variant="destructive"
            >
              Kader löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

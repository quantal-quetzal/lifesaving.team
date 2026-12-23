import { useState } from "react";
import {
  Archive,
  ArchiveRestore,
  MoreHorizontal,
  Plus,
  Search,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import { Input } from "@/components/ui/input";
import {
  ContentPanel,
  PageHeader,
  PageLayout,
} from "@/components/layout/page-layout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AthleteFormDialog } from "./AthleteFormDialog";
import { searchAthletes } from "./athleteState";
import type { Athlete } from "./model";
import { toast } from "sonner";

type AthletesPageProps = {
  athletes: Athlete[];
  onSelectAthlete: (athleteId: string) => void;
  onSetArchived: (athleteId: string, archived: boolean) => boolean;
  onCreateAthlete: (
    name: string,
    dateOfBirth: string | null,
    gender: Athlete["gender"],
  ) => boolean;
};

const genderLabels: Record<Athlete["gender"], string> = {
  FEMALE: "Weiblich",
  MALE: "Männlich",
  OTHER: "Divers",
  UNKNOWN: "Keine Angabe",
};

export function AthletesPage({
  athletes,
  onSelectAthlete,
  onSetArchived,
  onCreateAthlete,
}: AthletesPageProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Athlete>();
  const archivedCount = athletes.filter(({ archived }) => archived).length;
  const visibleAthletes = athletes.filter(
    ({ archived }) => archived === showArchived,
  );
  const filteredAthletes = searchAthletes(visibleAthletes, query);

  return (
    <PageLayout>
      <PageHeader
        actions={
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Weitere Athlet:innenaktionen"
                  size="sm"
                  variant="outline"
                >
                  <MoreHorizontal aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onSelect={() => {
                    setShowArchived((current) => !current);
                    setQuery("");
                  }}
                >
                  {showArchived
                    ? "Aktive Athlet:innen anzeigen"
                    : `Archivierte anzeigen${archivedCount ? ` (${archivedCount})` : ""}`}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {visibleAthletes.length > 0 && (
              <>
                <Button
                  aria-expanded={searchOpen}
                  aria-label={
                    searchOpen ? "Suche schließen" : "Athlet:innen suchen"
                  }
                  onClick={() => {
                    setSearchOpen((open) => !open);
                    if (searchOpen) setQuery("");
                  }}
                  size="sm"
                  title={searchOpen ? "Suche schließen" : "Suchen"}
                  variant="outline"
                >
                  <Search aria-hidden="true" />
                </Button>
                {searchOpen && (
                  <Input
                    aria-label="Athlet:innen suchen"
                    autoComplete="off"
                    autoFocus
                    className="h-10 w-48 sm:w-56"
                    id="athlete-search"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Name suchen"
                    type="search"
                    value={query}
                  />
                )}
              </>
            )}
            <Button onClick={() => setCreateOpen(true)} size="sm">
              <Plus aria-hidden="true" />
              Athlet:in anlegen
            </Button>
          </div>
        }
        title={showArchived ? "Archivierte Athlet:innen" : "Athlet:innen"}
      />
      {filteredAthletes.length === 0 ? (
        <ContentPanel className="max-w-3xl">
          <p className="text-sm font-medium text-ink-soft">
            {visibleAthletes.length === 0
              ? showArchived
                ? "Keine archivierten Athlet:innen"
                : "Keine Athlet:innen"
              : "Keine Treffer"}
          </p>
        </ContentPanel>
      ) : (
        <ContentPanel padded={false}>
          <Table aria-label="Athlet:innen">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Geburtsdatum</TableHead>
                <TableHead>Geschlecht</TableHead>
                <TableHead>
                  <span className="sr-only">Aktionen</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAthletes.map((athlete) => (
                <TableRow
                  className="cursor-pointer"
                  key={athlete.id}
                  onClick={() => onSelectAthlete(athlete.id)}
                >
                  <TableHead className="font-bold" scope="row">
                    <Button
                      aria-label={`Details für ${athlete.name} öffnen`}
                      className="h-auto min-h-0 p-0 font-bold text-ink underline decoration-transparent underline-offset-2 hover:decoration-current"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectAthlete(athlete.id);
                      }}
                      size="sm"
                      variant="link"
                    >
                      {athlete.name}
                    </Button>
                  </TableHead>
                  <TableCell className="tabular-nums">
                    {athlete.dateOfBirth
                      ? new Intl.DateTimeFormat("de-DE").format(
                          new Date(`${athlete.dateOfBirth}T00:00:00`),
                        )
                      : "–"}
                  </TableCell>
                  <TableCell>{genderLabels[athlete.gender]}</TableCell>
                  <TableCell>
                    <RowActionsMenu label={`Aktionen für ${athlete.name}`}>
                      {showArchived ? (
                        <DropdownMenuItem
                          onSelect={() => {
                            if (onSetArchived(athlete.id, false)) {
                              toast.success("Athlet:in wiederhergestellt");
                            } else {
                              toast.error(
                                "Athlet:in konnte nicht wiederhergestellt werden",
                              );
                            }
                          }}
                        >
                          <ArchiveRestore aria-hidden="true" />
                          Wiederherstellen
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onSelect={() => setArchiveTarget(athlete)}
                        >
                          <Archive aria-hidden="true" />
                          Archivieren
                        </DropdownMenuItem>
                      )}
                    </RowActionsMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ContentPanel>
      )}
      <AthleteFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSave={onCreateAthlete}
      />
      <AlertDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Athlet:in archivieren?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget?.name} bleibt erhalten, wird aus aktiven Kadern
              ausgeblendet und kann jederzeit wiederhergestellt werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setArchiveTarget(undefined)}>
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (archiveTarget && !onSetArchived(archiveTarget.id, true)) {
                  toast.error("Athlet:in konnte nicht archiviert werden");
                } else if (archiveTarget) {
                  toast.success("Athlet:in archiviert");
                }
                setArchiveTarget(undefined);
              }}
            >
              Archivieren
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageLayout>
  );
}

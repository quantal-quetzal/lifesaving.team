import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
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

type AthletesPageProps = {
  athletes: Athlete[];
  onSelectAthlete: (athleteId: string) => void;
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
  onCreateAthlete,
}: AthletesPageProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const filteredAthletes = searchAthletes(athletes, query);

  return (
    <PageLayout>
      <PageHeader
        actions={
          <div className="flex items-center gap-2">
            {athletes.length > 0 && (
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
        title="Athlet:innen"
      />
      {filteredAthletes.length === 0 ? (
        <ContentPanel className="max-w-3xl">
          <p className="text-sm font-medium text-ink-soft">
            {athletes.length === 0 ? "Keine Athlet:innen" : "Keine Treffer"}
          </p>
        </ContentPanel>
      ) : (
        <ContentPanel className="max-w-5xl" padded={false}>
          <Table aria-label="Athlet:innen" className="text-left">
            <TableHeader className="border-b-2 border-ink bg-lime/50 text-xs uppercase tracking-wide">
              <TableRow className="hover:bg-transparent">
                <TableHead>Name</TableHead>
                <TableHead>Geburtsdatum</TableHead>
                <TableHead>Geschlecht</TableHead>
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
    </PageLayout>
  );
}

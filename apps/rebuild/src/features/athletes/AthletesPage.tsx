import { useState } from "react";
import { Plus } from "lucide-react";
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
  const filteredAthletes = searchAthletes(athletes, query);

  return (
    <PageLayout className="space-y-6">
      <PageHeader
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden="true" />
            Athlet:in anlegen
          </Button>
        }
        title="Athlet:innen"
      />
      <div>
        {athletes.length > 0 && (
          <div className="w-full max-w-sm">
            <label
              className="mb-2 block text-sm font-bold"
              htmlFor="athlete-search"
            >
              Suchen
            </label>
            <Input
              autoComplete="off"
              id="athlete-search"
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              value={query}
            />
          </div>
        )}
      </div>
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

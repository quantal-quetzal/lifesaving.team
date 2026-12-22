import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateAthleteDialog } from "./CreateAthleteDialog";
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
    <section className="mx-auto w-full max-w-5xl self-stretch">
      <div className="border-b-2 border-ink pb-5">
        <h1 className="text-3xl font-black tracking-[-0.06em]">Athlet:innen</h1>
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        {athletes.length > 0 && (
          <div className="min-w-48 max-w-sm flex-1">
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
        <Button className="sm:ml-auto" onClick={() => setCreateOpen(true)}>
          <Plus aria-hidden="true" />
          Athlet:in anlegen
        </Button>
      </div>
      {filteredAthletes.length === 0 ? (
        <p className="py-10 text-sm font-medium text-ink-soft">
          {athletes.length === 0 ? "Keine Athlet:innen" : "Keine Treffer"}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-lg border-2 border-ink bg-white">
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
        </div>
      )}
      <CreateAthleteDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={onCreateAthlete}
      />
    </section>
  );
}

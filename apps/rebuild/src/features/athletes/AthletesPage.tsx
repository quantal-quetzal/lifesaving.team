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

export function AthletesPage({ athletes, onCreateAthlete }: AthletesPageProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filteredAthletes = searchAthletes(athletes, query);

  return (
    <section className="mx-auto w-full max-w-5xl self-stretch">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-5">
        <h1 className="text-3xl font-black tracking-[-0.06em]">Athlet:innen</h1>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus aria-hidden="true" />
          Athlet:in anlegen
        </Button>
      </div>
      {athletes.length > 0 && (
        <div className="mt-5 max-w-sm">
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
                <TableRow key={athlete.id}>
                  <TableHead className="font-bold" scope="row">
                    {athlete.name}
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

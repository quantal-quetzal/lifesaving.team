import type { Athlete } from "./model";

export function searchAthletes(athletes: Athlete[], query: string): Athlete[] {
  const search = query.trim().toLocaleLowerCase("de");
  if (!search) return athletes;

  return athletes.filter((athlete) =>
    athlete.name.toLocaleLowerCase("de").includes(search),
  );
}

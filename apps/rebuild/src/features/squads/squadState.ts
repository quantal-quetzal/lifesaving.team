import type { Athlete } from "@/features/athletes/model";
import type { CompetitionSquad, SquadMembership } from "./model";

export function getOrganizationSquads(
  squads: CompetitionSquad[],
  organizationId: string | null,
): CompetitionSquad[] {
  if (!organizationId) return [];
  return squads
    .filter((squad) => squad.organizationId === organizationId)
    .sort(
      (left, right) =>
        right.year - left.year || left.name.localeCompare(right.name, "de"),
    );
}

export function getSquadMembers(
  memberships: SquadMembership[],
  athletes: Athlete[],
  organizationId: string | null,
  squadId: string,
): Athlete[] {
  if (!organizationId) return [];
  const memberIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.organizationId === organizationId &&
          membership.squadId === squadId,
      )
      .map((membership) => membership.athleteId),
  );
  return athletes
    .filter(
      (athlete) =>
        athlete.organizationId === organizationId && memberIds.has(athlete.id),
    )
    .sort((left, right) => left.name.localeCompare(right.name, "de"));
}

export function saveDemoSquad(
  squads: CompetitionSquad[],
  organizationId: string,
  id: string,
  rawName: string,
  year: number,
): CompetitionSquad[] | null {
  const name = rawName.trim();
  if (!organizationId || !id || !name || name.length > 255) return null;
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return null;
  const existing = squads.find((squad) => squad.id === id);
  if (existing && existing.organizationId !== organizationId) return null;
  if (!existing && squads.some((squad) => squad.id === id)) return null;
  const nextSquad = { id, organizationId, name, year };
  return existing
    ? squads.map((squad) => (squad.id === id ? nextSquad : squad))
    : [...squads, nextSquad];
}

export function deleteDemoSquad(
  squads: CompetitionSquad[],
  memberships: SquadMembership[],
  organizationId: string,
  squadId: string,
): { squads: CompetitionSquad[]; memberships: SquadMembership[] } | null {
  const exists = squads.some(
    (squad) => squad.id === squadId && squad.organizationId === organizationId,
  );
  if (!exists) return null;
  return {
    squads: squads.filter((squad) => squad.id !== squadId),
    memberships: memberships.filter(
      (membership) =>
        !(
          membership.organizationId === organizationId &&
          membership.squadId === squadId
        ),
    ),
  };
}

export function addDemoSquadMembers(
  memberships: SquadMembership[],
  squads: CompetitionSquad[],
  athletes: Athlete[],
  organizationId: string,
  squadId: string,
  athleteIds: string[],
): SquadMembership[] | null {
  if (
    !squads.some(
      (squad) =>
        squad.id === squadId && squad.organizationId === organizationId,
    )
  )
    return null;
  const validAthleteIds = new Set(
    athletes
      .filter(
        (athlete) =>
          athlete.organizationId === organizationId && !athlete.archived,
      )
      .map((athlete) => athlete.id),
  );
  if (athleteIds.some((athleteId) => !validAthleteIds.has(athleteId)))
    return null;
  const existingIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.organizationId === organizationId &&
          membership.squadId === squadId,
      )
      .map((membership) => membership.athleteId),
  );
  const additions = [...new Set(athleteIds)]
    .filter((athleteId) => !existingIds.has(athleteId))
    .map((athleteId) => ({ organizationId, squadId, athleteId }));
  return [...memberships, ...additions];
}

export function removeDemoSquadMembers(
  memberships: SquadMembership[],
  squads: CompetitionSquad[],
  organizationId: string,
  squadId: string,
  athleteIds: string[],
): SquadMembership[] | null {
  if (
    !squads.some(
      (squad) =>
        squad.id === squadId && squad.organizationId === organizationId,
    )
  )
    return null;
  const memberIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.organizationId === organizationId &&
          membership.squadId === squadId,
      )
      .map((membership) => membership.athleteId),
  );
  if (athleteIds.some((athleteId) => !memberIds.has(athleteId))) return null;
  const removalIds = new Set(athleteIds);
  return memberships.filter(
    (membership) =>
      !(
        membership.organizationId === organizationId &&
        membership.squadId === squadId &&
        removalIds.has(membership.athleteId)
      ),
  );
}

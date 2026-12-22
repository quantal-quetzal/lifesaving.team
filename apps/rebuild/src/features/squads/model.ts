export type CompetitionSquad = {
  id: string;
  organizationId: string;
  name: string;
  year: number;
};

export type SquadMembership = {
  organizationId: string;
  squadId: string;
  athleteId: string;
};

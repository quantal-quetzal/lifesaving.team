export type WorkspaceRouteState =
  | { section: "overview" }
  | { section: "organization" }
  | {
      section: "athletes";
      athleteId?: string;
      from?: "athletes" | "squads";
      squadId?: string;
      year?: number;
    }
  | { section: "squads"; squadId?: string; year: number }
  | {
      section: "training";
      groupId?: string;
      year: number;
      planId?: string;
      week?: string;
      normal?: boolean;
      wizard?: "periodization";
      wizardStep?: "setup" | "review";
    };

export function parseYear(search: Record<string, unknown>, fallback: number) {
  const year = Number(search.year);
  return Number.isInteger(year) && year >= 1900 && year <= 2200
    ? year
    : fallback;
}

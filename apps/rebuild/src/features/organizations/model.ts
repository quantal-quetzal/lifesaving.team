export type MembershipRole = "OWNER" | "ADMIN" | "COACH";

export const landesverbaende = [
  "Baden",
  "Bayern",
  "Berlin",
  "Brandenburg",
  "Bremen",
  "Hamburg",
  "Hessen",
  "Niedersachsen",
  "Nordrhein",
  "Rheinland-Pfalz",
  "Saar",
  "Sachsen",
  "Sachsen-Anhalt",
  "Schleswig-Holstein",
  "Thüringen",
  "Westfalen",
  "Württemberg",
] as const;

export type Landesverband = (typeof landesverbaende)[number];

export type Organization = {
  id: string;
  name: string;
  isPersonal: boolean;
  landesverband: Landesverband;
  bezirk: string;
  gliederung: string;
};

export type OrganizationAccess = {
  organization: Organization;
  membership: {
    organizationId: string;
    role: MembershipRole;
  };
};

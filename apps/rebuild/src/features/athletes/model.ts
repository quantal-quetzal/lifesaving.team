export type AthleteGender = "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";

export type Athlete = {
  id: string;
  organizationId: string;
  name: string;
  dateOfBirth: string | null;
  gender: AthleteGender;
  archived: boolean;
};

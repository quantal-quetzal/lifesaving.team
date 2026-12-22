export type AthleteGender = "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";

export type AthleteAddress = {
  addressLine1: string;
  addressLine2: string;
  zipCode: string;
  city: string;
  country: string;
};

export type Athlete = {
  id: string;
  organizationId: string;
  name: string;
  dateOfBirth: string | null;
  gender: AthleteGender;
  address: AthleteAddress | null;
  organizationEntryDate: string | null;
  archived: boolean;
};

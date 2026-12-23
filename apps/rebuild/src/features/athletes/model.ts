export type AthleteGender = "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";

export const certificateTypes = [
  "Seepferdchen",
  "DSA Bronze",
  "DSA Silber",
  "DSA Gold",
  "DRSA Bronze",
  "DRSA Silber",
  "DRSA Gold",
  "DRSA Silber Kombi",
  "DRSA Gold Kombi",
] as const;

export type CertificateType = (typeof certificateTypes)[number];

export type CertificateExaminer = {
  id: string;
  organizationId: string;
  name: string;
  licenseNumber: string;
};

export type AthleteCertificate = {
  id: string;
  organizationId: string;
  athleteId: string;
  type: CertificateType;
  date: string;
  examLocation: string;
  examinerId: string | null;
};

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
  passportPhotoUrl: string | null;
  passportPhotoStorageId?: string | null;
  passportPhotoMimeType: "image/jpeg" | "image/png" | null;
  archived: boolean;
};

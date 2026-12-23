export type HealthDeclarationMimeType =
  | "application/pdf"
  | "image/jpeg"
  | "image/png";

export type AthleteHealthDeclaration = {
  id: string;
  organizationId: string;
  athleteId: string;
  signedAt: string;
  fileUrl: string;
  fileName: string;
  mimeType: HealthDeclarationMimeType;
};

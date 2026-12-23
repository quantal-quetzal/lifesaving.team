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
  storageId?: string;
  fileName: string;
  mimeType: HealthDeclarationMimeType;
};

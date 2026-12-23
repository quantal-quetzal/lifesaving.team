import type { Athlete } from "./model";
import type {
  AthleteHealthDeclaration,
  HealthDeclarationMimeType,
} from "./healthDeclarationModel";
import { getCurrentLocalDate } from "./dateInput";

export function getAthleteHealthDeclarations(
  declarations: AthleteHealthDeclaration[],
  organizationId: string,
  athleteId: string,
): AthleteHealthDeclaration[] {
  return declarations
    .filter(
      (declaration) =>
        declaration.organizationId === organizationId &&
        declaration.athleteId === athleteId,
    )
    .sort((left, right) => right.signedAt.localeCompare(left.signedAt));
}

export function getValidHealthDeclaration(
  declarations: AthleteHealthDeclaration[],
  organizationId: string,
  athleteId: string,
  competitionYear: number,
): AthleteHealthDeclaration | null {
  if (!Number.isInteger(competitionYear)) return null;
  return (
    getAthleteHealthDeclarations(declarations, organizationId, athleteId).find(
      (declaration) =>
        isHealthDeclarationValidForYear(declaration.signedAt, competitionYear),
    ) ?? null
  );
}

export function isHealthDeclarationValidForYear(
  signedAt: string,
  competitionYear: number,
): boolean {
  return (
    Number.isInteger(competitionYear) &&
    signedAt > `${competitionYear - 2}-12-31`
  );
}

export function getHealthDeclarationValidUntil(signedAt: string): string {
  const year = Number(signedAt.slice(0, 4));
  return `${year + 1}-12-31`;
}

export function saveDemoHealthDeclaration(
  declarations: AthleteHealthDeclaration[],
  athletes: Athlete[],
  organizationId: string,
  athleteId: string,
  id: string,
  signedAt: string,
  fileUrl: string,
  fileName: string,
  mimeType: HealthDeclarationMimeType,
): AthleteHealthDeclaration[] | null {
  if (
    !id ||
    !organizationId ||
    !isValidDate(signedAt) ||
    !fileUrl.startsWith("blob:") ||
    !fileName.trim() ||
    fileName.length > 255 ||
    !isSupportedMimeType(mimeType)
  ) {
    return null;
  }
  if (
    !athletes.some(
      (athlete) =>
        athlete.id === athleteId && athlete.organizationId === organizationId,
    )
  ) {
    return null;
  }

  const existing = declarations.find((declaration) => declaration.id === id);
  if (existing && existing.organizationId !== organizationId) return null;
  if (existing && existing.athleteId !== athleteId) return null;
  if (!existing && declarations.some((declaration) => declaration.id === id))
    return null;

  const nextDeclaration: AthleteHealthDeclaration = {
    id,
    organizationId,
    athleteId,
    signedAt,
    fileUrl,
    fileName: fileName.trim(),
    mimeType,
  };
  return existing
    ? declarations.map((declaration) =>
        declaration.id === id ? nextDeclaration : declaration,
      )
    : [...declarations, nextDeclaration];
}

export function deleteDemoHealthDeclaration(
  declarations: AthleteHealthDeclaration[],
  organizationId: string,
  athleteId: string,
  declarationId: string,
): AthleteHealthDeclaration[] | null {
  const exists = declarations.some(
    (declaration) =>
      declaration.id === declarationId &&
      declaration.organizationId === organizationId &&
      declaration.athleteId === athleteId,
  );
  if (!exists) return null;
  return declarations.filter((declaration) => declaration.id !== declarationId);
}

function isSupportedMimeType(
  value: string,
): value is HealthDeclarationMimeType {
  return ["application/pdf", "image/jpeg", "image/png"].includes(value);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > getCurrentLocalDate())
    return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

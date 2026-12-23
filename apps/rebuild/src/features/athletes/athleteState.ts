import type { Athlete, AthleteAddress, AthleteGender } from "./model";
import { getCurrentLocalDate } from "./dateInput";

export function getOrganizationAthletes(
  athletes: Athlete[],
  organizationId: string | null,
  includeArchived = false,
): Athlete[] {
  if (!organizationId) return [];

  return athletes
    .filter(
      (athlete) =>
        athlete.organizationId === organizationId &&
        (includeArchived || !athlete.archived),
    )
    .sort((left, right) => left.name.localeCompare(right.name, "de"));
}

export function setDemoAthleteArchived(
  athletes: Athlete[],
  organizationId: string,
  athleteId: string,
  archived: boolean,
): Athlete[] | null {
  if (!organizationId || typeof archived !== "boolean") return null;
  const athlete = athletes.find(
    (candidate) =>
      candidate.id === athleteId && candidate.organizationId === organizationId,
  );
  if (!athlete) return null;
  if (athlete.archived === archived) return athletes;

  return athletes.map((candidate) =>
    candidate.id === athleteId && candidate.organizationId === organizationId
      ? { ...candidate, archived }
      : candidate,
  );
}

export function searchAthletes(athletes: Athlete[], query: string): Athlete[] {
  const search = query.trim().toLocaleLowerCase("de");
  if (!search) return athletes;

  return athletes.filter((athlete) =>
    athlete.name.toLocaleLowerCase("de").includes(search),
  );
}

export function addDemoAthlete(
  athletes: Athlete[],
  organizationId: string,
  rawName: string,
  dateOfBirth: string | null,
  gender: AthleteGender,
  id: string,
): Athlete[] | null {
  const name = rawName.trim();
  if (!organizationId || !id || !name || name.length > 255) return null;
  if (athletes.some((athlete) => athlete.id === id)) return null;
  if (dateOfBirth && !isValidDate(dateOfBirth)) return null;
  if (!isGender(gender)) return null;

  return [
    ...athletes,
    {
      id,
      organizationId,
      name,
      dateOfBirth,
      gender,
      address: null,
      organizationEntryDate: null,
      passportPhotoUrl: null,
      passportPhotoMimeType: null,
      archived: false,
    },
  ];
}

export function updateDemoAthletePhoto(
  athletes: Athlete[],
  organizationId: string,
  athleteId: string,
  photoUrl: string | null,
  mimeType: "image/jpeg" | "image/png" | null,
): Athlete[] | null {
  const athleteExists = athletes.some(
    (athlete) =>
      athlete.id === athleteId && athlete.organizationId === organizationId,
  );
  if (!athleteExists || (photoUrl === null) !== (mimeType === null))
    return null;
  if (photoUrl !== null && (!photoUrl.startsWith("blob:") || !photoUrl.trim()))
    return null;

  return athletes.map((athlete) =>
    athlete.id === athleteId && athlete.organizationId === organizationId
      ? {
          ...athlete,
          passportPhotoUrl: photoUrl,
          passportPhotoMimeType: mimeType,
        }
      : athlete,
  );
}

export function updateDemoAthlete(
  athletes: Athlete[],
  organizationId: string,
  athleteId: string,
  rawName: string,
  dateOfBirth: string | null,
  gender: AthleteGender,
  address: AthleteAddress | null,
  organizationEntryDate: string | null,
): Athlete[] | null {
  const name = rawName.trim();
  const athleteExists = athletes.some(
    (athlete) =>
      athlete.id === athleteId && athlete.organizationId === organizationId,
  );

  if (!athleteExists || !name || name.length > 255) return null;
  if (dateOfBirth && !isValidDate(dateOfBirth)) return null;
  if (organizationEntryDate && !isValidDate(organizationEntryDate)) return null;
  if (!isGender(gender)) return null;

  return athletes.map((athlete) =>
    athlete.id === athleteId && athlete.organizationId === organizationId
      ? {
          ...athlete,
          name,
          dateOfBirth,
          gender,
          address,
          organizationEntryDate,
        }
      : athlete,
  );
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().slice(0, 10) === value &&
    value <= getCurrentLocalDate()
  );
}

function isGender(value: string): value is AthleteGender {
  return ["MALE", "FEMALE", "OTHER", "UNKNOWN"].includes(value);
}

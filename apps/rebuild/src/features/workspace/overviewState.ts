import type { Athlete, AthleteCertificate } from "../athletes/model";
import { findStartAuthorizationCertificate } from "../athletes/startAuthorization";
import { isCalendarDate } from "../athletes/dateInput";
import type { CompetitionSquad, SquadMembership } from "../squads/model";

const OVERVIEW_LIST_LIMIT = 6;
const BIRTHDAY_WINDOW_DAYS = 30;

export type UpcomingBirthday = {
  athlete: Athlete;
  occurrence: string;
  age: number;
};

export type BadgeRenewal = {
  athlete: Athlete;
  year: number;
  missingBirthDate: boolean;
};

export function getUpcomingBirthdays(
  athletes: Athlete[],
  organizationId: string,
  today: string,
): UpcomingBirthday[] {
  const todayDate = parsePlainDate(today);
  if (!todayDate) return [];

  return athletes
    .filter(
      (athlete) =>
        athlete.organizationId === organizationId &&
        !athlete.archived &&
        athlete.dateOfBirth !== null,
    )
    .flatMap((athlete) => {
      const birthDate = parsePlainDate(athlete.dateOfBirth!);
      if (!birthDate || compareDates(birthDate, todayDate) > 0) return [];

      const thisYearBirthday = birthdayInYear(birthDate, todayDate.year);
      const occurrence =
        compareDates(thisYearBirthday, todayDate) < 0
          ? birthdayInYear(birthDate, todayDate.year + 1)
          : thisYearBirthday;
      const daysUntil = daysBetween(todayDate, occurrence);
      if (daysUntil > BIRTHDAY_WINDOW_DAYS) return [];

      return [{
        athlete,
        occurrence: formatPlainDate(occurrence),
        age: occurrence.year - birthDate.year,
      }];
    })
    .sort((left, right) => left.occurrence.localeCompare(right.occurrence))
    .slice(0, OVERVIEW_LIST_LIMIT);
}

export function getBadgeRenewals(
  athletes: Athlete[],
  certificates: AthleteCertificate[],
  squads: CompetitionSquad[],
  memberships: SquadMembership[],
  organizationId: string,
  today: string,
): BadgeRenewal[] {
  const currentDate = parsePlainDate(today);
  if (!currentDate) return [];

  const firstSquadYear = currentDate.month < 7 ? currentDate.year - 1 : currentDate.year;
  const lastSquadYear = currentDate.month < 7 ? currentDate.year : currentDate.year + 1;
  const relevantSquadIds = new Set(
    squads
      .filter(
        (squad) =>
          squad.organizationId === organizationId &&
          squad.year >= firstSquadYear &&
          squad.year <= lastSquadYear,
      )
      .map(({ id }) => id),
  );
  const relevantAthleteIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.organizationId === organizationId &&
          relevantSquadIds.has(membership.squadId),
      )
      .map(({ athleteId }) => athleteId),
  );
  const authorizationYears =
    currentDate.month < 7
      ? [currentDate.year]
      : [currentDate.year, currentDate.year + 1];
  const certificatesByAthlete = new Map<string, AthleteCertificate[]>();
  for (const certificate of certificates) {
    if (certificate.organizationId !== organizationId) continue;
    const athleteCertificates = certificatesByAthlete.get(certificate.athleteId) ?? [];
    athleteCertificates.push(certificate);
    certificatesByAthlete.set(certificate.athleteId, athleteCertificates);
  }

  return athletes
    .filter(
      (athlete) =>
        athlete.organizationId === organizationId &&
        !athlete.archived &&
        relevantAthleteIds.has(athlete.id),
    )
    .flatMap((athlete) => {
      if (!athlete.dateOfBirth) {
        return [{ athlete, year: currentDate.year, missingBirthDate: true }];
      }

      const athleteCertificates = certificatesByAthlete.get(athlete.id) ?? [];
      const missingYear = authorizationYears.find(
        (year) =>
          !findStartAuthorizationCertificate(
            athlete.dateOfBirth,
            athleteCertificates,
            `${year}-12-31`,
          ),
      );
      return missingYear === undefined
        ? []
        : [{ athlete, year: missingYear, missingBirthDate: false }];
    })
    .sort((left, right) => left.athlete.name.localeCompare(right.athlete.name, "de"))
    .slice(0, OVERVIEW_LIST_LIMIT);
}

function parsePlainDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match || !isCalendarDate(value)) return null;
  const [, yearText, monthText, dayText] = match;
  return { year: Number(yearText), month: Number(monthText), day: Number(dayText) };
}

function birthdayInYear(
  birthDate: { month: number; day: number },
  year: number,
): { year: number; month: number; day: number } {
  const month = birthDate.month;
  const day = month === 2 && birthDate.day === 29 && !isLeapYear(year) ? 28 : birthDate.day;
  return { year, month, day };
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysBetween(
  start: { year: number; month: number; day: number },
  end: { year: number; month: number; day: number },
): number {
  return (
    Date.UTC(end.year, end.month - 1, end.day) -
    Date.UTC(start.year, start.month - 1, start.day)
  ) / 86_400_000;
}

function compareDates(
  left: { year: number; month: number; day: number },
  right: { year: number; month: number; day: number },
): number {
  return (
    left.year - right.year ||
    left.month - right.month ||
    left.day - right.day
  );
}

function formatPlainDate(date: { year: number; month: number; day: number }): string {
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

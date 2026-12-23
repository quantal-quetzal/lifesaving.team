import type {
  Athlete,
  AthleteAddress,
  AthleteCertificate,
  CertificateType,
} from "./model";

const combinedDrsaTypes = ["DRSA Silber Kombi", "DRSA Gold Kombi"] as const;

export type StartAuthorizationCertificate = {
  certificate: AthleteCertificate;
  combinedExercise: AthleteCertificate | null;
};

export type StartAuthorizationProfileChecks = {
  addressComplete: boolean;
  organizationEntryDateSet: boolean;
};

export function getMissingStartAuthorizationData(
  athlete: Athlete,
  qualifyingCertificate: StartAuthorizationCertificate | null,
): string[] {
  const profileChecks = getStartAuthorizationProfileChecks(
    athlete.address,
    athlete.organizationEntryDate,
  );
  const missing: string[] = [];
  if (!athlete.dateOfBirth) missing.push("Geburtsdatum");
  if (!profileChecks.addressComplete) missing.push("vollständige Adresse");
  if (!profileChecks.organizationEntryDateSet) missing.push("Eintrittsdatum");
  if (!qualifyingCertificate) missing.push("gültiges Abzeichen");
  return missing;
}

export function getStartAuthorizationProfileChecks(
  address: AthleteAddress | null,
  organizationEntryDate: string | null,
): StartAuthorizationProfileChecks {
  return {
    addressComplete: Boolean(
      address?.addressLine1.trim() &&
        address.zipCode.trim() &&
        address.city.trim(),
    ),
    organizationEntryDateSet: Boolean(organizationEntryDate),
  };
}

export function getRequiredCertificateTypes(
  dateOfBirth: string | null,
  validAt: string,
): CertificateType[] {
  if (!dateOfBirth) return [];
  const birthDate = parseDate(dateOfBirth);
  const referenceDate = parseDate(validAt);
  if (!birthDate || !referenceDate || referenceDate < birthDate) return [];

  const age = getAgeOn(birthDate, referenceDate);
  if (age < 10) return ["DSA Silber", "DSA Gold"];
  if (age <= 12) return ["DSA Gold", "DRSA Bronze"];
  if (age <= 15) return ["DRSA Bronze", "DRSA Silber"];
  if (age <= 49) return ["DRSA Silber", "DRSA Gold"];
  return ["DRSA Bronze", "DRSA Silber", "DRSA Gold"];
}

export function findStartAuthorizationCertificate(
  dateOfBirth: string | null,
  certificates: AthleteCertificate[],
  validAt: string,
): StartAuthorizationCertificate | null {
  const required = getRequiredCertificateTypes(dateOfBirth, validAt);
  const birthDate = dateOfBirth ? parseDate(dateOfBirth) : null;
  const referenceDate = parseDate(validAt);
  if (!required.length || !birthDate || !referenceDate) return null;

  const newestFirst = [...certificates].sort((left, right) =>
    right.date.localeCompare(left.date),
  );
  const age = getAgeOn(birthDate, referenceDate);

  for (const type of required) {
    if (age <= 49 && (type === "DRSA Silber" || type === "DRSA Gold")) {
      const recent = newestFirst.find(
        (certificate) =>
          certificate.type === type &&
          isWithinMonths(certificate.date, validAt, 12),
      );
      if (recent) return { certificate: recent, combinedExercise: null };

      const withinThreeYears = newestFirst.find(
        (certificate) =>
          certificate.type === type &&
          isWithinMonths(certificate.date, validAt, 36),
      );
      if (!withinThreeYears) continue;

      const combinedExercise = newestFirst.find(
        (certificate) =>
          combinedDrsaTypes.includes(
            certificate.type as (typeof combinedDrsaTypes)[number],
          ) && isWithinMonths(certificate.date, validAt, 12),
      );
      return combinedExercise
        ? { certificate: withinThreeYears, combinedExercise }
        : null;
    }

    const certificate = newestFirst.find(
      (candidate) => candidate.type === type,
    );
    if (certificate) return { certificate, combinedExercise: null };
  }

  return null;
}

function getAgeOn(birthDate: Date, referenceDate: Date): number {
  const calendarYears = referenceDate.getUTCFullYear() - birthDate.getUTCFullYear();
  const hasHadBirthdayThisYear =
    referenceDate.getUTCMonth() > birthDate.getUTCMonth() ||
    (referenceDate.getUTCMonth() === birthDate.getUTCMonth() &&
      referenceDate.getUTCDate() >= birthDate.getUTCDate());
  return calendarYears - Number(!hasHadBirthdayThisYear);
}

function isWithinMonths(
  certificateDate: string,
  validAt: string,
  months: number,
): boolean {
  const date = parseDate(certificateDate);
  const referenceDate = parseDate(validAt);
  if (!date || !referenceDate || date > referenceDate) return false;
  const calendarMonths =
    (referenceDate.getUTCFullYear() - date.getUTCFullYear()) * 12 +
    referenceDate.getUTCMonth() -
    date.getUTCMonth();
  const completedMonths =
    addCalendarMonths(date, calendarMonths) > referenceDate
      ? calendarMonths - 1
      : calendarMonths;
  return completedMonths <= months;
}

function addCalendarMonths(date: Date, months: number): Date {
  const absoluteMonth = date.getUTCFullYear() * 12 + date.getUTCMonth() + months;
  const year = Math.floor(absoluteMonth / 12);
  const month = ((absoluteMonth % 12) + 12) % 12;
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDayOfMonth)));
}

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

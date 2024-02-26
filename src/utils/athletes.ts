import type { Certificate } from "@prisma/client";
import { differenceInMonths, differenceInYears } from "date-fns";
import { format, utcToZonedTime, zonedTimeToUtc } from "date-fns-tz";

export const startberechtigungCertificateTypeArray = [
  "DSA Silber",
  "DSA Gold",
  "DRSA Bronze",
  "DRSA Silber",
  "DRSA Gold",
] as const;

export const kombiCertificateTypeArray = [
  "DRSA Silber Kombi",
  "DRSA Gold Kombi",
] as const;

export const certificateTypeArray = [
  "Seepferdchen",
  "DSA Bronze",
  ...startberechtigungCertificateTypeArray,
  ...kombiCertificateTypeArray,
] as const;

type ArrayToUnion<T> = T extends readonly (infer E)[] ? E : never;

export type StartberechtigungCertificateType = ArrayToUnion<
  typeof startberechtigungCertificateTypeArray
>;
export type KombiCertificateType = ArrayToUnion<
  typeof kombiCertificateTypeArray
>;

export type CertificateType = ArrayToUnion<typeof certificateTypeArray>;

export type StartberechtigungCertificate = Omit<Certificate, "type"> & {
  type: StartberechtigungCertificateType;
};
export type KombiCertificate = Omit<Certificate, "type"> & {
  type: KombiCertificateType;
};

export const requiredCertificatesForAthlete = ({
  startberechtigungValidAt = new Date(),
  athlete,
}: {
  startberechtigungValidAt?: Date;
  athlete: { dateOfBirth?: Date | null };
}): StartberechtigungCertificateType[] => {
  if (!athlete.dateOfBirth) return [];

  const age = differenceInYears(startberechtigungValidAt, athlete.dateOfBirth);

  if (age <= 10) return ["DSA Silber", "DSA Gold"];
  if (age <= 12) return ["DSA Gold", "DRSA Bronze"];
  if (age <= 15) return ["DRSA Bronze", "DRSA Silber"];
  if (age <= 49) return ["DRSA Silber", "DRSA Gold"];
  return ["DRSA Bronze", "DRSA Silber", "DRSA Gold"];
};

export const certificateForStartberechtigung = ({
  startberechtigungValidAt = new Date(),
  athlete,
}: {
  startberechtigungValidAt?: Date;
  athlete: { dateOfBirth?: Date | null; certificates?: Certificate[] };
}): {
  main: StartberechtigungCertificate;
  kombi: KombiCertificate | null;
} | null => {
  if (!athlete.dateOfBirth) return null;

  const certificates = athlete.certificates ?? [];

  const age = differenceInYears(startberechtigungValidAt, athlete.dateOfBirth);
  const requiredCertificateTypes = requiredCertificatesForAthlete({ athlete });

  let mainCertificate: StartberechtigungCertificate | null = null;
  let kombiCertificate: KombiCertificate | null = null;

  for (const type of requiredCertificateTypes) {
    if (age <= 49 && ["DRSA Silber", "DRSA Gold"].includes(type)) {
      mainCertificate =
        (certificates.find(
          (certificate) =>
            certificate.type === type &&
            differenceInMonths(startberechtigungValidAt, certificate.date) <=
              12,
        ) as StartberechtigungCertificate) ?? null;
      if (!mainCertificate) {
        mainCertificate =
          (certificates.find(
            (certificate) =>
              certificate.type === type &&
              differenceInMonths(startberechtigungValidAt, certificate.date) <=
                36,
          ) as StartberechtigungCertificate) ?? null;
        kombiCertificate =
          (certificates.find(
            (certificate) =>
              ["DRSA Silber Kombi", "DRSA Gold Kombi"].includes(
                certificate.type,
              ) &&
              differenceInMonths(startberechtigungValidAt, certificate.date) <=
                12,
          ) as KombiCertificate) ?? null;
        // Check if mainCertificate is younger than 36 months but kombiCertificate is older than 12 month
        if (mainCertificate && !kombiCertificate) {
          mainCertificate = null;
          break;
        }
      }
    } else {
      mainCertificate =
        (certificates.find(
          (certificate) => certificate.type === type,
        ) as StartberechtigungCertificate) ?? null;
    }

    if (mainCertificate) break;
  }

  if (!mainCertificate) return null;
  return { main: mainCertificate, kombi: kombiCertificate };
};

export const toLocalGermanDate = (date: Date): Date => {
  // Define the German timezone
  const timeZone = "Europe/Berlin";
  // Convert the UTC date to the German timezone
  const dateInGermanTimeZone = utcToZonedTime(date, timeZone);
  // Format the date to ensure it's at midnight in the German timezone, ignoring the original time component
  const formattedDate =
    format(dateInGermanTimeZone, "yyyy-MM-dd", { timeZone }) + "T00:00:00";
  // Convert this date back to a UTC Date object, which represents midnight in the German timezone
  const germanMidnightUtc = zonedTimeToUtc(formattedDate, timeZone);
  return germanMidnightUtc;
};

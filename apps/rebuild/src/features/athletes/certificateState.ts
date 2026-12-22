import { getCurrentLocalDate } from "./dateInput";
import {
  certificateTypes,
  type AthleteCertificate,
  type CertificateExaminer,
  type CertificateType,
} from "./model";

export function getAthleteCertificates(
  certificates: AthleteCertificate[],
  organizationId: string | null,
  athleteId: string,
): AthleteCertificate[] {
  if (!organizationId) return [];

  return certificates
    .filter(
      (certificate) =>
        certificate.organizationId === organizationId &&
        certificate.athleteId === athleteId,
    )
    .sort((left, right) => right.date.localeCompare(left.date));
}

export function saveDemoCertificate(
  certificates: AthleteCertificate[],
  examiners: CertificateExaminer[],
  organizationId: string,
  athleteId: string,
  id: string,
  type: CertificateType,
  date: string,
  examLocation: string,
  examinerId: string | null,
): AthleteCertificate[] | null {
  const existing = certificates.find((certificate) => certificate.id === id);
  if (!organizationId || !athleteId || !id) return null;
  if (
    existing &&
    (existing.organizationId !== organizationId ||
      existing.athleteId !== athleteId)
  )
    return null;
  if (!existing && certificates.some((certificate) => certificate.id === id))
    return null;
  if (!isCertificateType(type) || !isValidPastDate(date)) return null;
  if (examLocation.trim().length > 255) return null;
  const isDrsa = type.startsWith("DRSA");
  if (isDrsa && (!examLocation.trim() || !examinerId)) return null;
  if (
    examinerId &&
    !examiners.some(
      (examiner) =>
        examiner.id === examinerId &&
        examiner.organizationId === organizationId,
    )
  )
    return null;

  const nextCertificate: AthleteCertificate = {
    id,
    organizationId,
    athleteId,
    type,
    date,
    examLocation: examLocation.trim(),
    examinerId,
  };

  return existing
    ? certificates.map((certificate) =>
        certificate.id === id ? nextCertificate : certificate,
      )
    : [...certificates, nextCertificate];
}

export function deleteDemoCertificate(
  certificates: AthleteCertificate[],
  organizationId: string,
  athleteId: string,
  certificateId: string,
): AthleteCertificate[] | null {
  const exists = certificates.some(
    (certificate) =>
      certificate.id === certificateId &&
      certificate.organizationId === organizationId &&
      certificate.athleteId === athleteId,
  );
  if (!exists) return null;
  return certificates.filter((certificate) => certificate.id !== certificateId);
}

export function saveDemoExaminer(
  examiners: CertificateExaminer[],
  organizationId: string,
  id: string,
  rawName: string,
  rawLicenseNumber: string,
): CertificateExaminer[] | null {
  const name = rawName.trim();
  const licenseNumber = rawLicenseNumber.trim();
  if (
    !organizationId ||
    !id ||
    !name ||
    name.length > 255 ||
    licenseNumber.length > 255
  )
    return null;

  const existing = examiners.find((examiner) => examiner.id === id);
  if (existing && existing.organizationId !== organizationId) return null;
  if (!existing && examiners.some((examiner) => examiner.id === id))
    return null;

  const nextExaminer = { id, organizationId, name, licenseNumber };
  return existing
    ? examiners.map((examiner) =>
        examiner.id === id ? nextExaminer : examiner,
      )
    : [...examiners, nextExaminer];
}

export function deleteDemoExaminer(
  examiners: CertificateExaminer[],
  certificates: AthleteCertificate[],
  organizationId: string,
  examinerId: string,
): CertificateExaminer[] | null {
  const exists = examiners.some(
    (examiner) =>
      examiner.id === examinerId && examiner.organizationId === organizationId,
  );
  if (!exists) return null;
  if (
    certificates.some(
      (certificate) =>
        certificate.examinerId === examinerId &&
        certificate.organizationId === organizationId,
    )
  )
    return null;
  return examiners.filter((examiner) => examiner.id !== examinerId);
}

function isCertificateType(value: string): value is CertificateType {
  return certificateTypes.includes(value as CertificateType);
}

function isValidPastDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > getCurrentLocalDate())
    return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

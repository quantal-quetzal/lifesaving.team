export type SignaturePacketStatus =
  | "AWAITING_SIGNATURES"
  | "SIGNING"
  | "READY_FOR_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "REVOKED"
  | "EXPIRED";

export function isGuardianRequired(dateOfBirth: string | null, year: number) {
  if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return true;
  return dateOfBirth > String(year - 18) + "-12-31";
}

export function isValidSignatureToken(token: string) {
  return /^[a-f0-9]{64}$/.test(token);
}

export function isValidCopyEmail(value: string) {
  const email = value.trim();
  if (!email) return true;
  return (
    email.length <= 254 &&
    /^[^\s@,;<>]+@[^\s@,;<>.]+(?:\.[^\s@,;<>.]+)+$/.test(email)
  );
}

export function getSignaturePacketStatus(
  status: SignaturePacketStatus,
  expiresAt: number,
  now: number,
): SignaturePacketStatus {
  return status === "AWAITING_SIGNATURES" && expiresAt <= now
    ? "EXPIRED"
    : status;
}

export function getHealthDeclarationValidUntil(now: Date) {
  const [yearText, month, day] = getBerlinPlainDate(now).split("-");
  return String(Number(yearText) + 2) + "-" + month + "-" + day;
}

export function getBerlinPlainDate(now: Date) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return get("year") + "-" + get("month") + "-" + get("day");
}

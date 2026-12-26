const labels: Record<string, string> = {
  AWAITING_SIGNATURES: "Ausstehend",
  SIGNING: "In Bearbeitung",
  READY_FOR_REVIEW: "Zur Prüfung",
  APPROVED: "Freigegeben",
  REJECTED: "Abgelehnt",
  EXPIRED: "Abgelaufen",
  REVOKED: "Widerrufen",
};
export function SignatureStatus({ status }: { status?: string }) {
  const tone =
    status === "APPROVED"
      ? "bg-emerald-50 text-emerald-800"
      : status === "READY_FOR_REVIEW"
        ? "bg-blue-50 text-blue-800"
        : status === "REJECTED" || status === "EXPIRED"
          ? "bg-red-50 text-red-800"
          : status === "SIGNING" || status === "AWAITING_SIGNATURES"
            ? "bg-amber-50 text-amber-900"
            : "bg-ink/5 text-ink-soft";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold " +
        tone
      }
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status ? (labels[status] ?? "Unbekannt") : "Keine Anfrage"}
    </span>
  );
}

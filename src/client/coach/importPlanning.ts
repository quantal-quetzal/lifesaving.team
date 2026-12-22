import { readWorkspace } from "./planning";
import type { WorkspaceSnapshot } from "./planning";

// Convex exports contain access credentials as well as plan data. Only the
// normalized workspace is returned; export metadata and credentials are ignored.
export function importPlanning(value: unknown): WorkspaceSnapshot[] {
  const entries = Array.isArray(value) ? value : [value];
  if (!entries.length || entries.length > 100) throw new Error("Ungültige Anzahl von Planungen");
  return entries.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Ungültige Planung");
    const record = entry as Record<string, unknown>;
    if (!("rootPlan" in record) && !("plan" in record) && !("kind" in record)) throw new Error("Keine Planung gefunden");
    return readWorkspace(record);
  });
}

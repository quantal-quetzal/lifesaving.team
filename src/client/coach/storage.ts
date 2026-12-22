import type { WorkspaceSnapshot } from "./planning";

// A server-backed project; pending changes stay in memory until saved.
export type Project = { id: string; workspace: WorkspaceSnapshot; unsaved?: boolean };

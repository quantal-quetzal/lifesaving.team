import type { Doc, Id } from "../../../convex/_generated/dataModel";
export type Trainer = Doc<"trainers">;
export type TrainerId = Id<"trainers">;
export function trainerName(t: Trainer) {
  return [t.firstName, t.lastName, t.archived ? "(archiviert)" : ""]
    .join(" ")
    .trim();
}

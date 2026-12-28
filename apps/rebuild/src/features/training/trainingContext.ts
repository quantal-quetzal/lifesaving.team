import type { Doc } from "../../../convex/_generated/dataModel";
export type Venue = Doc<"trainingVenues">;
export function validLanes(n?: number) {
  return n === undefined || (Number.isSafeInteger(n) && n >= 0);
}

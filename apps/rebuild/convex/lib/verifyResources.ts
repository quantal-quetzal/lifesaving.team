import { ConvexError } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import type { Timing } from "../../src/features/training/weekModel";
import {
  validStock,
  validLanes,
} from "../../src/features/training/trainingContext";
function fail(code: string): never {
  throw new ConvexError(code);
}
export async function verifyTrainer(
  ctx: QueryCtx,
  org: Doc<"organizations">["_id"],
  id: Doc<"trainers">["_id"],
) {
  const person = await ctx.db.get("trainers", id);
  if (!person || person.archived || person.organizationId !== org)
    fail("INVALID_TRAINER");
}
export async function verifyResources(
  ctx: QueryCtx,
  group: Doc<"trainingGroups">,
  row: Timing,
  previous?: Timing["trainerId"],
) {
  if (row.trainerId && row.trainerId !== previous)
    await verifyTrainer(ctx, group.organizationId, row.trainerId);
  if (
    !validStock(row.materials) ||
    !validLanes(row.lanes) ||
    (row.poolUnknown && row.poolMeters)
  )
    fail("INVALID_RESOURCE");
  if (!row.venueId) return;
  const venue = await ctx.db.get("trainingVenues", row.venueId);
  if (!venue || venue.organizationId !== group.organizationId)
    fail("INVALID_VENUE");
  if (
    row.lanes !== undefined &&
    venue.lanes !== undefined &&
    row.lanes > venue.lanes
  )
    fail("INVALID_RESOURCE");
  if (Array.isArray(row.materials) && Array.isArray(venue.inventory)) {
    for (const item of row.materials) {
      if (item.brought) continue;
      const limit = venue.inventory.find((i) => i.id === item.id);
      if (
        !limit ||
        (item.quantity && limit.quantity && item.quantity > limit.quantity)
      )
        fail("INVALID_RESOURCE");
    }
  }
}

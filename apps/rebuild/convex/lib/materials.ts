import { ConvexError } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import {
  materialCatalog,
  type MaterialNames,
} from "../../src/features/training/catalog";
export async function organizationMaterials(
  ctx: QueryCtx,
  organizationId: Id<"organizations">,
  hidden?: string[],
) {
  const changes = await ctx.db
    .query("trainingMaterials")
    .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
    .collect();
  return { changes, catalog: materialCatalog(changes, hidden) };
}
export function verifyIds(
  ids: string[],
  allowed: MaterialNames,
  existing: string[] = [],
) {
  if (
    new Set(ids).size !== ids.length ||
    ids.some((id) => !Object.hasOwn(allowed, id) && !existing.includes(id))
  )
    throw new ConvexError("INVALID_MATERIAL");
}
export function stockIds(items?: { id: string }[] | "unknown") {
  return Array.isArray(items) ? items.map((i) => i.id) : [];
}

import { ConvexError, v } from "convex/values";
import { query, mutation, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireMembership } from "./lib/authorization";
import {
  changeEntry,
  mergeBundle,
  parseBundle,
} from "../src/features/training/library/contract";

async function load(ctx: QueryCtx, groupId: Id<"trainingGroups">) {
  const group = await ctx.db.get("trainingGroups", groupId);
  if (!group) throw new ConvexError("GROUP_NOT_FOUND");
  const { userId } = await requireMembership(ctx, group.organizationId);
  const doc = await ctx.db
    .query("trainingLibraries")
    .withIndex("by_group_coach", (q) =>
      q.eq("groupId", groupId).eq("coachId", userId),
    )
    .unique();
  return { doc, userId };
}
const groupId = v.id("trainingGroups");
export const read = query({
  args: { groupId },
  handler: async (ctx, { groupId }) => {
    const { doc } = await load(ctx, groupId);
    return {
      revision: doc?.revision ?? 0,
      bundle: doc?.bundle ?? '{"version":2,"entries":[]}',
    };
  },
});
export const update = mutation({
  args: {
    groupId,
    revision: v.number(),
    action: v.union(
      v.object({ kind: v.literal("import"), json: v.string() }),
      v.object({
        kind: v.literal("rename"),
        id: v.string(),
        title: v.string(),
      }),
      v.object({ kind: v.literal("remove"), id: v.string() }),
    ),
  },
  handler: async (ctx, { groupId, revision, action }) => {
    const { doc, userId } = await load(ctx, groupId);
    if (revision !== (doc?.revision ?? 0)) throw new ConvexError("CONFLICT");
    const current = doc
      ? parseBundle(doc.bundle)
      : { version: 2 as const, entries: [] };
    let bundle: string;
    try {
      if (action.kind === "import") {
        const result = mergeBundle(current, parseBundle(action.json));
        if (!result.added) return;
        bundle = JSON.stringify(result.bundle);
      } else {
        bundle = JSON.stringify(changeEntry(current, action));
      }
    } catch (error) {
      throw new ConvexError(
        error instanceof Error ? error.message : "INVALID_IMPORT",
      );
    }
    if (doc)
      await ctx.db.patch("trainingLibraries", doc._id, {
        revision: revision + 1,
        bundle,
      });
    else
      await ctx.db.insert("trainingLibraries", {
        groupId,
        coachId: userId,
        revision: 1,
        bundle,
      });
  },
});

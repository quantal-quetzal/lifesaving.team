import { v } from "convex/values";
import { internalQuery } from "./_generated/server";

export const resolveAuthorizedFile = internalQuery({
  args: {
    userId: v.id("users"),
    kind: v.union(v.literal("athlete-photo"), v.literal("health-declaration")),
    athleteId: v.optional(v.id("athletes")),
    declarationId: v.optional(v.id("healthDeclarations")),
  },
  handler: async (ctx, args) => {
    if (args.kind === "athlete-photo") {
      if (!args.athleteId || args.declarationId) return null;
      const athlete = await ctx.db.get(args.athleteId);
      if (!athlete?.photoStorageId || !athlete.photoMimeType) return null;
      const membership = await ctx.db.query("memberships")
        .withIndex("by_organization_and_user", (q) => q.eq("organizationId", athlete.organizationId).eq("userId", args.userId))
        .unique();
      return membership ? { storageId: athlete.photoStorageId, mimeType: athlete.photoMimeType, fileName: "passfoto" } : null;
    }

    if (!args.declarationId || args.athleteId) return null;
    const declaration = await ctx.db.get(args.declarationId);
    if (!declaration) return null;
    const membership = await ctx.db.query("memberships")
      .withIndex("by_organization_and_user", (q) => q.eq("organizationId", declaration.organizationId).eq("userId", args.userId))
      .unique();
    return membership ? {
      storageId: declaration.storageId,
      mimeType: declaration.mimeType,
      fileName: declaration.fileName,
    } : null;
  },
});

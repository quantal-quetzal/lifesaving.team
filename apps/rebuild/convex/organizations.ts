import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { landesverbaende } from "../src/domain/organizations";
import { normalizeRequiredName } from "./lib/validation";

const organizationFields = {
  name: v.string(),
  landesverband: v.string(),
  bezirk: v.string(),
  gliederung: v.string(),
};

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const memberships = await ctx.db
      .query("memberships")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const organizations = await Promise.all(
      memberships.map((membership) => ctx.db.get(membership.organizationId)),
    );
    return organizations.filter(
      (organization): organization is Doc<"organizations"> =>
        organization !== null,
    );
  },
});

export const create = mutation({
  args: organizationFields,
  handler: async (ctx, input) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("UNAUTHENTICATED");
    const name = normalizeRequiredName(input.name);
    const bezirk = normalizeRequiredName(input.bezirk);
    const gliederung = normalizeRequiredName(input.gliederung);
    if (
      !name ||
      !bezirk ||
      !gliederung ||
      !landesverbaende.some((item) => item === input.landesverband)
    ) {
      throw new ConvexError("REQUIRED_FIELDS");
    }
    const now = Date.now();
    const organizationId = await ctx.db.insert("organizations", {
      ...input,
      name,
      bezirk,
      gliederung,
      createdBy: userId,
      createdAt: now,
    });
    await ctx.db.insert("memberships", {
      organizationId,
      userId,
      role: "OWNER",
      createdAt: now,
    });
    return organizationId;
  },
});

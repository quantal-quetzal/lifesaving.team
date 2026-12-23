import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
export { isValidBirthDate, isValidPlainDate, normalizeRequiredName } from "./validation";

export async function requireMembership(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organizations">,
) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("UNAUTHENTICATED");
  const membership = await ctx.db
    .query("memberships")
    .withIndex("by_organization_and_user", (q) =>
      q.eq("organizationId", organizationId).eq("userId", userId),
    )
    .unique();
  if (!membership) throw new ConvexError("ORGANIZATION_ACCESS_DENIED");
  return { userId, membership };
}

export async function requireOrganizationAdmin(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organizations">,
) {
  const result = await requireMembership(ctx, organizationId);
  if (result.membership.role === "COACH") {
    throw new ConvexError("ORGANIZATION_ADMIN_REQUIRED");
  }
  return result;
}

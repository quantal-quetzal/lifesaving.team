import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const createUserEmailMagicLink = internalMutation({
  args: {
    method: v.object({
      name: v.union(v.literal("emailMagicLink"), v.literal("emailPassword")),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => ctx.db.insert("users", {}),
});

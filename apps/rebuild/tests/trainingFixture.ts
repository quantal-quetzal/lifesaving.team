import { convexTest } from "convex-test";
import { defineSchema, queryGeneric } from "convex/server";
import schema from "../convex/schema";
import { api } from "../convex/_generated/api";

export async function trainingFixture(role: "ADMIN" | "COACH" = "COACH") {
  const t = convexTest(schema, {
    "./_generated/api.js": () => import("../convex/_generated/api"),
    "./library.ts": () => import("../convex/library"),
    "./schedule.ts": () => import("../convex/schedule"),
    "./training.ts": () => import("../convex/training"),
  });
  const { userId, organizationId } = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {});
    const organizationId = await ctx.db.insert("organizations", {
      name: "Test",
      landesverband: "",
      bezirk: "",
      gliederung: "",
      createdBy: userId,
      createdAt: 1,
    });
    await ctx.db.insert("memberships", {
      organizationId,
      userId,
      role,
      createdAt: 1,
    });
    return { userId, organizationId };
  });
  // Only session lookup is stubbed. Membership and plan writes use the real mutations.
  t.registerComponent("auth", defineSchema({}), {
    "./_generated/api.js": async () => ({}),
    "./public.ts": async () => ({
      getSession: queryGeneric(
        async (_, { sessionId }: { sessionId: string }) => ({
          userId: sessionId,
        }),
      ),
    }),
  });
  const coach = t.withIdentity({ subject: userId });
  const groupId = await coach.mutation(api.training.saveGroup, {
    organizationId,
    name: "A",
  });
  await coach.mutation(api.training.savePlanNode,{groupId,parentId:null,kind:"SEASON",startDate:"2027-01-01",endDate:"2027-12-31"});
 return { t, coach, groupId, organizationId };
}

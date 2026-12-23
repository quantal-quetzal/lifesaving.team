import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { normalizeRequiredName, requireMembership } from "./lib/authorization";
import type { Id } from "./_generated/dataModel";

async function findGroupName(
  ctx: Parameters<typeof requireMembership>[0],
  organizationId: Id<"organizations">,
  year: number,
  name: string,
) {
  const groups = await ctx.db
    .query("trainingGroups")
    .withIndex("by_organization_and_year_and_name", (q) =>
      q.eq("organizationId", organizationId).eq("year", year),
    )
    .collect();
  const normalizedName = name.toLocaleLowerCase("de-DE");
  return groups.find(
    (group) => group.name.toLocaleLowerCase("de-DE") === normalizedName,
  );
}

export const listGroups = query({
  args: { organizationId: v.id("organizations"), year: v.number() },
  handler: async (ctx, { organizationId, year }) => {
    await requireMembership(ctx, organizationId);
    const groups = await ctx.db
      .query("trainingGroups")
      .withIndex("by_organization_and_year_and_name", (q) =>
        q.eq("organizationId", organizationId).eq("year", year),
      )
      .collect();
    return Promise.all(
      groups.map(async (group) => ({
        id: group._id,
        organizationId: group.organizationId,
        name: group.name,
        year: group.year,
        memberIds: (
          await ctx.db
            .query("trainingGroupMembers")
            .withIndex("by_group", (q) => q.eq("groupId", group._id))
            .collect()
        ).map((item) => item.athleteId),
      })),
    );
  },
});

export const listYears = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    const groups = await ctx.db
      .query("trainingGroups")
      .withIndex("by_organization_and_year_and_name", (q) =>
        q.eq("organizationId", organizationId),
      )
      .collect();
    return [...new Set(groups.map((group) => group.year))].sort(
      (a, b) => b - a,
    );
  },
});

export const listNavigationGroups = query({
  args: {
    organizationId: v.id("organizations"),
    years: v.array(v.number()),
  },
  handler: async (ctx, { organizationId, years }) => {
    await requireMembership(ctx, organizationId);
    const groups = await Promise.all(
      [...new Set(years)]
        .filter((year) => Number.isInteger(year) && year >= 1900 && year <= 2200)
        .map((year) =>
          ctx.db
            .query("trainingGroups")
            .withIndex("by_organization_and_year_and_name", (q) =>
              q.eq("organizationId", organizationId).eq("year", year),
            )
            .collect(),
        ),
    );
    return groups.flatMap((rows) =>
      rows.map((group) => ({
        id: group._id,
        name: group.name,
        year: group.year,
      })),
    );
  },
});

export const saveGroup = mutation({
  args: {
    organizationId: v.id("organizations"),
    groupId: v.optional(v.id("trainingGroups")),
    name: v.string(),
    year: v.number(),
  },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const name = normalizeRequiredName(input.name);
    if (
      !name ||
      !Number.isInteger(input.year) ||
      input.year < 1900 ||
      input.year > 2200
    )
      throw new ConvexError("INVALID_TRAINING_GROUP");
    const existing = await findGroupName(
      ctx,
      input.organizationId,
      input.year,
      name,
    );
    if (existing && existing._id !== input.groupId)
      throw new ConvexError("TRAINING_GROUP_EXISTS");
    const now = Date.now();
    if (input.groupId) {
      const group = await ctx.db.get(input.groupId);
      if (!group || group.organizationId !== input.organizationId)
        throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
      if (group.year !== input.year) {
        const plans = await ctx.db
          .query("trainingPlans")
          .withIndex("by_organization_and_group", (q) =>
            q
              .eq("organizationId", group.organizationId)
              .eq("groupId", group._id),
          )
          .collect();
        if (plans.some((plan) => plan.kind !== "SEASON"))
          throw new ConvexError("TRAINING_GROUP_YEAR_LOCKED");
      }
      await ctx.db.patch(input.groupId, {
        name,
        year: input.year,
        updatedAt: now,
      });
      return input.groupId;
    }
    const groupId = await ctx.db.insert("trainingGroups", {
      organizationId: input.organizationId,
      name,
      year: input.year,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("trainingPlans", {
      organizationId: input.organizationId,
      groupId,
      parentId: null,
      kind: "SEASON",
      createdAt: now,
      updatedAt: now,
    });
    return groupId;
  },
});

export const copyGroupToYear = mutation({
  args: { groupId: v.id("trainingGroups"), year: v.number() },
  handler: async (ctx, { groupId, year }) => {
    const source = await ctx.db.get(groupId);
    if (!source) throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
    await requireMembership(ctx, source.organizationId);
    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 2200 ||
      year === source.year
    )
      throw new ConvexError("INVALID_TRAINING_GROUP_YEAR");
    if (await findGroupName(ctx, source.organizationId, year, source.name))
      throw new ConvexError("TRAINING_GROUP_EXISTS");
    const sourceMembers = await ctx.db
      .query("trainingGroupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    const now = Date.now();
    const copyId = await ctx.db.insert("trainingGroups", {
      organizationId: source.organizationId,
      name: source.name,
      year,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("trainingPlans", {
      organizationId: source.organizationId,
      groupId: copyId,
      parentId: null,
      kind: "SEASON",
      createdAt: now,
      updatedAt: now,
    });
    for (const member of sourceMembers) {
      const athlete = await ctx.db.get(member.athleteId);
      if (
        !athlete ||
        athlete.archived ||
        athlete.organizationId !== source.organizationId
      )
        continue;
      await ctx.db.insert("trainingGroupMembers", {
        organizationId: source.organizationId,
        groupId: copyId,
        athleteId: member.athleteId,
        createdAt: now,
      });
    }
    return copyId;
  },
});

export const changeMembers = mutation({
  args: {
    groupId: v.id("trainingGroups"),
    athleteIds: v.array(v.id("athletes")),
    add: v.boolean(),
  },
  handler: async (ctx, { groupId, athleteIds, add }) => {
    const group = await ctx.db.get(groupId);
    if (!group) throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
    await requireMembership(ctx, group.organizationId);
    for (const athleteId of [...new Set(athleteIds)]) {
      const athlete = await ctx.db.get(athleteId);
      if (
        !athlete ||
        athlete.organizationId !== group.organizationId ||
        athlete.archived
      )
        throw new ConvexError("ATHLETE_NOT_FOUND");
      const membership = await ctx.db
        .query("trainingGroupMembers")
        .withIndex("by_group_and_athlete", (q) =>
          q.eq("groupId", groupId).eq("athleteId", athleteId),
        )
        .unique();
      if (add && !membership)
        await ctx.db.insert("trainingGroupMembers", {
          organizationId: group.organizationId,
          groupId,
          athleteId,
          createdAt: Date.now(),
        });
      if (!add && membership) await ctx.db.delete(membership._id);
    }
  },
});

export const deleteGroup = mutation({
  args: { groupId: v.id("trainingGroups") },
  handler: async (ctx, { groupId }) => {
    const group = await ctx.db.get(groupId);
    if (!group) return;
    await requireMembership(ctx, group.organizationId);
    const plans = await ctx.db
      .query("trainingPlans")
      .withIndex("by_organization_and_group", (q) =>
        q.eq("organizationId", group.organizationId).eq("groupId", groupId),
      )
      .collect();
    if (plans.some((plan) => plan.kind !== "SEASON"))
      throw new ConvexError("TRAINING_GROUP_HAS_PLANS");
    const members = await ctx.db
      .query("trainingGroupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    await Promise.all(members.map((member) => ctx.db.delete(member._id)));
    await Promise.all(plans.map((plan) => ctx.db.delete(plan._id)));
    await ctx.db.delete(groupId);
  },
});

import { ConvexError, v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import { mutation, query } from "./_generated/server";
import {
  isValidBirthDate,
  normalizeRequiredName,
  requireMembership,
} from "./lib/authorization";

const athleteFields = {
  firstName: v.string(),
  lastName: v.string(),
  dateOfBirth: v.union(v.string(), v.null()),
  address: v.union(v.object({
    addressLine1: v.string(), addressLine2: v.string(), zipCode: v.string(), city: v.string(), country: v.string(),
  }), v.null()),
  organizationEntryDate: v.union(v.string(), v.null()),
  gender: v.union(
    v.literal("MALE"),
    v.literal("FEMALE"),
    v.literal("OTHER"),
    v.literal("UNKNOWN"),
  ),
};

export const list = query({
  args: {
    organizationId: v.id("organizations"),
    includeArchived: v.optional(v.boolean()),
    search: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (
    ctx,
    { organizationId, includeArchived = false, search, paginationOpts },
  ) => {
    await requireMembership(ctx, organizationId);
    const searchTerm = search?.trim();
    if (searchTerm) {
      return ctx.db
        .query("athletes")
        .withSearchIndex("search_name", (q) =>
          q
            .search("searchName", searchTerm)
            .eq("organizationId", organizationId)
            .eq("archived", includeArchived),
        )
        .paginate(paginationOpts);
    }
    return ctx.db
      .query("athletes")
      .withIndex("by_organization_and_archive_and_name", (q) =>
        q.eq("organizationId", organizationId).eq("archived", includeArchived),
      )
      .paginate(paginationOpts);
  },
});

export const create = mutation({
  args: { organizationId: v.id("organizations"), ...athleteFields },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const firstName = normalizeRequiredName(input.firstName);
    const lastName = input.lastName.trim().replace(/\s+/g, " ");
    if (!firstName || lastName.length > 255) throw new ConvexError("NAME_REQUIRED");
    if (!isValidBirthDate(input.dateOfBirth))
      throw new ConvexError("INVALID_DATE");
    if (!isValidBirthDate(input.organizationEntryDate))
      throw new ConvexError("INVALID_ENTRY_DATE");
    const now = Date.now();
    return ctx.db.insert("athletes", {
      organizationId: input.organizationId,
      firstName,
      lastName,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      address: input.address,
      organizationEntryDate: input.organizationEntryDate,
      photoMimeType: null,
      searchName: `${lastName} ${firstName}`,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: { athleteId: v.id("athletes"), ...athleteFields },
  handler: async (ctx, { athleteId, ...input }) => {
    const athlete = await ctx.db.get(athleteId);
    if (!athlete) throw new ConvexError("ATHLETE_NOT_FOUND");
    await requireMembership(ctx, athlete.organizationId);
    const firstName = normalizeRequiredName(input.firstName);
    const lastName = input.lastName.trim().replace(/\s+/g, " ");
    if (!firstName || lastName.length > 255) throw new ConvexError("NAME_REQUIRED");
    if (!isValidBirthDate(input.dateOfBirth))
      throw new ConvexError("INVALID_DATE");
    if (!isValidBirthDate(input.organizationEntryDate))
      throw new ConvexError("INVALID_ENTRY_DATE");
    await ctx.db.patch(athleteId, {
      ...input,
      firstName,
      lastName,
      searchName: `${lastName} ${firstName}`,
      updatedAt: Date.now(),
    });
  },
});

export const setArchived = mutation({
  args: { athleteId: v.id("athletes"), archived: v.boolean() },
  handler: async (ctx, { athleteId, archived }) => {
    const athlete = await ctx.db.get(athleteId);
    if (!athlete) throw new ConvexError("ATHLETE_NOT_FOUND");
    await requireMembership(ctx, athlete.organizationId);
    await ctx.db.patch(athleteId, {
      archived,
      updatedAt: Date.now(),
    });
  },
});

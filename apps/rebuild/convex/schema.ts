import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({}),
  organizations: defineTable({
    name: v.string(),
    landesverband: v.string(),
    bezirk: v.string(),
    gliederung: v.string(),
    createdBy: v.id("users"),
    createdAt: v.number(),
  }),
  memberships: defineTable({
    organizationId: v.id("organizations"),
    userId: v.id("users"),
    role: v.union(v.literal("OWNER"), v.literal("ADMIN"), v.literal("COACH")),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_organization_and_user", ["organizationId", "userId"]),
  invitations: defineTable({
    organizationId: v.id("organizations"),
    token: v.string(),
    createdBy: v.id("users"),
    createdAt: v.number(),
    expiresAt: v.number(),
  }).index("by_token", ["token"]).index("by_organization", ["organizationId"]),
  examiners: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    licenseNumber: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_name", ["organizationId", "name"]),
  athletes: defineTable({
    organizationId: v.id("organizations"),
    firstName: v.string(),
    lastName: v.string(),
    dateOfBirth: v.union(v.string(), v.null()),
    searchName: v.string(),
    gender: v.union(
      v.literal("MALE"),
      v.literal("FEMALE"),
      v.literal("OTHER"),
      v.literal("UNKNOWN"),
    ),
    archived: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_organization_and_archive_and_name", [
      "organizationId",
      "archived",
      "lastName",
      "firstName",
    ])
    .searchIndex("search_name", {
      searchField: "searchName",
      filterFields: ["organizationId", "archived"],
    }),
});

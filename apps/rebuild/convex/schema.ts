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
    // Calendar dates use YYYY-MM-DD strings. They are never timestamps.
    dateOfBirth: v.union(v.string(), v.null()),
    searchName: v.string(),
    address: v.optional(v.union(v.object({
      addressLine1: v.string(), addressLine2: v.string(), zipCode: v.string(), city: v.string(), country: v.string(),
    }), v.null())),
    organizationEntryDate: v.optional(v.union(v.string(), v.null())),
    photoStorageId: v.optional(v.id("_storage")),
    photoMimeType: v.optional(v.union(v.literal("image/jpeg"), v.literal("image/png"), v.null())),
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
    .index("by_organization", ["organizationId"])
    .searchIndex("search_name", {
      searchField: "searchName",
      filterFields: ["organizationId", "archived"],
    }),
  certificates: defineTable({
    organizationId: v.id("organizations"),
    athleteId: v.id("athletes"),
    type: v.string(),
    date: v.string(),
    examLocation: v.string(),
    examinerId: v.union(v.id("examiners"), v.null()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_athlete", ["organizationId", "athleteId"])
    .index("by_examiner", ["examinerId"]),
  healthDeclarations: defineTable({
    organizationId: v.id("organizations"),
    athleteId: v.id("athletes"),
    signedAt: v.string(),
    storageId: v.id("_storage"),
    fileName: v.string(),
    mimeType: v.union(v.literal("application/pdf"), v.literal("image/jpeg"), v.literal("image/png")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_athlete", ["organizationId", "athleteId"]),
  squads: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    year: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_year_and_name", ["organizationId", "year", "name"]),
  squadMemberships: defineTable({
    organizationId: v.id("organizations"),
    squadId: v.id("squads"),
    athleteId: v.id("athletes"),
    createdAt: v.number(),
  }).index("by_squad", ["squadId"])
    .index("by_organization_and_athlete", ["organizationId", "athleteId"])
    .index("by_squad_and_athlete", ["squadId", "athleteId"]),
});

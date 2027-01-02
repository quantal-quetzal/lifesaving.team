import { referenceVolume } from "./lib/referenceVolume";
import { holidayState } from "./lib/holidayState";
import { storedEvents as extraEvents } from "./lib/seasonEvents";
import {
  storedTiming as timing,
  storedSlot as slot,
  inventory,
  venueFields,
  slotPreference,
} from "./lib/schedule";
import { seasonOptions } from "./lib/seasonOptions";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const signatureSourceSnapshot = v.object({
  athlete: v.object({
    id: v.id("athletes"),
    name: v.string(),
    dateOfBirth: v.union(v.string(), v.null()),
    organizationEntryDate: v.union(v.string(), v.null()),
    address: v.union(
      v.object({
        addressLine1: v.string(),
        addressLine2: v.string(),
        zipCode: v.string(),
        city: v.string(),
        country: v.string(),
      }),
      v.null(),
    ),
  }),
  certificates: v.array(
    v.object({ type: v.string(), date: v.string(), examLocation: v.string() }),
  ),
  organization: v.object({
    name: v.string(),
    landesverband: v.string(),
    bezirk: v.string(),
    gliederung: v.string(),
  }),
  squad: v.object({ id: v.id("squads"), name: v.string(), year: v.number() }),
});

const signatureAuditData = v.union(
  v.object({ expiresAt: v.number() }),
  v.object({ reason: v.string() }),
  v.object({ roles: v.array(v.string()), healthHasRestrictions: v.boolean() }),
);

export default defineSchema({
  shortLinks: defineTable({ code: v.string(), url: v.string() })
    .index("by_code", ["code"])
    .index("by_url", ["url"]),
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
  })
    .index("by_token", ["token"])
    .index("by_organization", ["organizationId"]),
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
    address: v.optional(
      v.union(
        v.object({
          addressLine1: v.string(),
          addressLine2: v.string(),
          zipCode: v.string(),
          city: v.string(),
          country: v.string(),
        }),
        v.null(),
      ),
    ),
    organizationEntryDate: v.optional(v.union(v.string(), v.null())),
    photoStorageId: v.optional(v.id("_storage")),
    photoMimeType: v.optional(
      v.union(v.literal("image/jpeg"), v.literal("image/png"), v.null()),
    ),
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
  })
    .index("by_organization_and_athlete", ["organizationId", "athleteId"])
    .index("by_examiner", ["examinerId"]),
  healthDeclarations: defineTable({
    organizationId: v.id("organizations"),
    athleteId: v.id("athletes"),
    signedAt: v.string(),
    storageId: v.id("_storage"),
    fileName: v.string(),
    mimeType: v.union(
      v.literal("application/pdf"),
      v.literal("image/jpeg"),
      v.literal("image/png"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_athlete", ["organizationId", "athleteId"]),
  squads: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    year: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_year_and_name", [
    "organizationId",
    "year",
    "name",
  ]),
  squadMemberships: defineTable({
    organizationId: v.id("organizations"),
    squadId: v.id("squads"),
    athleteId: v.id("athletes"),
    createdAt: v.number(),
  })
    .index("by_squad", ["squadId"])
    .index("by_organization_and_athlete", ["organizationId", "athleteId"])
    .index("by_squad_and_athlete", ["squadId", "athleteId"]),
  trainingMaterials: defineTable({
    organizationId: v.id("organizations"),
    name: v.string(),
    standard: v.optional(v.string()),
    archived: v.boolean(),
    revision: v.number(),
  }).index("by_org", ["organizationId"]),
  trainingVenues: defineTable({
    organizationId: v.id("organizations"),
    ...venueFields,
    inventory,
    revision: v.number(),
    archived: v.optional(v.boolean()),
  }).index("by_org", ["organizationId"]),
  archiveVersions: defineTable({
    owner: v.id("users"),
    revision: v.number(),
  }).index("by_owner", ["owner"]),
  archivedSessions: defineTable({
    owner: v.id("users"),
    externalId: v.string(),
    json: v.string(),
  }).index("by_owner_id", ["owner", "externalId"]),
  trainingLibraries: defineTable({
    slotPreferences: v.optional(v.array(slotPreference)),
    groupId: v.id("trainingGroups"),
    coachId: v.id("users"),
    revision: v.number(),
    bundle: v.string(),
  }).index("by_group_coach", ["groupId", "coachId"]),
  trainers: defineTable({
    organizationId: v.id("organizations"),
    firstName: v.string(),
    lastName: v.string(),
    userId: v.optional(v.id("users")),
    archived: v.boolean(),
    revision: v.number(),
  }).index("by_org", ["organizationId"]),
  trainingSessions: defineTable({
    goalMeters: v.optional(v.number()),
    planAuthorId: v.optional(v.id("users")),
    planEditorId: v.optional(v.id("users")),
    groupId: v.id("trainingGroups"),
    date: v.string(),
    ...timing,
    revision: v.number(),
    plan: v.string(),
    sourceSlot: v.optional(v.string()),
  })
    .index("by_group_date", ["groupId", "date", "time"])
    .index("by_trainer", ["trainerId"])
    .index("by_venue", ["venueId"]),
  // Keep a marker even when a coach deliberately removes the last session.
  scheduledWeeks: defineTable({
    groupId: v.id("trainingGroups"),
    monday: v.string(),
  }).index("by_group_week", ["groupId", "monday"]),
  trainingGroups: defineTable({
    referenceVolume: v.optional(referenceVolume),
    trainerIds: v.optional(v.array(v.id("trainers"))),
    leadTrainerId: v.optional(v.id("trainers")),
    hiddenMaterials: v.optional(v.array(v.string())),
    normalWeek: v.optional(v.array(slot)),
    weekRevision: v.optional(v.number()),
    organizationId: v.id("organizations"),
    name: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_organization_and_name", ["organizationId", "name"]),
  trainingGroupMembers: defineTable({
    organizationId: v.id("organizations"),
    groupId: v.id("trainingGroups"),
    athleteId: v.id("athletes"),
    createdAt: v.number(),
  })
    .index("by_group", ["groupId"])
    .index("by_group_and_athlete", ["groupId", "athleteId"])
    .index("by_organization_and_athlete", ["organizationId", "athleteId"]),
  planningSnapshots: defineTable({
    seasonId: v.id("trainingPlans"),
    name: v.string(),
  }).index("by_season", ["seasonId"]),
  planningSnapshotParts: defineTable({
    snapshotId: v.id("planningSnapshots"),
    part: v.number(),
    data: v.string(),
  }).index("by_snapshot", ["snapshotId", "part"]),
  trainingPlans: defineTable({
    activeSnapshotId: v.optional(v.id("planningSnapshots")),
    maxMeters: v.optional(v.number()),
    maxZone: v.optional(v.number()),
    events: extraEvents,
    holidayState: v.optional(holidayState),
    publicHolidayState: v.optional(holidayState),
    ...seasonOptions,
    organizationId: v.id("organizations"),
    groupId: v.id("trainingGroups"),
    parentId: v.union(v.id("trainingPlans"), v.null()),
    kind: v.union(
      v.literal("SEASON"),
      v.literal("MACRO"),
      v.literal("MESO"),
      v.literal("MICRO"),
    ),
    startDate: v.string(),
    endDate: v.string(),
    origin: v.optional(
      v.union(v.literal("manual"), v.literal("periodization")),
    ),
    highlightDate: v.optional(v.string()),
    transitionWeeks: v.optional(v.number()),
    mesocycleType: v.optional(
      v.union(
        v.literal("INTRODUCTION"),
        v.literal("BASE"),
        v.literal("PREPARATION"),
        v.literal("COMPETITION"),
        v.literal("TRANSITION"),
      ),
    ),
    occurrence: v.optional(v.number()),
    highlights: v.optional(
      v.array(
        v.object({
          title: v.string(),
          date: v.optional(v.string()),
          startDate: v.optional(v.string()),
          endDate: v.optional(v.string()),
        }),
      ),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_group_and_parent", ["groupId", "parentId"])
    .index("by_organization_and_group", ["organizationId", "groupId"]),
  signaturePackets: defineTable({
    organizationId: v.id("organizations"),
    squadId: v.id("squads"),
    athleteId: v.id("athletes"),
    status: v.union(
      v.literal("AWAITING_SIGNATURES"),
      v.literal("SIGNING"),
      v.literal("READY_FOR_REVIEW"),
      v.literal("APPROVED"),
      v.literal("REJECTED"),
      v.literal("REVOKED"),
      v.literal("EXPIRED"),
    ),
    tokenHash: v.string(),
    expiresAt: v.number(),
    revision: v.number(),
    requiresGuardian: v.boolean(),
    sourceSnapshot: signatureSourceSnapshot,
    sourceHash: v.string(),
    startDraftStorageId: v.id("_storage"),
    healthDraftStorageId: v.id("_storage"),
    startSignedStorageId: v.optional(v.id("_storage")),
    healthSignedStorageId: v.optional(v.id("_storage")),
    healthHasRestrictions: v.optional(v.boolean()),
    healthRestrictions: v.optional(v.string()),
    rejectionReason: v.optional(v.string()),
    createdBy: v.id("users"),
    reviewedBy: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_token_hash", ["tokenHash"])
    .index("by_organization_and_squad", ["organizationId", "squadId"])
    .index("by_organization_and_athlete", ["organizationId", "athleteId"]),
  packetSignatures: defineTable({
    organizationId: v.id("organizations"),
    packetId: v.id("signaturePackets"),
    role: v.union(v.literal("ATHLETE"), v.literal("GUARDIAN")),
    signerName: v.string(),
    signedAt: v.number(),
  }).index("by_packet", ["packetId"]),
  signedDocuments: defineTable({
    organizationId: v.id("organizations"),
    athleteId: v.id("athletes"),
    packetId: v.id("signaturePackets"),
    type: v.union(
      v.literal("START_AUTHORIZATION"),
      v.literal("HEALTH_SELF_DECLARATION"),
    ),
    storageId: v.id("_storage"),
    sha256: v.string(),
    signedAt: v.number(),
    validUntil: v.optional(v.string()),
  })
    .index("by_organization_and_athlete", ["organizationId", "athleteId"])
    .index("by_packet", ["packetId"]),
  signatureAuditEvents: defineTable({
    organizationId: v.id("organizations"),
    packetId: v.id("signaturePackets"),
    type: v.string(),
    data: v.optional(signatureAuditData),
    createdAt: v.number(),
  }).index("by_packet_and_time", ["packetId", "createdAt"]),
});

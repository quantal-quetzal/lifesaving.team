import { ConvexError, v } from "convex/values";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { internal } from "./_generated/api";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { requireMembership } from "./lib/authorization";
import {
  isGuardianRequired,
  isValidSignatureToken,
} from "../src/features/signatures/signatureState";

async function hash(value: string | Uint8Array) {
  const bytes =
    typeof value === "string" ? new TextEncoder().encode(value) : value;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function newToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export const publish = mutation({
  args: {
    squadId: v.id("squads"),
    entries: v.array(
      v.object({
        athleteId: v.id("athletes"),
        startDraftStorageId: v.id("_storage"),
        healthDraftStorageId: v.id("_storage"),
      }),
    ),
  },
  handler: async (ctx, { squadId, entries }) => {
    if (!entries.length || entries.length > 100)
      throw new ConvexError("INVALID_PACKET_SELECTION");
    if (
      new Set(entries.map(({ athleteId }) => athleteId)).size !== entries.length
    )
      throw new ConvexError("DUPLICATE_ATHLETE");
    const squad = await ctx.db.get(squadId);
    if (!squad) throw new ConvexError("SQUAD_NOT_FOUND");
    const { userId } = await requireMembership(ctx, squad.organizationId);
    const organization = await ctx.db.get(squad.organizationId);
    if (!organization) throw new ConvexError("ORGANIZATION_NOT_FOUND");
    const memberships = await ctx.db
      .query("squadMemberships")
      .withIndex("by_squad", (q) => q.eq("squadId", squadId))
      .collect();
    const squadAthleteIds = new Set(
      memberships.map(({ athleteId }) => athleteId),
    );
    const now = Date.now();
    const links = [];

    for (const entry of entries) {
      if (!squadAthleteIds.has(entry.athleteId))
        throw new ConvexError("ATHLETE_NOT_IN_SQUAD");
      const athlete = await ctx.db.get(entry.athleteId);
      if (
        !athlete ||
        athlete.organizationId !== squad.organizationId ||
        athlete.archived
      )
        throw new ConvexError("ATHLETE_NOT_FOUND");
      const certificates = await ctx.db
        .query("certificates")
        .withIndex("by_organization_and_athlete", (q) =>
          q
            .eq("organizationId", squad.organizationId)
            .eq("athleteId", athlete._id),
        )
        .collect();
      const [startDraft, healthDraft] = await Promise.all([
        ctx.storage.get(entry.startDraftStorageId),
        ctx.storage.get(entry.healthDraftStorageId),
      ]);
      if (!startDraft || !healthDraft)
        throw new ConvexError("DRAFT_DOCUMENT_NOT_FOUND");
      const snapshot = {
        athlete: {
          id: athlete._id,
          name: [athlete.firstName, athlete.lastName].filter(Boolean).join(" "),
          dateOfBirth: athlete.dateOfBirth,
          organizationEntryDate: athlete.organizationEntryDate ?? null,
          address: athlete.address ?? null,
        },
        certificates: certificates.map(({ type, date, examLocation }) => ({
          type,
          date,
          examLocation,
        })),
        organization: {
          name: organization.name,
          landesverband: organization.landesverband,
          bezirk: organization.bezirk,
          gliederung: organization.gliederung,
        },
        squad: { id: squad._id, name: squad.name, year: squad.year },
      };
      const existing = await ctx.db
        .query("signaturePackets")
        .withIndex("by_organization_and_athlete", (q) =>
          q
            .eq("organizationId", squad.organizationId)
            .eq("athleteId", athlete._id),
        )
        .collect();
      const sameYear = existing.filter(
        (packet) =>
          (packet.sourceSnapshot as { squad?: { year?: number } }).squad
            ?.year === squad.year,
      );
      for (const packet of sameYear) {
        if (
          packet.status === "AWAITING_SIGNATURES" ||
          packet.status === "SIGNING" ||
          packet.status === "READY_FOR_REVIEW" ||
          packet.status === "REJECTED"
        ) {
          await ctx.db.patch(packet._id, { status: "REVOKED", updatedAt: now });
          await ctx.db.insert("signatureAuditEvents", {
            organizationId: squad.organizationId,
            packetId: packet._id,
            type: "REVOKED",
            data: { reason: "Reissued" },
            createdAt: now,
          });
          await ctx.storage.delete(packet.startDraftStorageId);
          await ctx.storage.delete(packet.healthDraftStorageId);
        }
      }
      const token = newToken();
      const expiresAt = now + 14 * 24 * 60 * 60 * 1000;
      const packetId = await ctx.db.insert("signaturePackets", {
        organizationId: squad.organizationId,
        squadId,
        athleteId: athlete._id,
        status: "AWAITING_SIGNATURES",
        tokenHash: await hash(token),
        expiresAt,
        revision: Math.max(0, ...sameYear.map((packet) => packet.revision)) + 1,
        requiresGuardian: isGuardianRequired(athlete.dateOfBirth, squad.year),
        sourceSnapshot: snapshot,
        sourceHash: await hash(JSON.stringify(snapshot)),
        startDraftStorageId: entry.startDraftStorageId,
        healthDraftStorageId: entry.healthDraftStorageId,
        createdBy: userId,
        createdAt: now,
        updatedAt: now,
      });
      await ctx.db.insert("signatureAuditEvents", {
        organizationId: squad.organizationId,
        packetId,
        type: "PUBLISHED",
        data: { expiresAt },
        createdAt: now,
      });
      await ctx.scheduler.runAt(expiresAt, internal.signatures.expirePacket, {
        packetId,
      });
      links.push({
        packetId,
        athleteId: athlete._id,
        athleteName: snapshot.athlete.name,
        token,
        expiresAt,
      });
    }
    return links;
  },
});

export const expirePacket = internalMutation({
  args: { packetId: v.id("signaturePackets") },
  handler: async (ctx, { packetId }) => {
    const packet = await ctx.db.get(packetId);
    if (
      !packet ||
      packet.status !== "AWAITING_SIGNATURES" ||
      packet.expiresAt > Date.now()
    )
      return;
    await ctx.db.patch(packetId, { status: "EXPIRED", updatedAt: Date.now() });
    await ctx.db.insert("signatureAuditEvents", {
      organizationId: packet.organizationId,
      packetId,
      type: "EXPIRED",
      createdAt: Date.now(),
    });
  },
});

export const listForSquad = query({
  args: { squadId: v.id("squads") },
  handler: async (ctx, { squadId }) => {
    const squad = await ctx.db.get(squadId);
    if (!squad) return [];
    const { membership } = await requireMembership(ctx, squad.organizationId);
    const packets = await ctx.db
      .query("signaturePackets")
      .withIndex("by_organization_and_squad", (q) =>
        q.eq("organizationId", squad.organizationId).eq("squadId", squadId),
      )
      .order("desc")
      .collect();
    const latest = new Map<string, (typeof packets)[number]>();
    for (const packet of packets) {
      const current = latest.get(packet.athleteId);
      if (!current || packet.revision > current.revision)
        latest.set(packet.athleteId, packet);
    }
    return Promise.all(
      [...latest.values()].map(async (packet) => {
        const athlete = await ctx.db.get(packet.athleteId);
        const signatures = await ctx.db
          .query("packetSignatures")
          .withIndex("by_packet", (q) => q.eq("packetId", packet._id))
          .collect();
        return {
          id: packet._id,
          athleteId: packet.athleteId,
          athleteName: athlete
            ? [athlete.firstName, athlete.lastName].filter(Boolean).join(" ")
            : "Gelöschte:r Athlet:in",
          status: packet.status,
          expiresAt: packet.expiresAt,
          revision: packet.revision,
          requiresGuardian: packet.requiresGuardian,
          canReview: membership.role !== "COACH",
          healthHasRestrictions: packet.healthHasRestrictions ?? false,
          healthRestrictions: packet.healthRestrictions,
          signatures,
        };
      }),
    );
  },
});

export const listApprovedForAthlete = query({
  args: { athleteId: v.id("athletes") },
  handler: async (ctx, { athleteId }) => {
    const athlete = await ctx.db.get(athleteId);
    if (!athlete) return [];
    const { membership } = await requireMembership(ctx, athlete.organizationId);
    if (membership.role === "COACH") return [];

    const documents = await ctx.db
      .query("signedDocuments")
      .withIndex("by_organization_and_athlete", (q) =>
        q
          .eq("organizationId", athlete.organizationId)
          .eq("athleteId", athleteId),
      )
      .collect();
    const approvedDocuments = await Promise.all(
      documents.map(async (document) => {
        const packet = await ctx.db.get(document.packetId);
        if (!packet || packet.status !== "APPROVED") return null;
        const source = packet.sourceSnapshot as {
          squad?: { name?: string; year?: number };
        };
        return {
          id: document._id,
          packetId: document.packetId,
          type: document.type,
          signedAt: document.signedAt,
          validUntil: document.validUntil ?? null,
          squadName: source.squad?.name ?? "Kader",
          squadYear: source.squad?.year ?? null,
        };
      }),
    );
    return approvedDocuments
      .filter((document) => document !== null)
      .sort((left, right) => right.signedAt - left.signedAt);
  },
});

async function activePacket(ctx: QueryCtx | MutationCtx, token: string) {
  if (!isValidSignatureToken(token)) return null;
  const tokenHash = await hash(token);
  const packet = await ctx.db
    .query("signaturePackets")
    .withIndex("by_token_hash", (q) => q.eq("tokenHash", tokenHash))
    .unique();
  return packet &&
    packet.status === "AWAITING_SIGNATURES" &&
    packet.expiresAt > Date.now()
    ? packet
    : null;
}

export const publicPacket = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const packet = await activePacket(ctx, token);
    if (!packet) return null;
    const snapshot = packet.sourceSnapshot as {
      athlete: Record<string, unknown>;
      organization: Record<string, unknown>;
      squad: Record<string, unknown>;
      certificates: { type: string; date: string; examLocation: string }[];
    };
    return {
      id: packet._id,
      expiresAt: packet.expiresAt,
      requiresGuardian: packet.requiresGuardian,
      snapshot: {
        athlete: snapshot.athlete,
        organization: snapshot.organization,
        squad: snapshot.squad,
        certificates: snapshot.certificates,
      },
    };
  },
});

export const resolvePublicDraft = internalQuery({
  args: {
    token: v.string(),
    document: v.union(v.literal("start"), v.literal("health")),
  },
  handler: async (ctx, { token, document }) => {
    const packet = await activePacket(ctx, token);
    if (!packet) return null;
    return {
      storageId:
        document === "start"
          ? packet.startDraftStorageId
          : packet.healthDraftStorageId,
    };
  },
});

export const resolveAuthorizedDocument = internalQuery({
  args: {
    userId: v.id("users"),
    packetId: v.id("signaturePackets"),
    type: v.union(
      v.literal("START_AUTHORIZATION"),
      v.literal("HEALTH_SELF_DECLARATION"),
    ),
  },
  handler: async (ctx, { userId, packetId, type }) => {
    const packet = await ctx.db.get(packetId);
    if (
      !packet ||
      (packet.status !== "READY_FOR_REVIEW" && packet.status !== "APPROVED")
    )
      return null;
    const membership = await ctx.db
      .query("memberships")
      .withIndex("by_organization_and_user", (q) =>
        q.eq("organizationId", packet.organizationId).eq("userId", userId),
      )
      .unique();
    if (!membership || membership.role === "COACH") return null;
    const documents = await ctx.db
      .query("signedDocuments")
      .withIndex("by_packet", (q) => q.eq("packetId", packetId))
      .collect();
    const document = documents.find((item) => item.type === type);
    return document ? { storageId: document.storageId } : null;
  },
});

export const beginSigning = internalMutation({
  args: {
    token: v.string(),
    athleteName: v.string(),
    athleteSignature: v.string(),
    guardianName: v.optional(v.string()),
    guardianSignature: v.optional(v.string()),
    healthHasRestrictions: v.boolean(),
    healthRestrictions: v.optional(v.string()),
    confirmed: v.boolean(),
  },
  handler: async (ctx, input) => {
    const packet = await activePacket(ctx, input.token);
    if (!packet) throw new ConvexError("SIGNATURE_LINK_INVALID_OR_EXPIRED");
    const athleteName = input.athleteName.trim();
    const guardianName = input.guardianName?.trim();
    if (!input.confirmed || athleteName.length < 2 || athleteName.length > 255)
      throw new ConvexError("SIGNATURE_CONFIRMATION_REQUIRED");
    if (
      packet.requiresGuardian &&
      (!guardianName || guardianName.length < 2 || !input.guardianSignature)
    )
      throw new ConvexError("GUARDIAN_SIGNATURE_REQUIRED");
    if (
      !input.athleteSignature ||
      input.athleteSignature.length > 2_000_000 ||
      !input.athleteSignature.startsWith("data:image/png;base64,")
    )
      throw new ConvexError("INVALID_SIGNATURE_IMAGE");
    if (
      input.guardianSignature &&
      (input.guardianSignature.length > 2_000_000 ||
        !input.guardianSignature.startsWith("data:image/png;base64,"))
    )
      throw new ConvexError("INVALID_SIGNATURE_IMAGE");
    const restrictions = input.healthRestrictions?.trim();
    if (input.healthHasRestrictions && !restrictions)
      throw new ConvexError("HEALTH_RESTRICTIONS_REQUIRED");
    if (restrictions && restrictions.length > 1000)
      throw new ConvexError("HEALTH_RESTRICTIONS_TOO_LONG");
    const now = Date.now();
    await ctx.db.patch(packet._id, {
      status: "SIGNING",
      healthHasRestrictions: input.healthHasRestrictions,
      healthRestrictions: restrictions,
      updatedAt: now,
    });
    await ctx.scheduler.runAfter(
      5 * 60 * 1000,
      internal.signatures.resetTimedOutSigning,
      { packetId: packet._id },
    );
    return {
      packetId: packet._id,
      startDraftStorageId: packet.startDraftStorageId,
      healthDraftStorageId: packet.healthDraftStorageId,
      athleteName,
      guardianName,
      athleteSignature: input.athleteSignature,
      guardianSignature: input.guardianSignature,
      healthHasRestrictions: input.healthHasRestrictions,
      healthRestrictions: restrictions,
    };
  },
});

export const finishSigning = internalMutation({
  args: {
    packetId: v.id("signaturePackets"),
    athleteName: v.string(),
    guardianName: v.optional(v.string()),
    healthHasRestrictions: v.boolean(),
    healthRestrictions: v.optional(v.string()),
    startSignedStorageId: v.id("_storage"),
    healthSignedStorageId: v.id("_storage"),
    startHash: v.string(),
    healthHash: v.string(),
    healthValidUntil: v.string(),
  },
  handler: async (ctx, input) => {
    const packet = await ctx.db.get(input.packetId);
    if (!packet || packet.status !== "SIGNING")
      throw new ConvexError("SIGNATURE_REQUEST_CHANGED");
    const now = Date.now();
    await ctx.db.patch(packet._id, {
      status: "READY_FOR_REVIEW",
      startSignedStorageId: input.startSignedStorageId,
      healthSignedStorageId: input.healthSignedStorageId,
      healthHasRestrictions: input.healthHasRestrictions,
      healthRestrictions: input.healthRestrictions,
      completedAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("packetSignatures", {
      organizationId: packet.organizationId,
      packetId: packet._id,
      role: "ATHLETE",
      signerName: input.athleteName,
      signedAt: now,
    });
    if (input.guardianName)
      await ctx.db.insert("packetSignatures", {
        organizationId: packet.organizationId,
        packetId: packet._id,
        role: "GUARDIAN",
        signerName: input.guardianName,
        signedAt: now,
      });
    await ctx.db.insert("signedDocuments", {
      organizationId: packet.organizationId,
      athleteId: packet.athleteId,
      packetId: packet._id,
      type: "START_AUTHORIZATION",
      storageId: input.startSignedStorageId,
      sha256: input.startHash,
      signedAt: now,
      validUntil:
        String(
          (packet.sourceSnapshot as { squad: { year: number } }).squad.year,
        ) + "-12-31",
    });
    await ctx.db.insert("signedDocuments", {
      organizationId: packet.organizationId,
      athleteId: packet.athleteId,
      packetId: packet._id,
      type: "HEALTH_SELF_DECLARATION",
      storageId: input.healthSignedStorageId,
      sha256: input.healthHash,
      signedAt: now,
      validUntil: input.healthValidUntil,
    });
    await ctx.db.insert("signatureAuditEvents", {
      organizationId: packet.organizationId,
      packetId: packet._id,
      type: "SIGNED",
      data: {
        roles: input.guardianName ? ["ATHLETE", "GUARDIAN"] : ["ATHLETE"],
        healthHasRestrictions: input.healthHasRestrictions,
      },
      createdAt: now,
    });
  },
});

export const resetFailedSigning = internalMutation({
  args: { packetId: v.id("signaturePackets") },
  handler: async (ctx, { packetId }) => {
    const packet = await ctx.db.get(packetId);
    if (!packet || packet.status !== "SIGNING") return;
    await ctx.db.patch(packetId, {
      status:
        packet.expiresAt <= Date.now() ? "EXPIRED" : "AWAITING_SIGNATURES",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("signatureAuditEvents", {
      organizationId: packet.organizationId,
      packetId,
      type: "SIGNING_FAILED",
      createdAt: Date.now(),
    });
  },
});

export const resetTimedOutSigning = internalMutation({
  args: { packetId: v.id("signaturePackets") },
  handler: async (ctx, { packetId }) => {
    const packet = await ctx.db.get(packetId);
    if (!packet || packet.status !== "SIGNING") return;
    await ctx.db.patch(packetId, {
      status:
        packet.expiresAt <= Date.now() ? "EXPIRED" : "AWAITING_SIGNATURES",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("signatureAuditEvents", {
      organizationId: packet.organizationId,
      packetId,
      type: "SIGNING_TIMED_OUT",
      createdAt: Date.now(),
    });
  },
});

export const review = mutation({
  args: {
    packetId: v.id("signaturePackets"),
    approve: v.boolean(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, { packetId, approve, reason }) => {
    const packet = await ctx.db.get(packetId);
    if (!packet) throw new ConvexError("PACKET_NOT_FOUND");
    const { userId, membership } = await requireMembership(
      ctx,
      packet.organizationId,
    );
    if (membership.role === "COACH")
      throw new ConvexError("ORGANIZATION_ADMIN_REQUIRED");
    const normalizedReason = reason?.trim();
    if (packet.status !== "READY_FOR_REVIEW")
      throw new ConvexError("PACKET_NOT_READY_FOR_REVIEW");
    if (!approve && !normalizedReason)
      throw new ConvexError("REJECTION_REASON_REQUIRED");
    if (normalizedReason && normalizedReason.length > 1000)
      throw new ConvexError("REJECTION_REASON_TOO_LONG");
    const now = Date.now();
    await ctx.db.patch(packetId, {
      status: approve ? "APPROVED" : "REJECTED",
      rejectionReason: approve ? undefined : normalizedReason,
      reviewedBy: userId,
      reviewedAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("signatureAuditEvents", {
      organizationId: packet.organizationId,
      packetId,
      type: approve ? "APPROVED" : "REJECTED",
      data: normalizedReason ? { reason: normalizedReason } : undefined,
      createdAt: now,
    });
  },
});

import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { components } from "./_generated/api";
import { landesverbaende } from "../src/domain/organizations";
import { normalizeRequiredName } from "./lib/validation";
import { requireMembership, requireOrganizationAdmin } from "./lib/authorization";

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
    const organizations = await Promise.all(memberships.map(async (membership) => ({
      organization: await ctx.db.get(membership.organizationId),
      role: membership.role,
    })));
    return organizations.filter((item): item is { organization: Doc<"organizations">; role: "OWNER" | "ADMIN" | "COACH" } => item.organization !== null);
  },
});

export const update = mutation({
  args: { organizationId: v.id("organizations"), ...organizationFields },
  handler: async (ctx, input) => {
    await requireOrganizationAdmin(ctx, input.organizationId);
    const name = normalizeRequiredName(input.name);
    const bezirk = normalizeRequiredName(input.bezirk);
    const gliederung = normalizeRequiredName(input.gliederung);
    if (!name || !bezirk || !gliederung || !landesverbaende.some((item) => item === input.landesverband)) throw new ConvexError("REQUIRED_FIELDS");
    await ctx.db.patch(input.organizationId, { name, bezirk, gliederung, landesverband: input.landesverband });
  },
});

export const members = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    const rows = await ctx.db.query("memberships").withIndex("by_organization_and_user", (q) => q.eq("organizationId", organizationId)).collect();
    return Promise.all(rows.map(async ({ userId, role, _id }) => ({
      _id, userId, role,
      email: await ctx.runQuery(components.authEmail.verifiedEmails.getPrimaryEmail, { userId }),
    })));
  },
});

export const changeRole = mutation({
  args: { membershipId: v.id("memberships"), role: v.union(v.literal("ADMIN"), v.literal("COACH")) },
  handler: async (ctx, { membershipId, role }) => {
    const target = await ctx.db.get(membershipId);
    if (!target) throw new ConvexError("MEMBERSHIP_NOT_FOUND");
    await requireOrganizationAdmin(ctx, target.organizationId);
    if (target.role === "OWNER") throw new ConvexError("OWNER_ROLE_IMMUTABLE");
    await ctx.db.patch(membershipId, { role });
  },
});

export const listInvitations = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireOrganizationAdmin(ctx, organizationId);
    return ctx.db.query("invitations").withIndex("by_organization", (q) => q.eq("organizationId", organizationId)).collect();
  },
});

export const createInvitation = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    const { userId } = await requireOrganizationAdmin(ctx, organizationId);
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const now = Date.now();
    const invitationId = await ctx.db.insert("invitations", { organizationId, token, createdBy: userId, createdAt: now, expiresAt: now + 7 * 24 * 60 * 60 * 1000 });
    return { invitationId, token };
  },
});

export const revokeInvitation = mutation({
  args: { invitationId: v.id("invitations") },
  handler: async (ctx, { invitationId }) => {
    const invitation = await ctx.db.get(invitationId);
    if (!invitation) return;
    await requireOrganizationAdmin(ctx, invitation.organizationId);
    await ctx.db.delete(invitationId);
  },
});

export const invitationByToken = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const invitation = await ctx.db.query("invitations").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (!invitation || invitation.expiresAt <= Date.now()) return null;
    const organization = await ctx.db.get(invitation.organizationId);
    return organization ? { organizationId: organization._id, organizationName: organization.name } : null;
  },
});

export const acceptInvitation = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("UNAUTHENTICATED");
    const invitation = await ctx.db.query("invitations").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (!invitation || invitation.expiresAt <= Date.now()) throw new ConvexError("INVITATION_INVALID");
    const existing = await ctx.db.query("memberships").withIndex("by_organization_and_user", (q) => q.eq("organizationId", invitation.organizationId).eq("userId", userId)).unique();
    if (!existing) await ctx.db.insert("memberships", { organizationId: invitation.organizationId, userId, role: "COACH", createdAt: Date.now() });
    return invitation.organizationId;
  },
});

const examinerFields = { name: v.string(), licenseNumber: v.string() };
export const examiners = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    return ctx.db.query("examiners").withIndex("by_organization_and_name", (q) => q.eq("organizationId", organizationId)).collect();
  },
});
export const saveExaminer = mutation({
  args: { organizationId: v.id("organizations"), examinerId: v.optional(v.id("examiners")), ...examinerFields },
  handler: async (ctx, input) => {
    await requireOrganizationAdmin(ctx, input.organizationId);
    const name = normalizeRequiredName(input.name);
    if (!name) throw new ConvexError("NAME_REQUIRED");
    const values = { name, licenseNumber: input.licenseNumber.trim(), updatedAt: Date.now() };
    if (input.examinerId) {
      const existing = await ctx.db.get(input.examinerId);
      if (!existing || existing.organizationId !== input.organizationId) throw new ConvexError("EXAMINER_NOT_FOUND");
      await ctx.db.patch(input.examinerId, values);
      return input.examinerId;
    }
    return ctx.db.insert("examiners", { organizationId: input.organizationId, ...values, createdAt: Date.now() });
  },
});
export const deleteExaminer = mutation({
  args: { examinerId: v.id("examiners") },
  handler: async (ctx, { examinerId }) => {
    const examiner = await ctx.db.get(examinerId);
    if (!examiner) return;
    await requireOrganizationAdmin(ctx, examiner.organizationId);
    const certificates = await ctx.db.query("certificates").withIndex("by_examiner", (q) => q.eq("examinerId", examinerId)).take(1);
    if (certificates.length > 0) throw new ConvexError("EXAMINER_IN_USE");
    await ctx.db.delete(examinerId);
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

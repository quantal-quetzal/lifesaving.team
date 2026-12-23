import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireMembership, normalizeRequiredName } from "./lib/authorization";

const validDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value <= new Date().toISOString().slice(0, 10);
};

export const generateUploadUrl = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    return ctx.storage.generateUploadUrl();
  },
});

export const saveAthletePhoto = mutation({
  args: { athleteId: v.id("athletes"), storageId: v.union(v.id("_storage"), v.null()), mimeType: v.union(v.literal("image/jpeg"), v.literal("image/png"), v.null()) },
  handler: async (ctx, { athleteId, storageId, mimeType }) => {
    const athlete = await ctx.db.get(athleteId);
    if (!athlete) throw new ConvexError("ATHLETE_NOT_FOUND");
    await requireMembership(ctx, athlete.organizationId);
    if ((storageId === null) !== (mimeType === null)) throw new ConvexError("INVALID_PHOTO");
    if (athlete.photoStorageId && athlete.photoStorageId !== storageId) await ctx.storage.delete(athlete.photoStorageId);
    await ctx.db.patch(athleteId, { photoStorageId: storageId ?? undefined, photoMimeType: mimeType, updatedAt: Date.now() });
  },
});

export const saveCertificate = mutation({
  args: { organizationId: v.id("organizations"), athleteId: v.id("athletes"), certificateId: v.optional(v.id("certificates")), type: v.string(), date: v.string(), examLocation: v.string(), examinerId: v.union(v.id("examiners"), v.null()) },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const athlete = await ctx.db.get(input.athleteId);
    if (!athlete || athlete.organizationId !== input.organizationId) throw new ConvexError("ATHLETE_NOT_FOUND");
    if (!normalizeRequiredName(input.type) || !validDate(input.date)) throw new ConvexError("INVALID_CERTIFICATE");
    if (input.examinerId) {
      const examiner = await ctx.db.get(input.examinerId);
      if (!examiner || examiner.organizationId !== input.organizationId) throw new ConvexError("EXAMINER_NOT_FOUND");
    }
    const values = { organizationId: input.organizationId, athleteId: input.athleteId, type: input.type, date: input.date, examLocation: input.examLocation.trim(), examinerId: input.examinerId, updatedAt: Date.now() };
    if (input.certificateId) {
      const current = await ctx.db.get(input.certificateId);
      if (!current || current.organizationId !== input.organizationId || current.athleteId !== input.athleteId) throw new ConvexError("CERTIFICATE_NOT_FOUND");
      await ctx.db.patch(input.certificateId, values);
      return input.certificateId;
    }
    return ctx.db.insert("certificates", { ...values, createdAt: Date.now() });
  },
});

export const deleteCertificate = mutation({
  args: { certificateId: v.id("certificates") },
  handler: async (ctx, { certificateId }) => {
    const item = await ctx.db.get(certificateId);
    if (!item) return;
    await requireMembership(ctx, item.organizationId);
    await ctx.db.delete(certificateId);
  },
});

export const saveHealthDeclaration = mutation({
  args: { organizationId: v.id("organizations"), athleteId: v.id("athletes"), declarationId: v.optional(v.id("healthDeclarations")), signedAt: v.string(), storageId: v.id("_storage"), fileName: v.string(), mimeType: v.union(v.literal("application/pdf"), v.literal("image/jpeg"), v.literal("image/png")) },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const athlete = await ctx.db.get(input.athleteId);
    if (!athlete || athlete.organizationId !== input.organizationId) throw new ConvexError("ATHLETE_NOT_FOUND");
    if (!validDate(input.signedAt) || !normalizeRequiredName(input.fileName)) throw new ConvexError("INVALID_HEALTH_DECLARATION");
    const values = { organizationId: input.organizationId, athleteId: input.athleteId, signedAt: input.signedAt, storageId: input.storageId, fileName: input.fileName.trim(), mimeType: input.mimeType, updatedAt: Date.now() };
    if (input.declarationId) {
      const current = await ctx.db.get(input.declarationId);
      if (!current || current.organizationId !== input.organizationId || current.athleteId !== input.athleteId) throw new ConvexError("HEALTH_DECLARATION_NOT_FOUND");
      if (current.storageId !== input.storageId) await ctx.storage.delete(current.storageId);
      await ctx.db.patch(input.declarationId, values);
      return input.declarationId;
    }
    return ctx.db.insert("healthDeclarations", { ...values, createdAt: Date.now() });
  },
});

export const deleteHealthDeclaration = mutation({
  args: { declarationId: v.id("healthDeclarations") },
  handler: async (ctx, { declarationId }) => {
    const item = await ctx.db.get(declarationId);
    if (!item) return;
    await requireMembership(ctx, item.organizationId);
    await ctx.storage.delete(item.storageId);
    await ctx.db.delete(declarationId);
  },
});

export const saveSquad = mutation({
  args: { organizationId: v.id("organizations"), squadId: v.optional(v.id("squads")), name: v.string(), year: v.number() },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const name = normalizeRequiredName(input.name);
    if (!name || !Number.isInteger(input.year) || input.year < 1900 || input.year > 2200) throw new ConvexError("INVALID_SQUAD");
    const values = { organizationId: input.organizationId, name, year: input.year, updatedAt: Date.now() };
    if (input.squadId) {
      const current = await ctx.db.get(input.squadId);
      if (!current || current.organizationId !== input.organizationId) throw new ConvexError("SQUAD_NOT_FOUND");
      await ctx.db.patch(input.squadId, values);
      return input.squadId;
    }
    return ctx.db.insert("squads", { ...values, createdAt: Date.now() });
  },
});

export const deleteSquad = mutation({
  args: { squadId: v.id("squads") },
  handler: async (ctx, { squadId }) => {
    const squad = await ctx.db.get(squadId);
    if (!squad) return;
    await requireMembership(ctx, squad.organizationId);
    const memberships = await ctx.db.query("squadMemberships").withIndex("by_squad", (q) => q.eq("squadId", squadId)).collect();
    await Promise.all(memberships.map((item) => ctx.db.delete(item._id)));
    await ctx.db.delete(squadId);
  },
});

export const changeSquadMembers = mutation({
  args: { squadId: v.id("squads"), athleteIds: v.array(v.id("athletes")), add: v.boolean() },
  handler: async (ctx, { squadId, athleteIds, add }) => {
    const squad = await ctx.db.get(squadId);
    if (!squad) throw new ConvexError("SQUAD_NOT_FOUND");
    await requireMembership(ctx, squad.organizationId);
    const uniqueIds = [...new Set(athleteIds)];
    for (const athleteId of uniqueIds) {
      const athlete = await ctx.db.get(athleteId);
      if (!athlete || athlete.organizationId !== squad.organizationId) throw new ConvexError("ATHLETE_NOT_FOUND");
      const existing = await ctx.db.query("squadMemberships").withIndex("by_squad_and_athlete", (q) => q.eq("squadId", squadId).eq("athleteId", athleteId)).unique();
      if (add && !existing) await ctx.db.insert("squadMemberships", { organizationId: squad.organizationId, squadId, athleteId, createdAt: Date.now() });
      if (!add && existing) await ctx.db.delete(existing._id);
    }
  },
});

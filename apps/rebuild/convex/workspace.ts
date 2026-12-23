import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireMembership } from "./lib/authorization";

export const snapshot = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    const [athletes, examiners, certificates, declarations, squads, memberships] = await Promise.all([
      ctx.db.query("athletes").withIndex("by_organization", (q) => q.eq("organizationId", organizationId)).collect(),
      ctx.db.query("examiners").withIndex("by_organization_and_name", (q) => q.eq("organizationId", organizationId)).collect(),
      ctx.db.query("certificates").withIndex("by_organization_and_athlete", (q) => q.eq("organizationId", organizationId)).collect(),
      ctx.db.query("healthDeclarations").withIndex("by_organization_and_athlete", (q) => q.eq("organizationId", organizationId)).collect(),
      ctx.db.query("squads").withIndex("by_organization_and_year_and_name", (q) => q.eq("organizationId", organizationId)).collect(),
      ctx.db.query("squadMemberships").withIndex("by_organization_and_athlete", (q) => q.eq("organizationId", organizationId)).collect(),
    ]);
    return {
      athletes: await Promise.all(athletes.map(async (item) => ({
        id: item._id, organizationId: item.organizationId, name: [item.firstName, item.lastName].filter(Boolean).join(" "),
        dateOfBirth: item.dateOfBirth, gender: item.gender, address: item.address ?? null,
        organizationEntryDate: item.organizationEntryDate ?? null, archived: item.archived,
        passportPhotoUrl: item.photoStorageId ? await ctx.storage.getUrl(item.photoStorageId) : null,
        passportPhotoMimeType: item.photoMimeType ?? null,
      }))),
      examiners: examiners.map((item) => ({ id: item._id, organizationId: item.organizationId, name: item.name, licenseNumber: item.licenseNumber })),
      certificates: certificates.map((item) => ({ id: item._id, organizationId: item.organizationId, athleteId: item.athleteId, type: item.type, date: item.date, examLocation: item.examLocation, examinerId: item.examinerId })),
      healthDeclarations: await Promise.all(declarations.map(async (item) => ({
        id: item._id, organizationId: item.organizationId, athleteId: item.athleteId, signedAt: item.signedAt,
        fileUrl: await ctx.storage.getUrl(item.storageId), fileName: item.fileName, mimeType: item.mimeType,
      }))),
      squads: squads.map((item) => ({ id: item._id, organizationId: item.organizationId, name: item.name, year: item.year })),
      squadMemberships: memberships.map((item) => ({ organizationId: item.organizationId, squadId: item.squadId, athleteId: item.athleteId })),
    };
  },
});

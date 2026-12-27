import { getAuthUserId } from "@convex-dev/auth/server";
import {
  parseJsonl,
  previewImport,
  checkSize,
} from "../src/features/training/archive/contract";
import { organizationMaterials, verifyIds } from "./lib/materials";
import { ConvexError, v } from "convex/values";
import {
  query,
  mutation,
  internalMutation,
  type QueryCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireMembership } from "./lib/authorization";
import {
  changeEntry,
  mergeBundle,
  parseBundle,
  personalBundle,
  checkedBundle,
} from "../src/features/training/library/contract";

async function load(ctx: QueryCtx, groupId: Id<"trainingGroups">) {
  const group = await ctx.db.get("trainingGroups", groupId);
  if (!group) throw new ConvexError("GROUP_NOT_FOUND");
  const { userId } = await requireMembership(ctx, group.organizationId);
  const doc = await ctx.db
    .query("trainingLibraries")
    .withIndex("by_group_coach", (q) =>
      q.eq("groupId", groupId).eq("coachId", userId),
    )
    .unique();
  return { doc, userId, organizationId: group.organizationId };
}
const groupId = v.id("trainingGroups");
export const read = query({
  args: { groupId },
  handler: async (ctx, { groupId }) => {
    const { doc } = await load(ctx, groupId);
    return {
      revision: doc?.revision ?? 0,
      bundle: doc
        ? JSON.stringify(personalBundle(parseBundle(doc.bundle)))
        : '{"version":2,"entries":[]}',
    };
  },
});
export const update = mutation({
  args: {
    groupId,
    revision: v.number(),
    action: v.union(
      v.object({ kind: v.literal("import"), json: v.string() }),
      v.object({
        kind: v.literal("rename"),
        id: v.string(),
        title: v.string(),
      }),
      v.object({ kind: v.literal("remove"), id: v.string() }),
    ),
  },
  handler: async (ctx, { groupId, revision, action }) => {
    const { doc, userId, organizationId } = await load(ctx, groupId);
    if (revision !== (doc?.revision ?? 0)) throw new ConvexError("CONFLICT");
    const current = doc
      ? personalBundle(parseBundle(doc.bundle))
      : { version: 2 as const, entries: [] };
    let bundle: string;
    try {
      if (action.kind === "import") {
        const incoming = parseBundle(action.json);
        if (incoming.entries.length !== personalBundle(incoming).entries.length)
          throw Error("Beispieldaten können nicht importiert werden.");
        const { catalog } = await organizationMaterials(ctx, organizationId);
        for (const entry of incoming.entries)
          if (entry.kind === "block") verifyIds(entry.equipment, catalog.all);
        const result = mergeBundle(current, incoming);
        if (!result.added) return;
        bundle = JSON.stringify(result.bundle);
      } else {
        bundle = JSON.stringify(changeEntry(current, action));
      }
    } catch (error) {
      throw new ConvexError(
        error instanceof Error ? error.message : "INVALID_IMPORT",
      );
    }
    if (doc)
      await ctx.db.patch("trainingLibraries", doc._id, {
        revision: revision + 1,
        bundle,
      });
    else
      await ctx.db.insert("trainingLibraries", {
        groupId,
        coachId: userId,
        revision: 1,
        bundle,
      });
  },
});

// An archive belongs to the signed-in author across all groups and organisations.
async function personalArchive(ctx: QueryCtx) {
  const owner = await getAuthUserId(ctx);
  if (!owner) throw new ConvexError("UNAUTHENTICATED");
  const version = await ctx.db
    .query("archiveVersions")
    .withIndex("by_owner", (q) => q.eq("owner", owner))
    .unique();
  const rows = await ctx.db
    .query("archivedSessions")
    .withIndex("by_owner_id", (q) => q.eq("owner", owner))
    .collect();
  return { owner, version, rows, revision: version?.revision ?? 0 };
}
export const archive = query({
  args: {},
  handler: async (ctx) => {
    const { revision, rows } = await personalArchive(ctx);
    return {
      revision,
      rows: rows.map(({ externalId, json }) => ({ externalId, json })),
    };
  },
});
export const changeArchive = mutation({
  args: {
    revision: v.number(),
    action: v.union(
      v.object({
        kind: v.literal("import"),
        jsonl: v.string(),
        replace: v.boolean(),
      }),
      v.object({ kind: v.literal("remove"), id: v.string() }),
    ),
  },
  handler: async (ctx, { revision, action }) => {
    const {
      owner,
      version,
      rows,
      revision: current,
    } = await personalArchive(ctx);
    if (current !== revision) throw new ConvexError("CONFLICT");
    const byId = new Map(rows.map((r) => [r.externalId, r]));
    let count = 0;
    if (action.kind === "remove") {
      const row = byId.get(action.id);
      if (!row) throw new ConvexError("MISSING");
      await ctx.db.delete("archivedSessions", row._id);
      count = 1;
    } else {
      let changes;
      try {
        const preview = previewImport(rows, parseJsonl(action.jsonl));
        changes = preview.rows.filter(
          (r) =>
            r.status === "new" || (action.replace && r.status === "changed"),
        );
        const enc = new TextEncoder();
        const bytes = (s: string) => enc.encode(s).length + 1;
        const total =
          rows.reduce((n, r) => n + bytes(r.json), 0) +
          changes.reduce(
            (n, r) => n + bytes(r.json) - (r.previous ? bytes(r.previous) : 0),
            0,
          );
        checkSize(total, rows.length + preview.added);
      } catch (e) {
        throw new ConvexError(
          e instanceof Error ? e.message : "INVALID_IMPORT",
        );
      }
      for (const { session, json } of changes) {
        const row = byId.get(session.id);
        if (row) await ctx.db.patch("archivedSessions", row._id, { json });
        else
          await ctx.db.insert("archivedSessions", {
            owner,
            externalId: session.id,
            json,
          });
        count++;
      }
    }
    if (count) {
      if (version)
        await ctx.db.patch("archiveVersions", version._id, {
          revision: revision + 1,
        });
      else await ctx.db.insert("archiveVersions", { owner, revision: 1 });
    }
    return count;
  },
});

// One-off, idempotent cleanup. Abort on dependent personal entries instead
// of erasing or orphaning them. Never touch archived sessions or slot settings.
export const purgeStarter = internalMutation({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("trainingLibraries").take(101);
    if (docs.length > 100) throw new ConvexError("MIGRATION_SCOPE");
    let removed = 0;
    for (const doc of docs) {
      const before = parseBundle(doc.bundle);
      const after = personalBundle(before);
      if (before.entries.length === after.entries.length) continue;
      checkedBundle(after.entries);
      await ctx.db.patch(doc._id, {
        bundle: JSON.stringify(after),
        revision: doc.revision + 1,
      });
      removed += before.entries.length - after.entries.length;
    }
    return { removed };
  },
});

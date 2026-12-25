import { v, ConvexError } from "convex/values";
import {
  query,
  mutation,
  type QueryCtx,
  type MutationCtx,
} from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { requireMembership } from "./lib/authorization";
import { timing, slot } from "./lib/schedule";
import { plainDay, weekMonday } from "../src/features/training/planningDates";
import {
  berlinNow,
  validTiming,
  overlaps,
  offsetDate,
  candidates,
  templateDifferences,
  transferFields,
} from "../src/features/training/weekModel";

const groupId = v.id("trainingGroups");
const identity = {
  groupId,
  id: v.id("trainingSessions"),
  revision: v.number(),
};
function fail(code: string): never {
  throw new ConvexError(code);
}
async function authorize(ctx: QueryCtx, id: Id<"trainingGroups">) {
  const group = await ctx.db.get("trainingGroups", id);
  if (!group) fail("GROUP_NOT_FOUND");
  await requireMembership(ctx, group.organizationId);
  return group;
}
function validateDate(date: string) {
  if (
    !Number.isFinite(plainDay(date)) ||
    date < "1899-01-01" ||
    date > "2202-12-31"
  )
    fail("INVALID_DATE");
}
function validateMonday(date: string) {
  validateDate(date);
  if (weekMonday(date) !== date) fail("INVALID_DATE");
}
const marked = (ctx: QueryCtx, id: Id<"trainingGroups">, monday: string) =>
  ctx.db
    .query("scheduledWeeks")
    .withIndex("by_group_week", (q) => q.eq("groupId", id).eq("monday", monday))
    .unique();
async function mark(
  ctx: MutationCtx,
  groupId: Id<"trainingGroups">,
  date: string,
) {
  const monday = weekMonday(date);
  if (!(await marked(ctx, groupId, monday)))
    await ctx.db.insert("scheduledWeeks", { groupId, monday });
}
export const week = query({
  args: { groupId, monday: v.string() },
  handler: async (ctx, { groupId, monday }) => {
    const group = await authorize(ctx, groupId);
    validateMonday(monday);
    const sessions = await ctx.db
      .query("trainingSessions")
      .withIndex("by_group_date", (q) =>
        q
          .eq("groupId", groupId)
          .gte("date", monday)
          .lt("date", offsetDate(monday, 7)),
      )
      .collect();
    return {
      sessions,
      slots: group.normalWeek ?? [],
      revision: group.weekRevision ?? 0,
      protectedWeek: Boolean(await marked(ctx, groupId, monday)),
    };
  },
});
export const upcoming = query({
  args: { groupId, date: v.string(), time: v.string() },
  handler: async (ctx, { groupId, date, time }) => {
    await authorize(ctx, groupId);
    validateDate(date);
    const today = await ctx.db
      .query("trainingSessions")
      .withIndex("by_group_date", (q) =>
        q.eq("groupId", groupId).eq("date", date).gte("time", time),
      )
      .first();
    return (
      today ??
      (await ctx.db
        .query("trainingSessions")
        .withIndex("by_group_date", (q) =>
          q.eq("groupId", groupId).gt("date", date),
        )
        .first())
    );
  },
});
export const saveTemplate = mutation({
  args: { groupId, revision: v.number(), slots: v.array(slot) },
  handler: async (ctx, { groupId, revision, slots }) => {
    const group = await authorize(ctx, groupId);
    if ((group.weekRevision ?? 0) !== revision) fail("CONFLICT");
    if (
      slots.length > 35 ||
      new Set(slots.map((s) => s.id)).size !== slots.length
    )
      fail("INVALID_SLOT");
    for (const [i, s] of slots.entries()) {
      if (
        !s.id ||
        s.id.length > 64 ||
        !Number.isInteger(s.weekday) ||
        s.weekday < 1 ||
        s.weekday > 7 ||
        !validTiming(s)
      )
        fail("INVALID_SLOT");
      if (
        slots
          .slice(0, i)
          .some((other) => other.weekday === s.weekday && overlaps(other, s))
      )
        fail("OVERLAP");
    }
    await ctx.db.patch("trainingGroups", groupId, {
      normalWeek: slots,
      weekRevision: revision + 1,
    });
  },
});
const batchArgs = {
  groupId,
  monday: v.string(),
  count: v.number(),
  from: v.optional(v.string()),
  to: v.optional(v.string()),
};
type Bounds = { from?: string; to?: string };
function validateRange(
  monday: string,
  count: number,
  { from = monday, to }: Bounds,
) {
  validateMonday(monday);
  if (!Number.isInteger(count) || count < 1 || count > 104)
    fail("INVALID_SLOT");
  const end = to ?? offsetDate(monday, count * 7 - 1);
  validateDate(from);
  validateDate(end);
  if (
    from > end ||
    weekMonday(from) !== monday ||
    weekMonday(end) !== offsetDate(monday, (count - 1) * 7)
  )
    fail("INVALID_DATE");
  return { from, to: end };
}
async function batch(
  ctx: QueryCtx,
  group: Doc<"trainingGroups">,
  monday: string,
  count: number,
  bounds: Bounds,
) {
  const groupId = group._id;
  const { from, to } = validateRange(monday, count, bounds);

  const now = berlinNow(Date.now());
  const additions: { start: string; rows: ReturnType<typeof candidates> }[] =
    [];
  const skipped: string[] = [];
  for (let i = 0; i < count; i++) {
    const start = offsetDate(monday, i * 7);
    validateMonday(start);
    const rows = candidates(group.normalWeek ?? [], start, now).filter(
      (row) => row.date >= from && row.date <= to,
    );

    if (!rows.length || (await marked(ctx, groupId, start))) {
      skipped.push(start);
      continue;
    }
    const existing = await ctx.db
      .query("trainingSessions")
      .withIndex("by_group_date", (q) =>
        q
          .eq("groupId", groupId)
          .gte("date", start)
          .lt("date", offsetDate(start, 7)),
      )
      .first();

    if (existing) skipped.push(start);
    else additions.push({ start, rows });
  }
  const sessions = additions.reduce((sum, w) => sum + w.rows.length, 0);
  return { additions, skipped, sessions };
}
export const previewTemplate = query({
  args: batchArgs,
  handler: async (ctx, { groupId, monday, count, ...bounds }) => {
    const group = await authorize(ctx, groupId);
    const { sessions, skipped } = await batch(
      ctx,
      group,
      monday,
      count,
      bounds,
    );
    return { sessions, skipped, revision: group.weekRevision ?? 0 };
  },
});
export const applyTemplate = mutation({
  args: { ...batchArgs, revision: v.number() },
  handler: async (ctx, { groupId, monday, count, revision, ...bounds }) => {
    const group = await authorize(ctx, groupId);
    if (group.weekRevision !== revision || !group.normalWeek?.length)
      fail("CONFLICT");
    const { additions, sessions, skipped } = await batch(
      ctx,
      group,
      monday,
      count,
      bounds,
    );
    for (const { start, rows } of additions) {
      await ctx.db.insert("scheduledWeeks", { groupId, monday: start });
      for (const row of rows)
        await ctx.db.insert("trainingSessions", {
          ...row,
          groupId,
          revision: 1,
          plan: "",
        });
    }
    return { weeks: additions.length, sessions, skipped: skipped.length };
  },
});
async function current(
  ctx: MutationCtx,
  input: {
    groupId: Id<"trainingGroups">;
    id: Id<"trainingSessions">;
    revision: number;
  },
) {
  const row = await ctx.db.get("trainingSessions", input.id);
  if (!row || row.groupId !== input.groupId || row.revision !== input.revision)
    fail("CONFLICT");
  return row;
}
export const saveSession = mutation({
  args: {
    groupId,
    existing: v.optional(v.object({ id: identity.id, revision: v.number() })),
    date: v.string(),
    ...timing,
  },
  handler: async (ctx, { groupId, existing, date, ...fields }) => {
    await authorize(ctx, groupId);
    validateDate(date);
    if (!validTiming(fields)) fail("INVALID_SLOT");
    const row = existing ? await current(ctx, { groupId, ...existing }) : null;
    const others = await ctx.db
      .query("trainingSessions")
      .withIndex("by_group_date", (q) =>
        q.eq("groupId", groupId).eq("date", date),
      )
      .collect();
    if (
      others.some((other) => other._id !== row?._id && overlaps(other, fields))
    )
      fail("OVERLAP");
    await mark(ctx, groupId, date);
    if (row) {
      await ctx.db.patch("trainingSessions", row._id, {
        date,
        ...fields,
        poolMeters: fields.poolMeters,
        occupancy: fields.occupancy,
        equipment: fields.equipment,
        preferredMeters: fields.preferredMeters,
        objective: fields.objective,
        revision: row.revision + 1,
      });
      return row._id;
    }
    return ctx.db.insert("trainingSessions", {
      groupId,
      date,
      ...fields,
      plan: "",
      revision: 1,
    });
  },
});
export const deleteSession = mutation({
  args: identity,
  handler: async (ctx, input) => {
    await authorize(ctx, input.groupId);
    const row = await current(ctx, input);
    await ctx.db.delete("trainingSessions", row._id);
  },
});
export const savePlan = mutation({
  args: { ...identity, plan: v.string() },
  handler: async (ctx, input) => {
    await authorize(ctx, input.groupId);
    const row = await current(ctx, input);
    if (input.plan.length > 20000) fail("PLAN_TOO_LONG");
    await ctx.db.patch("trainingSessions", row._id, {
      plan: input.plan.trimEnd(),
      revision: row.revision + 1,
    });
  },
});

export const previewChanges = query({
  args: batchArgs,
  handler: async (ctx, { groupId, monday, count, ...bounds }) => {
    const group = await authorize(ctx, groupId);
    const { from, to } = validateRange(monday, count, bounds);
    const now = berlinNow(Date.now());
    const rows = await ctx.db
      .query("trainingSessions")
      .withIndex("by_group_date", (q) =>
        q.eq("groupId", groupId).gte("date", from).lte("date", to),
      )
      .collect();
    return {
      revision: group.weekRevision ?? 0,
      rows: rows.flatMap((row) => {
        const changes = templateDifferences(row, group.normalWeek ?? [], now);
        return changes.length
          ? [
              {
                id: row._id,
                date: row.date,
                time: row.time,
                revision: row.revision,
                changes,
              },
            ]
          : [];
      }),
    };
  },
});
export const applyChanges = mutation({
  args: {
    groupId,
    revision: v.number(),
    rows: v.array(
      v.object({
        id: identity.id,
        revision: v.number(),
        fields: v.array(
          v.union(...transferFields.map((key) => v.literal(key))),
        ),
      }),
    ),
  },
  handler: async (ctx, { groupId, revision, rows }) => {
    const group = await authorize(ctx, groupId);
    if (group.weekRevision !== revision) fail("CONFLICT");
    const now = berlinNow(Date.now());
    for (const input of rows) {
      const row = await current(ctx, { groupId, ...input });
      const allowed = templateDifferences(row, group.normalWeek ?? [], now);
      const patch = Object.fromEntries(
        input.fields.map((field) => {
          const change = allowed.find((c) => c.field === field);
          if (!change) fail("CONFLICT");
          return [field, change.value];
        }),
      );
      if (input.fields.length)
        await ctx.db.patch("trainingSessions", row._id, {
          ...patch,
          revision: row.revision + 1,
        });
    }
  },
});

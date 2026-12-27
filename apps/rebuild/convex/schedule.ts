import { archiveSource } from "../src/features/training/library/archiveSource";
import { resolveTrainingContext } from "../src/features/training/trainingContext";
import type { ImportedSession } from "../src/features/training/archive/contract";
import { verifyResources } from "./lib/verifyResources";
import {
  dayEffects,
  adjustEvents,
  chronological,
  seasonEvents,
  intersects,
  type SeasonEvent,
} from "../src/features/training/seasonEvents";
import type { PlanningFeedback } from "../src/features/training/seasonPeriodization";
import {
  legacyId,
  materials as standardMaterials,
} from "../src/features/training/catalog";
import { v, ConvexError } from "convex/values";
import {
  query,
  mutation,
  type QueryCtx,
  type MutationCtx,
} from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { organizationMaterials, verifyIds, stockIds } from "./lib/materials";
import {
  normalizeRequiredName,
  requireOrganizationAdmin,
  requireMembership,
} from "./lib/authorization";
import {
  validStock,
  validLanes,
  preferenceLabels,
} from "../src/features/training/trainingContext";
import type { Timing } from "../src/features/training/weekModel";
import { timing, slot, slotPreference, venueFields } from "./lib/schedule";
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
    const calendar = await calendarFor(ctx, group);
    const range = { start: monday, end: offsetDate(monday, 6) };
    const events = calendar.events.filter((e) => intersects(e, range));
    const feedback: PlanningFeedback[] = calendar.feedback.filter(
      (f) =>
        f.range && f.range.end >= range.start && f.range.start <= range.end,
    );
    for (const session of sessions) {
      const effect = dayEffects(events, session.date);
      if (
        effect.blocked ||
        (effect.week &&
          !effect.week.some(
            (slot) =>
              offsetDate(monday, slot.weekday - 1) === session.date &&
              slot.time === session.time &&
              slot.activity === session.activity &&
              slot.minutes === session.minutes,
          ))
      )
        feedback.push({
          code: "SESSION_PROTECTED",
          scope: "MICROCYCLE",
          severity: "warning",
          range: { start: session.date, end: session.date },
        });
    }
    return {
      sessions,
      events,
      feedback,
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
  args: {
    groupId,
    revision: v.number(),
    slots: v.array(slot),
    preference: v.optional(slotPreference),
  },
  handler: async (ctx, { groupId, revision, slots, preference }) => {
    const group = await authorize(ctx, groupId);
    if ((group.weekRevision ?? 0) !== revision) fail("CONFLICT");
    if (
      slots.length > 35 ||
      new Set(slots.map((s) => s.id)).size !== slots.length
    )
      fail("INVALID_SLOT");
    const { catalog } = await organizationMaterials(
      ctx,
      group.organizationId,
      group.hiddenMaterials,
    );
    for (const [i, s] of slots.entries()) {
      verifyIds(
        stockIds(s.materials),
        catalog.available,
        stockIds(group.normalWeek?.find((slot) => slot.id === s.id)?.materials),
      );
      if (s.targets) fail("INVALID_SLOT");
      if (
        JSON.stringify(group.normalWeek?.find((slot) => slot.id === s.id)) !==
        JSON.stringify(s)
      )
        await verifyResources(
          ctx,
          group,
          s,
          group.normalWeek?.find((slot) => slot.id === s.id)?.trainerId,
        );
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
    const removed = (group.normalWeek ?? []).some(
      (old) => !slots.some((s) => s.id === old.id),
    );
    if (removed) {
      const libraries = await ctx.db
        .query("trainingLibraries")
        .withIndex("by_group_coach", (q) => q.eq("groupId", groupId))
        .collect();
      for (const library of libraries)
        if (library.slotPreferences)
          await ctx.db.patch("trainingLibraries", library._id, {
            slotPreferences: library.slotPreferences.filter((p) =>
              slots.some((s) => s.id === p.slotId),
            ),
          });
    }
    if (preference) {
      if (!slots.some((s) => s.id === preference.slotId)) fail("INVALID_SLOT");
      const { library, userId } = await resources(ctx, group);
      const slotPreferences = (library?.slotPreferences ?? []).filter(
        (p) => p.slotId !== preference.slotId,
      );
      const p = preference.values;
      verifyIds(
        p.materials ?? [],
        catalog.available,
        library?.slotPreferences?.find((i) => i.slotId === preference.slotId)
          ?.values.materials,
      );
      if (
        p.contents?.some((id) => p.avoidContents?.includes(id)) ||
        p.methods?.some((id) => p.avoidMethods?.includes(id))
      )
        fail("INVALID_PREFERENCE");
      if (preferenceLabels(p).length) slotPreferences.push(preference);
      if (library)
        await ctx.db.patch("trainingLibraries", library._id, {
          slotPreferences,
        });
      else if (slotPreferences.length)
        await ctx.db.insert("trainingLibraries", {
          groupId,
          coachId: userId,
          revision: 0,
          bundle: '{"version":2,"entries":[]}',
          slotPreferences,
        });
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

  const calendar = await calendarFor(ctx, group);
  const slots = calendar.slots;
  const now = berlinNow(Date.now());
  const additions: { start: string; rows: ReturnType<typeof candidates> }[] =
    [];
  const skipped: string[] = [];
  for (let i = 0; i < count; i++) {
    const start = offsetDate(monday, i * 7);
    validateMonday(start);
    const actual = calendar.events.length
      ? Array.from({ length: 7 }, (_, i) =>
          forDate(calendar, offsetDate(start, i)).filter(
            (s) => s.weekday === i + 1,
          ),
        ).flat()
      : slots;
    const rows = candidates(actual, start, now).filter(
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
  const effects = calendar.events.filter((e) =>
    intersects(e, { start: from, end: to }),
  );
  const feedback = calendar.feedback.filter(
    (f) => f.range && f.range.end >= from && f.range.start <= to,
  );
  return { additions, skipped, sessions, effects, feedback };
}
export const previewTemplate = query({
  args: batchArgs,
  handler: async (ctx, { groupId, monday, count, ...bounds }) => {
    const group = await authorize(ctx, groupId);
    const { sessions, skipped, effects, feedback } = await batch(
      ctx,
      group,
      monday,
      count,
      bounds,
    );
    return {
      sessions,
      skipped,
      revision: group.weekRevision ?? 0,
      ...(effects.length ? { effects } : {}),
      ...(feedback.length ? { feedback } : {}),
    };
  },
});
export const applyTemplate = mutation({
  args: { ...batchArgs, revision: v.number() },
  handler: async (ctx, { groupId, monday, count, revision, ...bounds }) => {
    const group = await authorize(ctx, groupId);
    if ((group.weekRevision ?? 0) !== revision) fail("CONFLICT");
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
    const group = await authorize(ctx, groupId);

    validateDate(date);
    if (!validTiming(fields)) fail("INVALID_SLOT");
    const row = existing ? await current(ctx, { groupId, ...existing }) : null;
    await verifyResources(ctx, group, fields, row?.trainerId);
    const { catalog } = await organizationMaterials(
      ctx,
      group.organizationId,
      group.hiddenMaterials,
    );
    verifyIds(
      stockIds(fields.materials),
      catalog.available,
      stockIds(row?.materials),
    );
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
        poolUnknown: fields.poolUnknown,
        trainerId: fields.trainerId,
        venueId: fields.venueId,
        materials: fields.materials,
        targets: fields.targets,
        lanes: fields.lanes,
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
    const group = await authorize(ctx, input.groupId);
    const row = await current(ctx, input);
    const plan = input.plan.trimEnd();
    const { userId } = await requireMembership(ctx, group.organizationId);
    if (input.plan.length > 20000) fail("PLAN_TOO_LONG");
    await ctx.db.patch("trainingSessions", row._id, {
      plan,
      planAuthorId: plan ? (row.plan ? row.planAuthorId : userId) : undefined,
      planEditorId: plan
        ? plan === row.plan
          ? row.planEditorId
          : userId
        : undefined,
      revision: row.revision + 1,
    });
  },
});

export const previewChanges = query({
  args: batchArgs,
  handler: async (ctx, { groupId, monday, count, ...bounds }) => {
    const group = await authorize(ctx, groupId);
    const calendar = await calendarFor(ctx, group);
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
        const changes = templateDifferences(
          row,
          forDate(calendar, row.date),
          now,
        );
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
    const calendar = await calendarFor(ctx, group);
    for (const input of rows) {
      const row = await current(ctx, { groupId, ...input });
      const allowed = templateDifferences(
        row,
        forDate(calendar, row.date),
        now,
      );
      const patch: Partial<Timing> = Object.fromEntries(
        input.fields.map((field) => {
          const change = allowed.find((c) => c.field === field);
          if (!change) fail("CONFLICT");
          return [field, change.value];
        }),
      );
      if (input.fields.includes("venueId")) patch.location = "";
      if (input.fields.includes("location")) patch.venueId = undefined;
      if (input.fields.includes("poolMeters")) patch.poolUnknown = undefined;
      if (input.fields.includes("poolUnknown")) patch.poolMeters = undefined;
      await verifyResources(
        ctx,
        group,
        { ...row, ...patch } as Timing,
        row.trainerId,
      );
      if (input.fields.length)
        await ctx.db.patch("trainingSessions", row._id, {
          ...patch,
          revision: row.revision + 1,
        });
    }
  },
});
async function resources(ctx: QueryCtx, group: Doc<"trainingGroups">) {
  const { userId } = await requireMembership(ctx, group.organizationId);
  const library = await ctx.db
    .query("trainingLibraries")
    .withIndex("by_group_coach", (q) =>
      q.eq("groupId", group._id).eq("coachId", userId),
    )
    .unique();
  return { library, userId };
}
export const context = query({
  args: { groupId },
  handler: async (ctx, { groupId }) => {
    const group = await authorize(ctx, groupId);
    const { library } = await resources(ctx, group);
    const venues = await ctx.db
      .query("trainingVenues")
      .withIndex("by_org", (q) => q.eq("organizationId", group.organizationId))
      .collect();
    const { catalog } = await organizationMaterials(
      ctx,
      group.organizationId,
      group.hiddenMaterials,
    );
    return {
      trainers: await roster(ctx, group.organizationId),
      leadTrainerId: group.leadTrainerId,
      currentUserId: (await requireMembership(ctx, group.organizationId))
        .userId,
      venues,
      catalog,
      hidden: group.hiddenMaterials ?? [],
      preferences: library?.slotPreferences ?? [],
    };
  },
});
export const saveVenue = mutation({
  args: {
    organizationId: v.id("organizations"),
    id: v.optional(v.id("trainingVenues")),
    revision: v.number(),
    ...venueFields,
    archived: v.optional(v.boolean()),
  },
  handler: async (ctx, { organizationId, id, revision, ...fields }) => {
    await requireOrganizationAdmin(ctx, organizationId);
    const { catalog } = await organizationMaterials(ctx, organizationId);
    const name = fields.name.trim();
    if (
      !name ||
      name.length > 120 ||
      !validStock(fields.inventory) ||
      !validLanes(fields.lanes) ||
      (fields.kind !== "pool" && (fields.poolMeters || fields.lanes))
    )
      fail("INVALID_VENUE");
    const data = { ...fields, name, organizationId, revision: revision + 1 };
    if (!id) {
      verifyIds(stockIds(fields.inventory), catalog.active);
      if (revision !== 0) fail("CONFLICT");
      return ctx.db.insert("trainingVenues", data);
    }
    const venue = await ctx.db.get("trainingVenues", id);
    if (
      !venue ||
      venue.organizationId !== organizationId ||
      revision !== venue.revision
    )
      fail("CONFLICT");
    verifyIds(
      stockIds(fields.inventory),
      catalog.active,
      stockIds(venue.inventory),
    );
    await ctx.db.replace("trainingVenues", id, data);
    return id;
  },
});
export const deleteVenue = mutation({
  args: {
    organizationId: v.id("organizations"),
    id: v.id("trainingVenues"),
    revision: v.number(),
  },
  handler: async (ctx, { organizationId, id, revision }) => {
    await requireOrganizationAdmin(ctx, organizationId);
    const venue = await ctx.db.get("trainingVenues", id);
    if (
      !venue?.archived ||
      venue.organizationId !== organizationId ||
      venue.revision !== revision
    )
      fail("CONFLICT");
    const session = await ctx.db
      .query("trainingSessions")
      .withIndex("by_venue", (q) => q.eq("venueId", id))
      .first();
    if (session) fail("VENUE_USED");
    const groups = ctx.db
      .query("trainingGroups")
      .withIndex("by_organization_and_name", (q) =>
        q.eq("organizationId", organizationId),
      );
    for await (const row of groups) {
      if (row.normalWeek?.some((slot) => slot.venueId === id))
        fail("VENUE_USED");
      const seasons = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", row._id).eq("parentId", null),
        )
        .collect();
      if (
        seasons.some((season) =>
          season.events?.some((e) => e.week?.some((s) => s.venueId === id)),
        )
      )
        fail("VENUE_USED");
    }
    await ctx.db.delete("trainingVenues", id);
  },
});

const organizationId = v.id("organizations");
export const organizationResources = query({
  args: { organizationId },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    const venues = await ctx.db
      .query("trainingVenues")
      .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
      .collect();
    return { ...(await organizationMaterials(ctx, organizationId)), venues };
  },
});
export const saveMaterial = mutation({
  args: {
    organizationId,
    id: v.optional(v.string()),
    name: v.string(),
    revision: v.number(),
    archived: v.boolean(),
  },
  handler: async (ctx, { organizationId, id, name, revision, archived }) => {
    await requireOrganizationAdmin(ctx, organizationId);
    const { changes, catalog } = await organizationMaterials(
      ctx,
      organizationId,
    );
    const current = changes.find(
      (item) => (item.standard ?? "custom-" + item._id) === id,
    );
    if ((current?.revision ?? 0) !== revision) fail("CONFLICT");
    if (id !== undefined && !Object.hasOwn(catalog.all, id))
      fail("INVALID_MATERIAL");
    const label = name.trim().replace(/\s+/g, " ");
    if (
      !label ||
      label.length > 80 ||
      Object.entries(catalog.all).some(
        ([key, value]) =>
          key !== id && value.toLowerCase() === label.toLowerCase(),
      )
    )
      fail("INVALID_MATERIAL");
    const fields = { name: label, revision: revision + 1, archived };
    if (current) await ctx.db.patch("trainingMaterials", current._id, fields);
    else
      await ctx.db.insert("trainingMaterials", {
        ...fields,
        organizationId,
        standard: id,
      });
  },
});
export const setGroupMaterials = mutation({
  args: { groupId, revision: v.number(), hidden: v.array(v.string()) },
  handler: async (ctx, { groupId, revision, hidden }) => {
    const group = await authorize(ctx, groupId);
    if ((group.weekRevision ?? 0) !== revision) fail("CONFLICT");
    const { catalog } = await organizationMaterials(ctx, group.organizationId);
    verifyIds(hidden, catalog.all);
    await ctx.db.patch("trainingGroups", groupId, {
      hiddenMaterials: hidden,
      weekRevision: revision + 1,
    });
  },
});

async function calendarFor(ctx: QueryCtx, group: Doc<"trainingGroups">) {
  const { catalog } = await organizationMaterials(
    ctx,
    group.organizationId,
    group.hiddenMaterials,
  );
  const seasons = await ctx.db
    .query("trainingPlans")
    .withIndex("by_group_and_parent", (q) =>
      q.eq("groupId", group._id).eq("parentId", null),
    )
    .collect();
  const availableTrainers = new Set(
    (await roster(ctx, group.organizationId))
      .filter((t) => !t.archived)
      .map((t) => t._id),
  );
  const active = (slot: NonNullable<typeof group.normalWeek>[number]) => {
    if (slot.trainerId && !availableTrainers.has(slot.trainerId))
      slot = { ...slot, trainerId: undefined };
    if (slot.materials === undefined && slot.equipment) {
      const equipment = slot.equipment
        .split(",")
        .filter((name) => {
          const id = legacyId(standardMaterials, name);
          return !id || Object.hasOwn(catalog.available, id);
        })
        .join(",");
      return { ...slot, equipment: equipment || undefined };
    }
    if (!Array.isArray(slot.materials)) return slot;
    const materials = slot.materials.filter((item) =>
      Object.hasOwn(catalog.available, item.id),
    );
    return {
      ...slot,
      equipment: undefined,
      materials:
        materials.length || !slot.materials.length ? materials : undefined,
    };
  };
  const slots = (group.normalWeek ?? []).map(active);
  const events: SeasonEvent[] = [];
  const feedback: PlanningFeedback[] = [];
  for (const season of seasons) {
    const source = seasonEvents({
      highlights: season.highlights?.map((h) => ({
        date: h.date ?? h.startDate ?? h.endDate ?? "",
        title: h.title,
        endDate: h.endDate,
      })),
      events: season.events,
    });
    const { startDate: start, endDate: end } = season;
    const adjusted = adjustEvents({ start, end }, source);
    feedback.push(...adjusted.feedback);
    events.push(
      ...adjusted.events.map((e) => ({
        ...e,
        date: e.date < start ? start : e.date,
        endDate: (e.endDate ?? e.date) > end ? end : e.endDate,
        week: e.week?.map(active),
      })),
    );
  }
  return { slots, events: chronological(events), feedback };
}
function forDate(
  calendar: Awaited<ReturnType<typeof calendarFor>>,
  date: string,
) {
  return dayEffects(calendar.events, date).week ?? calendar.slots;
}

// Read only on request. Older plans are examples of planning, not attendance.
export const proposalHistory = query({
  args: { groupId, id: v.id("trainingSessions") },
  handler: async (ctx, { groupId, id }) => {
    const group = await authorize(ctx, groupId);
    const session = await ctx.db.get(id);
    if (!session || session.groupId !== groupId) fail("SESSION_NOT_FOUND");
    const today = berlinNow(Date.now()).date;
    const before = session.date < today ? session.date : today;
    const { userId, library } = await resources(ctx, group);
    const rows = await ctx.db
      .query("archivedSessions")
      .withIndex("by_owner_id", (q) => q.eq("owner", userId))
      .collect();
    const members = rows.length
      ? await ctx.db
          .query("trainingGroupMembers")
          .withIndex("by_group", (q) => q.eq("groupId", groupId))
          .take(100)
      : [];
    const athletes = await Promise.all(
      members.map((m) => ctx.db.get(m.athleteId)),
    );
    const ages = athletes
      .flatMap((a) =>
        a?.dateOfBirth
          ? [
              Number(session.date.slice(0, 4)) -
                Number(a.dateOfBirth.slice(0, 4)),
            ]
          : [],
      )
      .filter(Number.isFinite);
    const venue = session.venueId ? await ctx.db.get(session.venueId) : null;
    const { catalog } = await organizationMaterials(
      ctx,
      group.organizationId,
      group.hiddenMaterials,
    );
    const archive = archiveSource(
      rows.map((r) => JSON.parse(r.json) as ImportedSession),
      before,
      resolveTrainingContext(
        session,
        venue ? [venue] : [],
        library?.slotPreferences,
      ),
      catalog,
      ages,
    );
    const recent = await ctx.db
      .query("trainingSessions")
      .withIndex("by_group_date", (q) =>
        q.eq("groupId", groupId).lt("date", before),
      )
      .order("desc")
      .take(60);
    return {
      before,
      archive: { ...archive, hasData: rows.length > 0 },
      plans: recent
        .filter((s) => s.activity === "Wasser" && s.plan.trim())
        .slice(0, 24)
        .map(
          ({
            date,
            minutes,
            occupancy,
            targets,
            materials,
            sourceSlot,
            plan,
          }) => ({
            date,
            minutes,
            occupancy,
            targets,
            materials,
            sourceSlot,
            plan,
          }),
        ),
    };
  },
});

async function roster(ctx: QueryCtx, organizationId: Id<"organizations">) {
  const people = await ctx.db
    .query("trainers")
    .withIndex("by_org", (q) => q.eq("organizationId", organizationId))
    .collect();
  return people.sort(
    (a, b) =>
      a.lastName.localeCompare(b.lastName, "de") ||
      a.firstName.localeCompare(b.firstName, "de"),
  );
}
export const trainers = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    return roster(ctx, organizationId);
  },
});
export const saveTrainer = mutation({
  args: {
    organizationId: v.id("organizations"),
    id: v.optional(v.id("trainers")),
    firstName: v.string(),
    lastName: v.string(),
    userId: v.optional(v.id("users")),
    archived: v.boolean(),
    revision: v.number(),
  },
  handler: async (ctx, input) => {
    const { organizationId, id, userId, archived, revision } = input;
    await requireOrganizationAdmin(ctx, organizationId);
    const old = id ? await ctx.db.get("trainers", id) : null;
    if (
      id
        ? old?.organizationId !== organizationId || old.revision !== revision
        : revision !== 0 || archived
    )
      fail("CONFLICT");
    const firstName = normalizeRequiredName(input.firstName),
      lastName = normalizeRequiredName(input.lastName);
    if (!firstName || !lastName) fail("INVALID_NAME");
    if (userId) {
      const member = await ctx.db
        .query("memberships")
        .withIndex("by_organization_and_user", (q) =>
          q.eq("organizationId", organizationId).eq("userId", userId),
        )
        .unique();
      if (!member) fail("INVALID_MEMBER");
      if (
        (await roster(ctx, organizationId)).some(
          (p) => p._id !== id && p.userId === userId,
        )
      )
        fail("TRAINER_LINKED");
    }
    const fields = {
      organizationId,
      firstName,
      lastName,
      userId,
      archived,
      revision: revision + 1,
    };
    if (!id) return ctx.db.insert("trainers", fields);
    if (old?.archived !== archived) {
      for await (const group of ctx.db
        .query("trainingGroups")
        .withIndex("by_organization_and_name", (q) =>
          q.eq("organizationId", organizationId),
        )) {
        const remove = archived && group.trainerIds?.includes(id);
        const affected =
          group.normalWeek?.some((s) => s.trainerId === id) ||
          (
            await ctx.db
              .query("trainingPlans")
              .withIndex("by_group_and_parent", (q) =>
                q.eq("groupId", group._id).eq("parentId", null),
              )
              .collect()
          ).some((p) =>
            p.events?.some((e) => e.week?.some((s) => s.trainerId === id)),
          );
        if (remove || affected)
          await ctx.db.patch("trainingGroups", group._id, {
            ...(remove
              ? {
                  trainerIds: group.trainerIds?.filter((t) => t !== id),
                  leadTrainerId:
                    group.leadTrainerId === id
                      ? undefined
                      : group.leadTrainerId,
                }
              : {}),
            ...(affected
              ? { weekRevision: (group.weekRevision ?? 0) + 1 }
              : {}),
          });
      }
    }
    await ctx.db.patch("trainers", id, fields);
    return id;
  },
});
export const deleteTrainer = mutation({
  args: {
    organizationId: v.id("organizations"),
    id: v.id("trainers"),
    revision: v.number(),
  },
  handler: async (ctx, { organizationId, id, revision }) => {
    await requireOrganizationAdmin(ctx, organizationId);
    const person = await ctx.db.get("trainers", id);
    if (
      !person?.archived ||
      person.organizationId !== organizationId ||
      person.revision !== revision
    )
      fail("CONFLICT");
    if (
      await ctx.db
        .query("trainingSessions")
        .withIndex("by_trainer", (q) => q.eq("trainerId", id))
        .first()
    )
      fail("TRAINER_USED");
    for await (const g of ctx.db
      .query("trainingGroups")
      .withIndex("by_organization_and_name", (q) =>
        q.eq("organizationId", organizationId),
      )) {
      if (
        g.trainerIds?.includes(id) ||
        g.normalWeek?.some((s) => s.trainerId === id)
      )
        fail("TRAINER_USED");
      for await (const p of ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", g._id).eq("parentId", null),
        )) {
        if (p.events?.some((e) => e.week?.some((s) => s.trainerId === id)))
          fail("TRAINER_USED");
      }
    }
    await ctx.db.delete("trainers", id);
  },
});

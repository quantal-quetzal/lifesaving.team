import { readPrintSchedule } from "./schedule";
import { capturePlan } from "../src/features/training/load/snapshot";
import { weekMonday } from "../src/features/training/planningDates";
import { offsetDate } from "../src/features/training/weekModel";
import type { QueryCtx } from "./_generated/server";
import { referenceVolume } from "./lib/referenceVolume";
import { validReference } from "../src/features/training/load/model";
import { holidayState } from "./lib/holidayState";
import { seasonOptions } from "./lib/seasonOptions";
import { ConvexError, v, type ObjectType } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { normalizeRequiredName, requireMembership } from "./lib/authorization";
import {
  containsRange,
  isIsoWeekRange,
  isValidPlainDate,
  rangesOverlap,
} from "./lib/trainingPlanning";
import type { Doc, Id } from "./_generated/dataModel";
import { extraEvents } from "./lib/seasonEvents";
import { verifyTrainer, verifyResources } from "./lib/verifyResources";
import {
  validTiming,
  overlaps,
  cleanSlot,
} from "../src/features/training/weekModel";
import {
  validEvent,
  chronological,
  seasonEvents,
  type AdditionalEvent,
} from "../src/features/training/seasonEvents";
import { planSeason } from "../src/features/training/seasonPeriodization";

const planKinds = ["SEASON", "MACRO", "MESO", "MICRO"] as const;
type PlanKind = (typeof planKinds)[number];

function planError(code: string): never {
  throw new ConvexError(code);
}

function childKind(parent: PlanKind): PlanKind | null {
  return parent === "SEASON"
    ? "MACRO"
    : parent === "MACRO"
      ? "MESO"
      : parent === "MESO"
        ? "MICRO"
        : null;
}

type ReadContext = Parameters<typeof requireMembership>[0];
function groupsFor(ctx: ReadContext, id: Id<"organizations">) {
  return ctx.db
    .query("trainingGroups")
    .withIndex("by_organization_and_name", (q) => q.eq("organizationId", id))
    .collect();
}
function seasonsFor(ctx: ReadContext, id: Id<"trainingGroups">) {
  return ctx.db
    .query("trainingPlans")
    .withIndex("by_group_and_parent", (q) =>
      q.eq("groupId", id).eq("parentId", null),
    )
    .collect();
}
async function checkSeasonRange(
  ctx: ReadContext,
  id: Id<"trainingGroups">,
  start: string,
  end: string,
  except?: Id<"trainingPlans">,
) {
  if (
    (await seasonsFor(ctx, id)).some(
      (s) =>
        s._id !== except && rangesOverlap(start, end, s.startDate, s.endDate),
    )
  )
    planError("SEASON_OVERLAP");
}
async function groupCalendar(ctx: ReadContext, id: Id<"organizations">) {
  await requireMembership(ctx, id);
  return Promise.all(
    (await groupsFor(ctx, id)).map(async (group) => {
      const years = new Set<number>();
      for (const season of await seasonsFor(ctx, group._id)) {
        for (
          let y = Number(season.startDate.slice(0, 4));
          y <= Number(season.endDate.slice(0, 4));
          y++
        )
          years.add(y);
      }
      return { group, years: [...years].sort((a, b) => a - b) };
    }),
  );
}
export const listGroups = query({
  args: { organizationId: v.id("organizations"), year: v.optional(v.number()) },
  handler: async (ctx, { organizationId, year }) =>
    Promise.all(
      (await groupCalendar(ctx, organizationId))
        .filter(
          ({ years }) =>
            year === undefined || !years.length || years.includes(year),
        )
        .map(async ({ group, years }) => ({
          id: group._id,
          name: group.name,
          organizationId,
          years,
          trainerIds: group.trainerIds,
          leadTrainerId: group.leadTrainerId,
          referenceVolume: group.referenceVolume,
          hasNormalWeek: Boolean(group.normalWeek?.length),
          memberIds: (
            await ctx.db
              .query("trainingGroupMembers")
              .withIndex("by_group", (q) => q.eq("groupId", group._id))
              .collect()
          ).map((m) => m.athleteId),
        })),
    ),
});
export const listYears = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) =>
    [
      ...new Set(
        (await groupCalendar(ctx, organizationId)).flatMap((g) => g.years),
      ),
    ].sort((a, b) => b - a),
});
export const listNavigationGroups = query({
  args: { organizationId: v.id("organizations"), years: v.array(v.number()) },
  handler: async (ctx, { organizationId, years }) =>
    (await groupCalendar(ctx, organizationId)).flatMap(
      ({ group, years: active }) => {
        const matching = [...new Set(years)].filter((y) => active.includes(y));
        return matching.length
          ? [
              {
                id: group._id,
                name: group.name,
                year: matching[0]!,
                years: matching,
              },
            ]
          : [];
      },
    ),
});

export const listPlanNodes = query({
  args: { groupId: v.id("trainingGroups") },
  handler: async (ctx, { groupId }) => {
    const group = await ctx.db.get(groupId);
    if (!group) return null;
    await requireMembership(ctx, group.organizationId);
    const nodes = await ctx.db
      .query("trainingPlans")
      .withIndex("by_organization_and_group", (q) =>
        q.eq("organizationId", group.organizationId).eq("groupId", groupId),
      )
      .collect();
    return nodes.map(publicNode);
  },
});
function publicNode(node: Doc<"trainingPlans">) {
  return {
    activeSnapshotId: node.activeSnapshotId,
    id: node._id,
    groupId: node.groupId,
    parentId: node.parentId,
    kind: node.kind,
    startDate: node.startDate,
    endDate: node.endDate,
    updatedAt: node.updatedAt,
    ...(node.kind === "MACRO"
      ? {
          ...(node.highlightDate ? { highlightDate: node.highlightDate } : {}),
          ...(node.transitionWeeks !== undefined
            ? { transitionWeeks: node.transitionWeeks }
            : {}),
        }
      : {}),
    ...(node.kind === "MESO"
      ? {
          ...(node.mesocycleType ? { mesocycleType: node.mesocycleType } : {}),
          ...(node.occurrence !== undefined
            ? { occurrence: node.occurrence }
            : {}),
        }
      : {}),
    ...(node.kind === "SEASON"
      ? {
          trainingStage: node.trainingStage,
          distanceProfile: node.distanceProfile,
          events: node.events?.map((e) => ({
            ...e,
            week: e.week?.map(cleanSlot),
          })),
          holidayState: node.holidayState,
          publicHolidayState: node.publicHolidayState,
          highlights: (node.highlights ?? []).map((highlight) => ({
            title: highlight.title,
            ...(highlight.endDate &&
            highlight.endDate !==
              (highlight.date ?? highlight.startDate ?? highlight.endDate)
              ? { endDate: highlight.endDate }
              : {}),
            date:
              highlight.date ?? highlight.startDate ?? highlight.endDate ?? "",
          })),
        }
      : {}),
  };
}

export const savePlanNode = mutation({
  args: {
    groupId: v.id("trainingGroups"),
    nodeId: v.optional(v.id("trainingPlans")),
    expectedUpdatedAt: v.optional(v.number()),
    parentId: v.union(v.id("trainingPlans"), v.null()),
    kind: v.union(
      v.literal("SEASON"),
      v.literal("MACRO"),
      v.literal("MESO"),
      v.literal("MICRO"),
    ),
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, input) => {
    const group = await ctx.db.get(input.groupId);
    if (!group) planError("TRAINING_GROUP_NOT_FOUND");
    await requireMembership(ctx, group.organizationId);
    if (input.kind === "MACRO") planError("GENERATED_MACRO_ONLY");
    if (!isValidPlainDate(input.startDate) || !isValidPlainDate(input.endDate))
      planError("INVALID_PLAN_DATE");
    if (input.startDate > input.endDate) planError("INVALID_PLAN_RANGE");
    if (
      input.kind === "MICRO" &&
      !isIsoWeekRange(input.startDate, input.endDate)
    )
      planError("MICRO_MUST_BE_ISO_WEEK");

    let existing;
    if (input.nodeId) {
      existing = await ctx.db.get(input.nodeId);
      if (
        !existing ||
        existing.groupId !== input.groupId ||
        existing.organizationId !== group.organizationId ||
        existing.kind !== input.kind
      )
        planError("PLAN_NODE_NOT_FOUND");
      await editable(ctx, existing);
      if (
        input.expectedUpdatedAt !== undefined &&
        existing.updatedAt !== input.expectedUpdatedAt
      )
        planError("PLAN_CHANGED_SINCE_OPEN");
    }

    if (input.kind === "SEASON") {
      if (input.parentId !== null) planError("INVALID_PLAN_PARENT");
      if (
        existing?.events?.length &&
        (input.startDate !== existing.startDate ||
          input.endDate !== existing.endDate)
      )
        await ctx.db.patch(group._id, {
          weekRevision: (group.weekRevision ?? 0) + 1,
        });
      await checkSeasonRange(
        ctx,
        input.groupId,
        input.startDate,
        input.endDate,
        input.nodeId,
      );
    } else {
      if (!input.parentId) planError("INVALID_PLAN_PARENT");
      const parent = await ctx.db.get(input.parentId);
      if (
        !parent ||
        parent.groupId !== input.groupId ||
        parent.organizationId !== group.organizationId ||
        childKind(parent.kind) !== input.kind
      )
        planError("INVALID_PLAN_PARENT");

      await editable(ctx, parent);
      if (
        !parent.startDate ||
        !parent.endDate ||
        !containsRange(
          parent.startDate,
          parent.endDate,
          input.startDate,
          input.endDate,
        )
      )
        planError("PLAN_OUTSIDE_PARENT_RANGE");

      const siblings = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", input.groupId).eq("parentId", input.parentId!),
        )
        .collect();
      if (
        siblings.some(
          (sibling) =>
            sibling._id !== input.nodeId &&
            sibling.startDate &&
            sibling.endDate &&
            rangesOverlap(
              input.startDate,
              input.endDate,
              sibling.startDate,
              sibling.endDate,
            ),
        )
      )
        planError("PLAN_SIBLING_OVERLAP");
    }
    // Narrowing a parent must not strand existing children outside its range.
    if (input.nodeId && input.kind !== "MICRO") {
      const children = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", input.groupId).eq("parentId", input.nodeId!),
        )
        .collect();
      if (
        children.some(
          (child) =>
            !child.startDate ||
            !child.endDate ||
            !containsRange(
              input.startDate,
              input.endDate,
              child.startDate,
              child.endDate,
            ),
        )
      )
        planError("PLAN_HAS_CHILD_OUTSIDE_RANGE");
    }

    const now = Date.now();
    if (input.nodeId) {
      await ctx.db.patch(input.nodeId, {
        origin:
          existing &&
          existing.startDate === input.startDate &&
          existing.endDate === input.endDate &&
          existing.parentId === input.parentId
            ? existing.origin
            : "manual",
        parentId: input.parentId,
        startDate: input.startDate,
        endDate: input.endDate,
        updatedAt: now,
      });
      return input.nodeId;
    }
    return ctx.db.insert("trainingPlans", {
      organizationId: group.organizationId,
      groupId: input.groupId,
      parentId: input.parentId,
      origin: "manual",
      kind: input.kind,
      startDate: input.startDate,
      endDate: input.endDate,
      createdAt: now,
      updatedAt: now,
    });
  },
});

const planRevision = {
  holidayState: v.optional(v.union(holidayState, v.null())),
  publicHolidayState: v.optional(v.union(holidayState, v.null())),
  groupId: v.id("trainingGroups"),
  seasonId: v.id("trainingPlans"),
  expectedUpdatedAt: v.number(),
  expectedNodes: v.array(
    v.object({ id: v.id("trainingPlans"), updatedAt: v.number() }),
  ),
};
async function loadSeasonForUpdate(
  ctx: MutationCtx,
  input: ObjectType<typeof planRevision>,
  allowPinned = false,
) {
  const group = await ctx.db.get(input.groupId);
  const season = await ctx.db.get(input.seasonId);
  if (
    !group ||
    !season ||
    season.groupId !== input.groupId ||
    season.organizationId !== group.organizationId ||
    season.kind !== "SEASON" ||
    season.parentId !== null
  )
    planError("TRAINING_SEASON_NOT_FOUND");
  await requireMembership(ctx, group.organizationId);
  if (!allowPinned && season.activeSnapshotId) planError("PLAN_LOCKED");
  if (season.updatedAt !== input.expectedUpdatedAt)
    planError("PLAN_CHANGED_SINCE_OPEN");

  const descendants: Doc<"trainingPlans">[] = [];
  let parents: Id<"trainingPlans">[] = [season._id];
  while (parents.length) {
    const children = await Promise.all(
      parents.map((parentId) =>
        ctx.db
          .query("trainingPlans")
          .withIndex("by_group_and_parent", (q) =>
            q.eq("groupId", input.groupId).eq("parentId", parentId),
          )
          .collect(),
      ),
    );
    const level = children.flat();
    descendants.push(...level);
    parents = level.map((node) => node._id);
  }
  const revisions = new Map(
    input.expectedNodes.map(({ id, updatedAt }) => [id, updatedAt]),
  );
  if (
    revisions.size !== input.expectedNodes.length ||
    revisions.size !== descendants.length ||
    descendants.some(
      (node) =>
        node.organizationId !== group.organizationId ||
        revisions.get(node._id) !== node.updatedAt,
    )
  )
    planError("PLAN_CHANGED_SINCE_OPEN");
  return { season, descendants };
}

async function saveEvents(
  ctx: MutationCtx,
  season: Doc<"trainingPlans">,
  input?: AdditionalEvent[],
  rangeChanged = false,
) {
  if (!input && !rangeChanged) return season.events;
  input ??= season.events ?? [];
  if (input.length > 180) planError("INVALID_EVENT");
  const group = await ctx.db.get(season.groupId);
  if (!group) planError("TRAINING_SEASON_NOT_FOUND");
  for (const event of input) {
    if (!validEvent(event) || event.title.length > 255)
      planError("INVALID_EVENT");
    if (!event.week) continue;
    if (
      !event.week.length ||
      event.week.length > 35 ||
      new Set(event.week.map((s) => s.id)).size !== event.week.length
    )
      planError("INVALID_EVENT");
    for (const [i, s] of event.week.entries()) {
      if (
        !s.id ||
        s.id.length > 64 ||
        !Number.isInteger(s.weekday) ||
        s.weekday < 1 ||
        s.weekday > 7 ||
        !validTiming(s) ||
        event.week
          .slice(0, i)
          .some((other) => other.weekday === s.weekday && overlaps(other, s))
      )
        planError("INVALID_EVENT");
      await verifyResources(
        ctx,
        group,
        s,
        season.events
          ?.flatMap((e) => e.week ?? [])
          .find((old) => old.id === s.id)?.trainerId,
      );
    }
  }
  const events = chronological(input) as AdditionalEvent[];
  if (
    (rangeChanged && events.length) ||
    JSON.stringify(events) !== JSON.stringify(season.events ?? [])
  )
    await ctx.db.patch(group._id, {
      weekRevision: (group.weekRevision ?? 0) + 1,
    });
  return events;
}

export const saveSeasonEvents = mutation({
  args: { ...planRevision, events: extraEvents },
  handler: async (ctx, input) => {
    const { season } = await loadSeasonForUpdate(ctx, input);
    const events = await saveEvents(ctx, season, input.events);
    await ctx.db.patch(season._id, {
      publicHolidayState:
        input.publicHolidayState === undefined
          ? season.publicHolidayState
          : (input.publicHolidayState ?? undefined),
      holidayState:
        input.holidayState === undefined
          ? season.holidayState
          : (input.holidayState ?? undefined),
      events,
      updatedAt: Math.max(Date.now(), season.updatedAt + 1),
    });
  },
});

export const clearSeasonPeriodization = mutation({
  args: { ...planRevision, events: extraEvents },
  handler: async (ctx, input) => {
    const { season, descendants } = await loadSeasonForUpdate(ctx, input);
    for (const node of descendants)
      await ctx.db.delete("trainingPlans", node._id);
    await ctx.db.patch("trainingPlans", season._id, {
      highlights: [],
      publicHolidayState:
        input.publicHolidayState === undefined
          ? season.publicHolidayState
          : (input.publicHolidayState ?? undefined),
      holidayState:
        input.holidayState === undefined
          ? season.holidayState
          : (input.holidayState ?? undefined),
      events: await saveEvents(ctx, season, input.events),
      origin: "manual",
      updatedAt: Date.now(),
    });
  },
});

export const saveSeasonPeriodization = mutation({
  args: {
    ...seasonOptions,
    ...planRevision,
    seasonId: v.optional(v.id("trainingPlans")),
    startDate: v.string(),
    events: extraEvents,
    highlights: v.array(
      v.object({
        title: v.string(),
        date: v.string(),
        endDate: v.optional(v.string()),
      }),
    ),
    replaceExisting: v.boolean(),
  },
  handler: async (ctx, input) => {
    let seasonId = input.seasonId;
    if (!seasonId) {
      const group = await ctx.db.get(input.groupId);
      if (!group) planError("TRAINING_GROUP_NOT_FOUND");
      await requireMembership(ctx, group.organizationId);
      if (
        input.expectedUpdatedAt !== 0 ||
        input.expectedNodes.length ||
        input.replaceExisting
      )
        planError("PLAN_CHANGED_SINCE_OPEN");
      // This row and the generated tree commit together, after all checks pass.
      seasonId = await ctx.db.insert("trainingPlans", {
        groupId: group._id,
        organizationId: group.organizationId,
        parentId: null,
        kind: "SEASON",
        origin: "periodization",
        startDate: input.startDate,
        endDate: input.startDate,
        createdAt: Date.now(),
        updatedAt: 0,
      });
    }
    const { season, descendants } = await loadSeasonForUpdate(ctx, {
      ...input,
      seasonId,
    });
    const all = seasonEvents({
      highlights: input.highlights,
      events: input.events ?? season.events,
    });
    if (!all.every(validEvent)) planError("INVALID_EVENT");
    const generated = planSeason(input.startDate, all);
    if (!generated.data) planError("INVALID_PERIODIZATION");
    const events = await saveEvents(
      ctx,
      season,
      input.events,
      generated.data.start !== season.startDate ||
        generated.data.end !== season.endDate,
    );
    const highlights = input.highlights
      .map(({ title, date, endDate }) => {
        const name = title.trim() ? normalizeRequiredName(title) : "";
        if (name === null) planError("INVALID_PERIODIZATION");
        return {
          title: name,
          date,
          ...(endDate && endDate !== date ? { endDate } : {}),
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    if (descendants.length && !input.replaceExisting)
      planError("PERIODIZATION_REPLACE_CONFIRMATION_REQUIRED");

    const unchanged =
      season.startDate === generated.data.start &&
      JSON.stringify(
        (season.highlights ?? []).map((h) => h.date ?? h.startDate).sort(),
      ) === JSON.stringify(highlights.map((h) => h.date));
    const manual = descendants.some((n) => n.origin === "manual");
    if (manual && !unchanged) planError("MANUAL_CYCLE_CONFLICT");
    await checkSeasonRange(
      ctx,
      season.groupId,
      generated.data.start,
      manual ? season.endDate : generated.data.end,
      season._id,
    );
    const now = Date.now();
    await ctx.db.patch("trainingPlans", season._id, {
      publicHolidayState:
        input.publicHolidayState === undefined
          ? season.publicHolidayState
          : (input.publicHolidayState ?? undefined),
      holidayState:
        input.holidayState === undefined
          ? season.holidayState
          : (input.holidayState ?? undefined),
      trainingStage: input.trainingStage,
      distanceProfile: input.distanceProfile,
      origin: "periodization",
      startDate: generated.data.start,
      endDate: manual ? season.endDate : generated.data.end,
      events,
      highlights,
      updatedAt: now,
    });
    if (manual)
      return {
        seasonId,
        macroCount: descendants.filter((n) => n.kind === "MACRO").length,
        mesoCount: descendants.filter((n) => n.kind === "MESO").length,
        microCount: descendants.filter((n) => n.kind === "MICRO").length,
        seasonEnd: season.endDate,
      };
    type Cycle = Pick<
      Doc<"trainingPlans">,
      | "kind"
      | "parentId"
      | "startDate"
      | "endDate"
      | "highlightDate"
      | "transitionWeeks"
      | "mesocycleType"
      | "occurrence"
    >;
    const key = (node: Cycle) =>
      [node.kind, node.startDate, node.endDate].join("/");
    const existing = new Map(descendants.map((node) => [key(node), node]));
    const retained = new Set<Id<"trainingPlans">>();
    async function saveCycle(cycle: Cycle): Promise<Id<"trainingPlans">> {
      const current = existing.get(key(cycle));
      if (current) {
        retained.add(current._id);
        if (
          current.parentId !== cycle.parentId ||
          current.highlightDate !== cycle.highlightDate ||
          current.transitionWeeks !== cycle.transitionWeeks ||
          current.mesocycleType !== cycle.mesocycleType ||
          current.occurrence !== cycle.occurrence
        )
          await ctx.db.patch("trainingPlans", current._id, {
            ...cycle,
            origin: "periodization",
            updatedAt: now,
          });
        return current._id;
      }
      return ctx.db.insert("trainingPlans", {
        ...cycle,
        organizationId: season.organizationId,
        groupId: input.groupId,
        origin: "periodization",
        createdAt: now,
        updatedAt: now,
      });
    }

    let macroCount = 0;
    let mesoCount = 0;
    let microCount = 0;
    for (const macro of generated.data.macrocycles) {
      macroCount += 1;
      const macroId = await saveCycle({
        parentId: season._id,
        kind: "MACRO",
        startDate: macro.start,
        endDate: macro.end,
        highlightDate: macro.highlight,
        transitionWeeks: macro.transitionWeeks,
      });
      for (const meso of macro.mesocycles) {
        mesoCount += 1;
        const mesoId = await saveCycle({
          parentId: macroId,
          kind: "MESO",
          startDate: meso.start,
          endDate: meso.end,
          mesocycleType: meso.type,
          occurrence: meso.occurrence,
        });
        for (const micro of meso.microcycles) {
          microCount += 1;
          await saveCycle({
            parentId: mesoId,
            kind: "MICRO",
            startDate: micro.start,
            endDate: micro.end,
          });
        }
      }
    }
    for (const node of descendants)
      if (!retained.has(node._id)) {
        await ctx.db.delete("trainingPlans", node._id);
      }
    return {
      seasonId,
      macroCount,
      mesoCount,
      microCount,
      seasonEnd: generated.data.end,
    };
  },
});

export const deletePlanNode = mutation({
  args: {
    nodeId: v.id("trainingPlans"),
    expectedUpdatedAt: v.optional(v.number()),
  },
  handler: async (ctx, { nodeId, expectedUpdatedAt }) => {
    const node = await ctx.db.get(nodeId);
    if (!node) return;
    await requireMembership(ctx, node.organizationId);
    await editable(ctx, node);
    if (
      node.kind === "SEASON" &&
      (await ctx.db
        .query("planningSnapshots")
        .withIndex("by_season", (q) => q.eq("seasonId", node._id))
        .first())
    )
      planError("PLAN_HAS_SNAPSHOTS");
    if (node.kind === "MACRO") planError("GENERATED_MACRO_ONLY");
    if (expectedUpdatedAt !== undefined && node.updatedAt !== expectedUpdatedAt)
      planError("PLAN_CHANGED_SINCE_OPEN");
    if (node.kind === "SEASON" && node.events?.length) {
      const group = await ctx.db.get(node.groupId);
      if (group)
        await ctx.db.patch(group._id, {
          weekRevision: (group.weekRevision ?? 0) + 1,
        });
    }
    const pending = [node];
    const descendants = [];
    while (pending.length) {
      const parent = pending.pop()!;
      descendants.push(parent);
      const children = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", node.groupId).eq("parentId", parent._id),
        )
        .collect();
      pending.push(...children);
    }
    for (const descendant of descendants.reverse())
      await ctx.db.delete(descendant._id);
    return descendants.length;
  },
});

export const saveGroup = mutation({
  args: {
    referenceVolume: v.optional(v.union(referenceVolume, v.null())),
    trainerIds: v.optional(v.array(v.id("trainers"))),
    leadTrainerId: v.optional(v.id("trainers")),
    organizationId: v.id("organizations"),
    groupId: v.optional(v.id("trainingGroups")),
    name: v.string(),
  },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const name = normalizeRequiredName(input.name);
    if (!name) throw new ConvexError("INVALID_TRAINING_GROUP");
    const existing = (await groupsFor(ctx, input.organizationId)).find(
      (g) =>
        g.name.toLocaleLowerCase("de-DE") === name.toLocaleLowerCase("de-DE"),
    );
    if (input.referenceVolume && !validReference(input.referenceVolume))
      throw new ConvexError("INVALID_REFERENCE_VOLUME");
    const ref =
      input.referenceVolume === undefined
        ? {}
        : { referenceVolume: input.referenceVolume ?? undefined };
    const { trainerIds, leadTrainerId } = input;
    if (leadTrainerId && !trainerIds?.includes(leadTrainerId))
      throw new ConvexError("INVALID_TRAINER");
    const team = trainerIds
      ? { trainerIds: [...new Set(trainerIds)], leadTrainerId }
      : {};
    for (const id of team.trainerIds ?? [])
      await verifyTrainer(ctx, input.organizationId, id);
    if (existing && existing._id !== input.groupId)
      throw new ConvexError("TRAINING_GROUP_EXISTS");
    const now = Date.now();
    if (input.groupId) {
      const group = await ctx.db.get(input.groupId);
      if (!group || group.organizationId !== input.organizationId)
        throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
      await ctx.db.patch(input.groupId, {
        name,
        ...ref,
        ...team,
        updatedAt: now,
      });
      return input.groupId;
    }
    return ctx.db.insert("trainingGroups", {
      ...team,
      ...ref,
      name,
      organizationId: input.organizationId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const changeMembers = mutation({
  args: {
    groupId: v.id("trainingGroups"),
    athleteIds: v.array(v.id("athletes")),
    add: v.boolean(),
  },
  handler: async (ctx, { groupId, athleteIds, add }) => {
    const group = await ctx.db.get(groupId);
    if (!group) throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
    await requireMembership(ctx, group.organizationId);
    for (const athleteId of [...new Set(athleteIds)]) {
      const athlete = await ctx.db.get(athleteId);
      if (
        !athlete ||
        athlete.organizationId !== group.organizationId ||
        athlete.archived
      )
        throw new ConvexError("ATHLETE_NOT_FOUND");
      const membership = await ctx.db
        .query("trainingGroupMembers")
        .withIndex("by_group_and_athlete", (q) =>
          q.eq("groupId", groupId).eq("athleteId", athleteId),
        )
        .unique();
      if (add && !membership)
        await ctx.db.insert("trainingGroupMembers", {
          organizationId: group.organizationId,
          groupId,
          athleteId,
          createdAt: Date.now(),
        });
      if (!add && membership) await ctx.db.delete(membership._id);
    }
  },
});

export const deleteGroup = mutation({
  args: { groupId: v.id("trainingGroups") },
  handler: async (ctx, { groupId }) => {
    const group = await ctx.db.get(groupId);
    if (!group) return;
    await requireMembership(ctx, group.organizationId);
    if (
      await ctx.db
        .query("trainingSessions")
        .withIndex("by_group_date", (q) => q.eq("groupId", groupId))
        .first()
    )
      throw new ConvexError("TRAINING_GROUP_HAS_PLANS");
    const libraries = await ctx.db
      .query("trainingLibraries")
      .withIndex("by_group_coach", (q) => q.eq("groupId", groupId))
      .collect();
    for (const library of libraries)
      await ctx.db.delete("trainingLibraries", library._id);
    const markers = await ctx.db
      .query("scheduledWeeks")
      .withIndex("by_group_week", (q) => q.eq("groupId", groupId))
      .collect();
    for (const marker of markers)
      await ctx.db.delete("scheduledWeeks", marker._id);
    const plans = await ctx.db
      .query("trainingPlans")
      .withIndex("by_organization_and_group", (q) =>
        q.eq("organizationId", group.organizationId).eq("groupId", groupId),
      )
      .collect();
    if (plans.length) throw new ConvexError("TRAINING_GROUP_HAS_PLANS");
    const members = await ctx.db
      .query("trainingGroupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    await Promise.all(members.map((member) => ctx.db.delete(member._id)));
    await Promise.all(plans.map((plan) => ctx.db.delete(plan._id)));
    await ctx.db.delete(groupId);
  },
});

async function editable(ctx: QueryCtx, node: Doc<"trainingPlans">) {
  while (node.parentId) {
    const parent = await ctx.db.get("trainingPlans", node.parentId);
    if (!parent) planError("INVALID_PLAN_PARENT");
    node = parent;
  }
  if (node.activeSnapshotId) planError("PLAN_LOCKED");
}
async function checkSeason(ctx: QueryCtx, id: Id<"trainingPlans">) {
  const season = await ctx.db.get("trainingPlans", id);
  if (!season || season.kind !== "SEASON")
    planError("TRAINING_SEASON_NOT_FOUND");
  await requireMembership(ctx, season.organizationId);
  return season;
}
export const snapshots = query({
  args: { seasonId: v.id("trainingPlans") },
  handler: async (ctx, { seasonId }) => {
    await checkSeason(ctx, seasonId);
    return ctx.db
      .query("planningSnapshots")
      .withIndex("by_season", (q) => q.eq("seasonId", seasonId))
      .order("desc")
      .collect();
  },
});
const snapshotKey = {
  seasonId: v.id("trainingPlans"),
  snapshotId: v.id("planningSnapshots"),
};
async function snapshotParts(
  ctx: QueryCtx,
  seasonId: Id<"trainingPlans">,
  snapshotId: Id<"planningSnapshots">,
) {
  const snapshot = await ctx.db.get("planningSnapshots", snapshotId);
  if (snapshot?.seasonId !== seasonId) return null;
  const parts = await ctx.db
    .query("planningSnapshotParts")
    .withIndex("by_snapshot", (q) => q.eq("snapshotId", snapshotId))
    .collect();
  return { snapshot, parts };
}
export const snapshotData = query({
  args: snapshotKey,
  handler: async (ctx, { seasonId, snapshotId }) => {
    await checkSeason(ctx, seasonId);
    const stored = await snapshotParts(ctx, seasonId, snapshotId);
    if (!stored) return null;
    const { snapshot, parts } = stored;
    return { name: snapshot.name, json: parts.map((p) => p.data).join("") };
  },
});
async function activate(
  ctx: MutationCtx,
  season: Doc<"trainingPlans">,
  activeSnapshotId?: Id<"planningSnapshots">,
) {
  await ctx.db.patch("trainingPlans", season._id, {
    activeSnapshotId,
    updatedAt: Math.max(Date.now(), season.updatedAt + 1),
  });
}
export const saveSnapshot = mutation({
  args: { ...planRevision, name: v.string() },
  handler: async (ctx, input) => {
    const { season, descendants } = await loadSeasonForUpdate(ctx, input);
    const name = input.name.trim();
    if (!name || name.length > 80) planError("INVALID_NAME");
    const group = await ctx.db.get("trainingGroups", season.groupId);
    if (!group) planError("TRAINING_GROUP_NOT_FOUND");
    const template = await readPrintSchedule(ctx, {
      groupId: season.groupId,
      monday: weekMonday(season.startDate),
      end: offsetDate(weekMonday(season.endDate), 7),
    });
    const nodes = [season, ...descendants]
      .map(publicNode)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const json = capturePlan(group.name, publicNode(season), nodes, template);
    const snapshotId = await ctx.db.insert("planningSnapshots", {
      seasonId: season._id,
      name,
    });
    // Keep each document below Convex's size limit, including multi-byte characters.
    let part = 0;
    for (const [data] of json.matchAll(/[\s\S]{1,120000}/gu)) {
      await ctx.db.insert("planningSnapshotParts", {
        snapshotId,
        part: part++,
        data,
      });
    }
    await activate(ctx, season, snapshotId);
    return snapshotId;
  },
});
export const switchSnapshot = mutation({
  args: {
    ...planRevision,
    snapshotId: v.union(v.id("planningSnapshots"), v.null()),
  },
  handler: async (ctx, input) => {
    const { season } = await loadSeasonForUpdate(ctx, input, true);
    if (
      input.snapshotId &&
      (await ctx.db.get("planningSnapshots", input.snapshotId))?.seasonId !==
        season._id
    )
      planError("SNAPSHOT_NOT_FOUND");
    await activate(ctx, season, input.snapshotId ?? undefined);
  },
});
export const deleteSnapshot = mutation({
  args: snapshotKey,
  handler: async (ctx, { seasonId, snapshotId }) => {
    const season = await checkSeason(ctx, seasonId);
    if (season.activeSnapshotId === snapshotId) planError("PLAN_LOCKED");
    const stored = await snapshotParts(ctx, seasonId, snapshotId);
    if (!stored) return;
    const { parts } = stored;
    for (const p of parts) await ctx.db.delete("planningSnapshotParts", p._id);
    await ctx.db.delete("planningSnapshots", snapshotId);
  },
});

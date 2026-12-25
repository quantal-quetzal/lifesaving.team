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
import { verifyResources } from "./lib/verifyResources";
import { organizationMaterials, verifyIds, stockIds } from "./lib/materials";
import { validTiming, overlaps } from "../src/features/training/weekModel";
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

async function findGroupName(
  ctx: Parameters<typeof requireMembership>[0],
  organizationId: Id<"organizations">,
  year: number,
  name: string,
) {
  const groups = await ctx.db
    .query("trainingGroups")
    .withIndex("by_organization_and_year_and_name", (q) =>
      q.eq("organizationId", organizationId).eq("year", year),
    )
    .collect();
  const normalizedName = name.toLocaleLowerCase("de-DE");
  return groups.find(
    (group) => group.name.toLocaleLowerCase("de-DE") === normalizedName,
  );
}

export const listGroups = query({
  args: { organizationId: v.id("organizations"), year: v.number() },
  handler: async (ctx, { organizationId, year }) => {
    await requireMembership(ctx, organizationId);
    const groups = await ctx.db
      .query("trainingGroups")
      .withIndex("by_organization_and_year_and_name", (q) =>
        q.eq("organizationId", organizationId).eq("year", year),
      )
      .collect();
    return Promise.all(
      groups.map(async (group) => ({
        id: group._id,
        organizationId: group.organizationId,
        name: group.name,
        year: group.year,
        hasNormalWeek: Boolean(group.normalWeek?.length),
        memberIds: (
          await ctx.db
            .query("trainingGroupMembers")
            .withIndex("by_group", (q) => q.eq("groupId", group._id))
            .collect()
        ).map((item) => item.athleteId),
      })),
    );
  },
});

export const listYears = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, { organizationId }) => {
    await requireMembership(ctx, organizationId);
    const groups = await ctx.db
      .query("trainingGroups")
      .withIndex("by_organization_and_year_and_name", (q) =>
        q.eq("organizationId", organizationId),
      )
      .collect();
    return [...new Set(groups.map((group) => group.year))].sort(
      (a, b) => b - a,
    );
  },
});

export const listNavigationGroups = query({
  args: {
    organizationId: v.id("organizations"),
    years: v.array(v.number()),
  },
  handler: async (ctx, { organizationId, years }) => {
    await requireMembership(ctx, organizationId);
    const groups = await Promise.all(
      [...new Set(years)]
        .filter(
          (year) => Number.isInteger(year) && year >= 1900 && year <= 2200,
        )
        .map((year) =>
          ctx.db
            .query("trainingGroups")
            .withIndex("by_organization_and_year_and_name", (q) =>
              q.eq("organizationId", organizationId).eq("year", year),
            )
            .collect(),
        ),
    );
    return groups.flatMap((rows) =>
      rows.map((group) => ({
        id: group._id,
        name: group.name,
        year: group.year,
      })),
    );
  },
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
    const fallbackStart = `${group.year}-01-01`;
    const fallbackEnd = `${group.year}-12-31`;
    return nodes.map((node) => ({
      id: node._id,
      groupId: node.groupId,
      parentId: node.parentId,
      kind: node.kind,
      startDate:
        node.startDate ?? (node.kind === "SEASON" ? fallbackStart : ""),
      endDate: node.endDate ?? (node.kind === "SEASON" ? fallbackEnd : ""),
      updatedAt: node.updatedAt,
      ...(node.kind === "MACRO"
        ? {
            ...(node.highlightDate
              ? { highlightDate: node.highlightDate }
              : {}),
            ...(node.transitionWeeks !== undefined
              ? { transitionWeeks: node.transitionWeeks }
              : {}),
          }
        : {}),
      ...(node.kind === "MESO"
        ? {
            ...(node.mesocycleType
              ? { mesocycleType: node.mesocycleType }
              : {}),
            ...(node.occurrence !== undefined
              ? { occurrence: node.occurrence }
              : {}),
          }
        : {}),
      ...(node.kind === "SEASON"
        ? {
            trainingStage: node.trainingStage,
            distanceProfile: node.distanceProfile,
            events: node.events,
            highlights: (node.highlights ?? []).map((highlight) => ({
              title: highlight.title,
              ...(highlight.endDate &&
              highlight.endDate !==
                (highlight.date ?? highlight.startDate ?? highlight.endDate)
                ? { endDate: highlight.endDate }
                : {}),
              date:
                highlight.date ??
                highlight.startDate ??
                highlight.endDate ??
                "",
            })),
          }
        : {}),
    }));
  },
});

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
      if (
        input.expectedUpdatedAt !== undefined &&
        existing.updatedAt !== input.expectedUpdatedAt
      )
        planError("PLAN_CHANGED_SINCE_OPEN");
    }

    if (input.kind === "SEASON") {
      if (input.parentId !== null) planError("INVALID_PLAN_PARENT");
      const seasons = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", input.groupId).eq("parentId", null),
        )
        .collect();
      if (seasons.some((season) => season._id !== input.nodeId))
        planError("TRAINING_SEASON_EXISTS");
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
      // Macrocycles deliberately may extend beyond the season date range.
      if (
        input.kind !== "MACRO" &&
        (!parent.startDate ||
          !parent.endDate ||
          !containsRange(
            parent.startDate,
            parent.endDate,
            input.startDate,
            input.endDate,
          ))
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
    }

    const now = Date.now();
    if (input.nodeId) {
      await ctx.db.patch(input.nodeId, {
        origin: "manual",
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

export const saveMacroPlan = mutation({
  args: {
    groupId: v.id("trainingGroups"),
    seasonId: v.id("trainingPlans"),
    expectedUpdatedAt: v.number(),
    highlights: v.array(
      v.object({
        title: v.string(),
        date: v.string(),
      }),
    ),
    macros: v.array(
      v.object({
        id: v.optional(v.id("trainingPlans")),
        expectedUpdatedAt: v.optional(v.number()),
        startDate: v.string(),
        endDate: v.string(),
      }),
    ),
  },
  handler: async (ctx, input) => {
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
    if (season.updatedAt !== input.expectedUpdatedAt)
      planError("PLAN_CHANGED_SINCE_OPEN");

    const seasonStart = season.startDate ?? `${group.year}-01-01`;
    const seasonEnd = season.endDate ?? `${group.year}-12-31`;
    if (!isValidPlainDate(seasonStart) || !isValidPlainDate(seasonEnd))
      planError("INVALID_SEASON_RANGE");

    const rawHighlights = input.highlights.map(({ title, date }) => ({
      title: normalizeRequiredName(title),
      date,
    }));
    if (
      seasonStart > seasonEnd ||
      rawHighlights.some(
        (item) =>
          !item.title ||
          !isValidPlainDate(item.date) ||
          item.date < seasonStart ||
          item.date > seasonEnd,
      )
    )
      planError("INVALID_SEASON_HIGHLIGHT");
    const highlights = rawHighlights.map((item) => {
      if (!item.title) planError("INVALID_SEASON_HIGHLIGHT");
      return {
        title: item.title,
        date: item.date,
      };
    });
    const sortedHighlights = [...highlights].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    if (
      sortedHighlights.some(
        (highlight, index) =>
          index > 0 && sortedHighlights[index - 1]!.date === highlight.date,
      )
    )
      planError("DUPLICATE_SEASON_HIGHLIGHT_DATE");

    const macros = [...input.macros].sort((a, b) =>
      a.startDate.localeCompare(b.startDate),
    );
    if (
      macros.some(
        (macro, index) =>
          !isValidPlainDate(macro.startDate) ||
          !isValidPlainDate(macro.endDate) ||
          macro.startDate > macro.endDate ||
          (index > 0 && macros[index - 1]!.endDate >= macro.startDate),
      )
    )
      planError("INVALID_MACRO_SEQUENCE");
    if (
      sortedHighlights.some(
        (highlight) =>
          !macros.some((macro) =>
            containsRange(
              macro.startDate,
              macro.endDate,
              highlight.date,
              highlight.date,
            ),
          ),
      )
    )
      planError("HIGHLIGHT_NOT_COVERED_BY_MACRO");

    const existing = await ctx.db
      .query("trainingPlans")
      .withIndex("by_group_and_parent", (q) =>
        q.eq("groupId", input.groupId).eq("parentId", season._id),
      )
      .collect();
    const existingById = new Map(existing.map((node) => [node._id, node]));
    const receivedIds = input.macros.flatMap((macro) =>
      macro.id ? [macro.id] : [],
    );
    if (
      new Set(receivedIds).size !== receivedIds.length ||
      receivedIds.some((id) => !existingById.has(id))
    )
      planError("PLAN_NODE_NOT_FOUND");
    for (const macro of macros) {
      if (!macro.id) continue;
      const current = existingById.get(macro.id);
      if (
        !current ||
        current.kind !== "MACRO" ||
        (macro.expectedUpdatedAt !== undefined &&
          current.updatedAt !== macro.expectedUpdatedAt)
      )
        planError("PLAN_CHANGED_SINCE_OPEN");
    }

    const keptIds = new Set(receivedIds);
    for (const macro of macros) {
      if (!macro.id) continue;
      const children = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", input.groupId).eq("parentId", macro.id!),
        )
        .collect();
      if (
        children.some(
          (child) =>
            !child.startDate ||
            !child.endDate ||
            !containsRange(
              macro.startDate,
              macro.endDate,
              child.startDate,
              child.endDate,
            ),
        )
      )
        planError("MACRO_HAS_CHILD_OUTSIDE_RANGE");
    }
    for (const macro of existing) {
      if (keptIds.has(macro._id)) continue;
      const children = await ctx.db
        .query("trainingPlans")
        .withIndex("by_group_and_parent", (q) =>
          q.eq("groupId", input.groupId).eq("parentId", macro._id),
        )
        .collect();
      if (children.length) planError("MACRO_HAS_CHILD_PLANS");
    }

    const now = Date.now();
    await ctx.db.patch("trainingPlans", season._id, {
      highlights: sortedHighlights,
      updatedAt: now,
    });
    const result = [];
    for (const macro of macros) {
      if (macro.id) {
        await ctx.db.patch("trainingPlans", macro.id, {
          startDate: macro.startDate,
          endDate: macro.endDate,
          updatedAt: now,
        });
        result.push(macro.id);
      } else {
        result.push(
          await ctx.db.insert("trainingPlans", {
            organizationId: group.organizationId,
            groupId: input.groupId,
            parentId: season._id,
            kind: "MACRO",
            startDate: macro.startDate,
            endDate: macro.endDate,
            createdAt: now,
            updatedAt: now,
          }),
        );
      }
    }
    for (const macro of existing)
      if (!keptIds.has(macro._id))
        await ctx.db.delete("trainingPlans", macro._id);
    return result;
  },
});

const planRevision = {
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
  const { catalog } = await organizationMaterials(
    ctx,
    group.organizationId,
    group.hiddenMaterials,
  );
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
        s.targets ||
        !Number.isInteger(s.weekday) ||
        s.weekday < 1 ||
        s.weekday > 7 ||
        !validTiming(s) ||
        event.week
          .slice(0, i)
          .some((other) => other.weekday === s.weekday && overlaps(other, s))
      )
        planError("INVALID_EVENT");
      verifyIds(
        stockIds(s.materials),
        catalog.available,
        stockIds(
          season.events
            ?.flatMap((e) => e.week ?? [])
            .find((old) => old.id === s.id)?.materials,
        ),
      );
      await verifyResources(ctx, group, s);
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
    const { season, descendants } = await loadSeasonForUpdate(ctx, input);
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
    const now = Date.now();
    await ctx.db.patch("trainingPlans", season._id, {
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
      if (!retained.has(node._id))
        await ctx.db.delete("trainingPlans", node._id);
    return { macroCount, mesoCount, microCount, seasonEnd: generated.data.end };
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
    if (expectedUpdatedAt !== undefined && node.updatedAt !== expectedUpdatedAt)
      planError("PLAN_CHANGED_SINCE_OPEN");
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
    if (node.kind === "MACRO" && node.parentId && node.highlightDate) {
      const season = await ctx.db.get("trainingPlans", node.parentId);
      if (
        !season ||
        season.kind !== "SEASON" ||
        season.groupId !== node.groupId ||
        season.organizationId !== node.organizationId
      )
        planError("INVALID_PLAN_PARENT");
      await ctx.db.patch("trainingPlans", season._id, {
        highlights: season.highlights?.filter(
          (h) => h.date !== node.highlightDate,
        ),
        updatedAt: Date.now(),
      });
    }
    for (const descendant of descendants.reverse())
      await ctx.db.delete(descendant._id);
    return descendants.length;
  },
});

export const saveGroup = mutation({
  args: {
    organizationId: v.id("organizations"),
    groupId: v.optional(v.id("trainingGroups")),
    name: v.string(),
    year: v.number(),
  },
  handler: async (ctx, input) => {
    await requireMembership(ctx, input.organizationId);
    const name = normalizeRequiredName(input.name);
    if (
      !name ||
      !Number.isInteger(input.year) ||
      input.year < 1900 ||
      input.year > 2200
    )
      throw new ConvexError("INVALID_TRAINING_GROUP");
    const existing = await findGroupName(
      ctx,
      input.organizationId,
      input.year,
      name,
    );
    if (existing && existing._id !== input.groupId)
      throw new ConvexError("TRAINING_GROUP_EXISTS");
    const now = Date.now();
    if (input.groupId) {
      const group = await ctx.db.get(input.groupId);
      if (!group || group.organizationId !== input.organizationId)
        throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
      if (group.year !== input.year) {
        if (
          await ctx.db
            .query("trainingSessions")
            .withIndex("by_group_date", (q) => q.eq("groupId", group._id))
            .first()
        )
          throw new ConvexError("TRAINING_GROUP_YEAR_LOCKED");
        const plans = await ctx.db
          .query("trainingPlans")
          .withIndex("by_organization_and_group", (q) =>
            q
              .eq("organizationId", group.organizationId)
              .eq("groupId", group._id),
          )
          .collect();
        if (plans.some((plan) => plan.kind !== "SEASON"))
          throw new ConvexError("TRAINING_GROUP_YEAR_LOCKED");
      }
      await ctx.db.patch(input.groupId, {
        name,
        year: input.year,
        updatedAt: now,
      });
      return input.groupId;
    }
    const groupId = await ctx.db.insert("trainingGroups", {
      organizationId: input.organizationId,
      name,
      year: input.year,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("trainingPlans", {
      organizationId: input.organizationId,
      groupId,
      parentId: null,
      kind: "SEASON",
      createdAt: now,
      updatedAt: now,
    });
    return groupId;
  },
});

export const copyGroupToYear = mutation({
  args: { groupId: v.id("trainingGroups"), year: v.number() },
  handler: async (ctx, { groupId, year }) => {
    const source = await ctx.db.get(groupId);
    if (!source) throw new ConvexError("TRAINING_GROUP_NOT_FOUND");
    await requireMembership(ctx, source.organizationId);
    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 2200 ||
      year === source.year
    )
      throw new ConvexError("INVALID_TRAINING_GROUP_YEAR");
    if (await findGroupName(ctx, source.organizationId, year, source.name))
      throw new ConvexError("TRAINING_GROUP_EXISTS");
    const sourceMembers = await ctx.db
      .query("trainingGroupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    const now = Date.now();
    const copyId = await ctx.db.insert("trainingGroups", {
      organizationId: source.organizationId,
      name: source.name,
      year,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("trainingPlans", {
      organizationId: source.organizationId,
      groupId: copyId,
      parentId: null,
      kind: "SEASON",
      createdAt: now,
      updatedAt: now,
    });
    for (const member of sourceMembers) {
      const athlete = await ctx.db.get(member.athleteId);
      if (
        !athlete ||
        athlete.archived ||
        athlete.organizationId !== source.organizationId
      )
        continue;
      await ctx.db.insert("trainingGroupMembers", {
        organizationId: source.organizationId,
        groupId: copyId,
        athleteId: member.athleteId,
        createdAt: now,
      });
    }
    return copyId;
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
    if (plans.some((plan) => plan.kind !== "SEASON"))
      throw new ConvexError("TRAINING_GROUP_HAS_PLANS");
    const members = await ctx.db
      .query("trainingGroupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    await Promise.all(members.map((member) => ctx.db.delete(member._id)));
    await Promise.all(plans.map((plan) => ctx.db.delete(plan._id)));
    await ctx.db.delete(groupId);
  },
});

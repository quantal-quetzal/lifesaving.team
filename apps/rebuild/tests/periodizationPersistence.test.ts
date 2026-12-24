import test from "node:test";
import assert from "node:assert/strict";
import { convexTest } from "convex-test";
import { defineSchema, queryGeneric } from "convex/server";
import schema from "../convex/schema";
import { api } from "../convex/_generated/api";

test("periodization checks revisions, ownership and replacement, and preserves cycle IDs", async () => {
  const t = convexTest(schema, {
    "./_generated/api.js": () => import("../convex/_generated/api"),
    "./training.ts": () => import("../convex/training"),
  });
  const { userId, organizationId } = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {});
    const organizationId = await ctx.db.insert("organizations", {
      name: "Test",
      landesverband: "",
      bezirk: "",
      gliederung: "",
      createdBy: userId,
      createdAt: 1,
    });
    await ctx.db.insert("memberships", {
      organizationId,
      userId,
      role: "COACH",
      createdAt: 1,
    });
    return { userId, organizationId };
  });
  // Only session lookup is stubbed. Membership and plan writes use the real mutations.
  t.registerComponent("auth", defineSchema({}), {
    "./_generated/api.js": async () => ({}),
    "./public.ts": async () => ({
      getSession: queryGeneric(
        async (_, { sessionId }: { sessionId: string }) => ({
          userId: sessionId,
        }),
      ),
    }),
  });
  const coach = t.withIdentity({ subject: userId });
  const groupId = await coach.mutation(api.training.saveGroup, {
    organizationId,
    year: 2027,
    name: "A",
  });
  const list = async () =>
    (await coach.query(api.training.listPlanNodes, { groupId }))!;
  const snapshot = async () => {
    const nodes = await list();
    const season = nodes.find((n) => n.kind === "SEASON")!;
    return {
      trainingStage: "ABT" as const,
      distanceProfile: "SPRINT" as const,
      groupId,
      seasonId: season.id,
      expectedUpdatedAt: season.updatedAt,
      expectedNodes: nodes
        .filter((n) => n.kind !== "SEASON")
        .map(({ id, updatedAt }) => ({ id, updatedAt })),
      highlights: [
        { date: "2027-07-17", title: "" },
        { date: "2027-04-10", title: " A " },
      ],
      startDate: "2027-01-05",
      replaceExisting: true,
    };
  };
  const save = api.training.saveSeasonPeriodization;
  const first = await snapshot();
  await assert.rejects(t.mutation(save, first), /UNAUTHENTICATED/);
  const counts = await coach.mutation(save, {
    ...first,
    replaceExisting: false,
  });
  assert.equal(counts.microCount, 30);
  const second = await snapshot();
  assert.equal(second.expectedNodes.length, 43);
  await assert.rejects(coach.mutation(save, first), /PLAN_CHANGED/);
  await assert.rejects(
    coach.mutation(save, { ...second, replaceExisting: false }),
    /CONFIRMATION_REQUIRED/,
  );
  const duplicate = [...second.expectedNodes];
  duplicate[1] = duplicate[0]!;
  await assert.rejects(
    coach.mutation(save, { ...second, expectedNodes: duplicate }),
    /PLAN_CHANGED/,
  );
  await coach.mutation(save, second);
  assert.deepEqual((await snapshot()).expectedNodes, second.expectedNodes);
  const nodes = await list();
  assert.deepEqual(nodes.find((n) => n.kind === "SEASON")?.highlights, [
    { title: "A", date: "2027-04-10" },
    { title: "", date: "2027-07-17" },
  ]);
  assert.equal(nodes.find((n) => n.kind === "SEASON")?.trainingStage, "ABT");
  const third = await snapshot();
  await coach.mutation(save, { ...third, highlights: [first.highlights[1]!] });
  const reduced = await list();
  assert.equal(reduced.filter((n) => n.kind === "MICRO").length, 16);
  assert.ok(
    reduced.every(
      (n) => n.parentId === null || reduced.some((p) => p.id === n.parentId),
    ),
  );
  const lastMacro = reduced.find((n) => n.kind === "MACRO")!;
  await coach.mutation(api.training.deletePlanNode, {
    nodeId: lastMacro.id,
    expectedUpdatedAt: lastMacro.updatedAt,
  });
  assert.equal((await list()).length, 1);
  assert.deepEqual((await list())[0]?.highlights, []);
  await coach.mutation(save, await snapshot());
  const {
    groupId: group,
    seasonId,
    expectedNodes,
    expectedUpdatedAt,
  } = await snapshot();
  const clear = { groupId: group, seasonId, expectedNodes, expectedUpdatedAt };
  await assert.rejects(
    coach.mutation(api.training.clearSeasonPeriodization, {
      ...clear,
      expectedNodes: [],
    }),
    /PLAN_CHANGED/,
  );
  await coach.mutation(api.training.clearSeasonPeriodization, clear);
  assert.equal((await list()).length, 1);
  assert.deepEqual((await list())[0]?.highlights, []);
  await coach.mutation(api.training.deletePlanNode, { nodeId: seasonId });
  assert.deepEqual(await list(), []);
});

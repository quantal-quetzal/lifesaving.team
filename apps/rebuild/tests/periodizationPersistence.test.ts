import test from "node:test";
import assert from "node:assert/strict";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";

test("periodization checks revisions, ownership and replacement, and preserves cycle IDs", async () => {
  const { t, coach, groupId } = await trainingFixture();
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
  await assert.rejects(
    coach.mutation(api.training.deletePlanNode, { nodeId: lastMacro.id }),
    /GENERATED_MACRO_ONLY/,
  );
  for (const nodeId of [undefined, lastMacro.id])
    await assert.rejects(
      coach.mutation(api.training.savePlanNode, {
        groupId,
        nodeId,
        parentId: lastMacro.parentId,
        kind: "MACRO",
        startDate: lastMacro.startDate,
        endDate: lastMacro.endDate,
      }),
      /GENERATED_MACRO_ONLY/,
    );
  assert.deepEqual(await list(), reduced);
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

test("new season and generated cycles commit together without an end date", async () => {
  const { coach, groupId } = await trainingFixture();
  const list = () => coach.query(api.training.listPlanNodes, { groupId });
  const create = {
    groupId,
    startDate: "2028-01-03",
    highlights: [{ date: "2028-04-15", title: "" }],
    expectedUpdatedAt: 0,
    expectedNodes: [],
    replaceExisting: false,
  };
  const save = api.training.saveSeasonPeriodization;
  await assert.rejects(
    coach.mutation(save, { ...create, highlights: [] }),
    /INVALID_PERIODIZATION/,
  );
  assert.equal((await list())!.length, 1);
  const result = await coach.mutation(save, create);
  const nodes = (await list())!;
  assert.equal(
    nodes.find((n) => n.id === result.seasonId)?.endDate,
    result.seasonEnd,
  );
  assert.equal(nodes.filter((n) => n.parentId === result.seasonId).length, 1);
  await assert.rejects(coach.mutation(save, create), /SEASON_OVERLAP/);
  assert.deepEqual(await list(), nodes);
});

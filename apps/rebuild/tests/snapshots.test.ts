import test from "node:test";
import assert from "node:assert/strict";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
import { readPlan } from "../src/features/training/load/snapshot";

test("saved season protects the hierarchy, freezes worksheets and keeps a separate draft", async () => {
  const { coach, t, groupId } = await trainingFixture();
  const a = api.training;
  const revision = async () => {
    const nodes = (await coach.query(a.listPlanNodes, { groupId }))!;
    const [season] = nodes.filter((n) => n.kind === "SEASON");
    return {
      groupId,
      seasonId: season.id,
      expectedUpdatedAt: season.updatedAt,
      expectedNodes: nodes
        .filter((n) => n.id !== season.id)
        .map(({ id, updatedAt }) => ({ id, updatedAt })),
    };
  };
  const config = {
    trainingStage: "AST" as const,
    distanceProfile: "SPRINT" as const,
    startDate: "2027-01-05",
    highlights: [{ date: "2027-07-17", title: "Finale" }],
    replaceExisting: true,
  };
  await coach.mutation(a.saveSeasonPeriodization, {
    ...config,
    ...(await revision()),
  });
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: 0,
    slots: [1, 3, 5].map((weekday) => ({
      id: String(weekday),
      weekday,
      time: "18:00",
      activity: "Wasser" as const,
      minutes: 90,
      location: "Halle",
    })),
  });
  const before = await revision();
  const snapshotId = await coach.mutation(a.saveSnapshot, {
    ...before,
    name: "Januar",
  });
  const key = { snapshotId, seasonId: before.seasonId };
  const saved = await coach.query(a.snapshotData, key);
  assert.ok(saved);
  const plan = readPlan(saved.json);
  assert.ok(
    plan.macros
      .flatMap((m) => m.sheets)
      .some((s) =>
        s.weeks.some((w) => [...w.byTime.values()].some((r) => r.sets.length)),
      ),
  );
  await assert.rejects(t.query(a.snapshotData, key), /UNAUTHENTICATED/);
  await assert.rejects(coach.mutation(a.deleteSnapshot, key), /PLAN_LOCKED/);
  await assert.rejects(
    coach.mutation(a.deletePlanNode, {
      nodeId: before.expectedNodes.at(-1)!.id,
    }),
    /PLAN_LOCKED/,
  );
  await assert.rejects(
    coach.mutation(a.saveSeasonPeriodization, {
      ...config,
      ...(await revision()),
    }),
    /PLAN_LOCKED/,
  );
  await assert.rejects(
    coach.mutation(a.switchSnapshot, { ...before, snapshotId: null }),
    /PLAN_CHANGED/,
  );
  await coach.mutation(a.switchSnapshot, {
    ...(await revision()),
    snapshotId: null,
  });
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: 1,
    slots: [],
  });
  await coach.mutation(a.saveSeasonPeriodization, {
    ...config,
    ...(await revision()),
    startDate: "2027-02-01",
  });
  await coach.mutation(a.switchSnapshot, { ...(await revision()), snapshotId });
  assert.deepEqual(await coach.query(a.snapshotData, key), saved);
  await coach.mutation(a.switchSnapshot, {
    ...(await revision()),
    snapshotId: null,
  });
  assert.equal(
    (await coach.query(a.listPlanNodes, { groupId }))!.find(
      (n) => n.id === key.seasonId,
    )?.startDate,
    "2027-02-01",
  );
  await assert.rejects(
    coach.mutation(a.deletePlanNode, { nodeId: key.seasonId }),
    /PLAN_HAS_SNAPSHOTS/,
  );
  await coach.mutation(a.deleteSnapshot, key);
  assert.equal(await coach.query(a.snapshotData, key), null);
  assert.deepEqual(
    await coach.query(a.snapshots, { seasonId: key.seasonId }),
    [],
  );
});

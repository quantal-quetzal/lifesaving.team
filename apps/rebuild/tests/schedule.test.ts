import test from "node:test";
import assert from "node:assert/strict";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
import {
  candidates,
  berlinNow,
  validTiming,
} from "../src/features/training/weekModel";

const timing = {
  time: "18:00",
  minutes: 60,
  location: "Halle",
  activity: "Wasser" as const,
};
const slots = [
  { ...timing, id: "a", weekday: 1 },
  { ...timing, id: "b", weekday: 1, time: "19:00" },
];
const monday = "2099-01-05";
const {
  week,
  saveTemplate,
  saveSession,
  applyTemplate,
  deleteSession,
  savePlan,
  upcoming,
} = api.schedule;
test("one template per group, access control, revision, validation and deletion", async () => {
  const { coach, t, groupId, organizationId } = await trainingFixture();
  const input = { groupId, slots, revision: 0 };
  await assert.rejects(t.mutation(saveTemplate, input), /UNAUTHENTICATED/);
  const other = await t.run((ctx) => ctx.db.insert("users", {}));
  await assert.rejects(
    t.withIdentity({ subject: other }).mutation(saveTemplate, input),
    /ACCESS_DENIED/,
  );
  await assert.rejects(
    coach.mutation(saveTemplate, {
      ...input,
      slots: [slots[0]!, { ...slots[1]!, time: "18:59" }],
    }),
    /OVERLAP/,
  );
  await coach.mutation(saveTemplate, input);
  await assert.rejects(coach.mutation(saveTemplate, input), /CONFLICT/);
  const otherGroup = await coach.mutation(api.training.saveGroup, {
    organizationId,
    name: "B",
  });
  assert.deepEqual(
    (await coach.query(week, { groupId: otherGroup, monday })).slots,
    [],
  );
  await coach.mutation(saveTemplate, { groupId, slots: [], revision: 1 });
  assert.deepEqual((await coach.query(week, { groupId, monday })).slots, []);
});
test("apply is atomic, skips past, occupied and intentionally emptied weeks", async () => {
  const { coach, groupId } = await trainingFixture();
  await coach.mutation(saveTemplate, { groupId, slots, revision: 0 });
  const input = { groupId, revision: 1, monday, count: 2 };
  assert.equal(
    (await coach.mutation(applyTemplate, { ...input, monday: "2020-01-06" }))
      .weeks,
    0,
  );
  await coach.mutation(saveSession, { groupId, date: "2099-01-12", ...timing });
  const results = await Promise.all([
    coach.mutation(applyTemplate, input),
    coach.mutation(applyTemplate, input),
  ]);
  assert.equal(results[0].sessions + results[1].sessions, 2);
  const current = await coach.query(week, { groupId, monday });
  assert.equal(current.sessions.length, 2);
  for (const row of current.sessions)
    await coach.mutation(deleteSession, {
      groupId,
      id: row._id,
      revision: row.revision,
    });
  await coach.mutation(saveTemplate, {
    groupId,
    revision: 1,
    slots: slots.slice(1),
  });
  await assert.rejects(coach.mutation(applyTemplate, input), /CONFLICT/);
  assert.equal(
    (await coach.mutation(applyTemplate, { ...input, revision: 2 })).sessions,
    0,
  );
  assert.equal(
    (await coach.query(week, { groupId, monday })).sessions.length,
    0,
  );
});
test("move sessions across weeks, preserve workouts, reject collisions and stale edits", async () => {
  const { coach, groupId } = await trainingFixture();
  const id = await coach.mutation(saveSession, {
    groupId,
    date: monday,
    ...timing,
  });
  await assert.rejects(
    coach.mutation(saveSession, { groupId, date: monday, ...timing }),
    /OVERLAP/,
  );
  const key = { groupId, id, revision: 1 };
  await coach.mutation(savePlan, { ...key, plan: "## Technik" });
  await assert.rejects(coach.mutation(deleteSession, key), /CONFLICT/);
  await coach.mutation(saveSession, {
    groupId,
    existing: { id, revision: 2 },
    date: "2099-01-14",
    ...timing,
  });
  const next = await coach.query(upcoming, {
    groupId,
    date: monday,
    time: "00:00",
  });
  assert.equal(next?.plan, "## Technik");
  assert.equal(next?.date, "2099-01-14");
  assert.equal(
    (await coach.query(week, { groupId, monday })).sessions.length,
    0,
  );
  await assert.rejects(
    coach.mutation(api.training.deleteGroup, { groupId }),
    /HAS_PLANS/,
  );
  await coach.mutation(savePlan, { ...key, revision: 3, plan: "" });
  await coach.mutation(deleteSession, { ...key, revision: 4 });
  assert.equal(
    await coach.query(upcoming, { groupId, date: monday, time: "00:00" }),
    null,
  );
});
test("Berlin calendar cuts off elapsed times including DST", () => {
  const now = berlinNow(Date.parse("2099-01-05T17:15:00Z"));
  assert.equal(now.time, "18:15");
  assert.equal(candidates(slots, monday, now).length, 1);
  assert.equal(
    berlinNow(Date.parse("2027-07-01T22:15:00Z")).date,
    "2027-07-02",
  );
  assert.equal(validTiming({ ...timing, time: "23:30" }), false);
});

test("preview and application leave a planned week intact across season rebuilds", async () => {
  const { coach, groupId } = await trainingFixture();
  const id = await coach.mutation(saveSession, {
    groupId,
    date: monday,
    ...timing,
  });
  await coach.mutation(savePlan, { groupId, id, revision: 1, plan: "Technik" });
  await coach.mutation(saveTemplate, { groupId, revision: 0, slots });
  const input = { groupId, monday, count: 2 };
  assert.deepEqual(await coach.query(api.schedule.previewTemplate, input), {
    revision: 1,
    sessions: 2,
    skipped: [monday],
  });
  const [season] = (await coach.query(api.training.listPlanNodes, {
    groupId,
  }))!;
  await coach.mutation(api.training.saveSeasonPeriodization, {
    groupId,
    seasonId: season!.id,
    expectedUpdatedAt: season!.updatedAt,
    expectedNodes: [],
    replaceExisting: false,
    startDate: monday,
    highlights: [{ title: "Ziel", date: "2099-04-04" }],
  });
  const result = await coach.mutation(applyTemplate, { ...input, revision: 1 });
  assert.deepEqual(result, { weeks: 1, sessions: 2, skipped: 1 });
  const original = await coach.query(week, { groupId, monday });
  assert.equal(original.sessions[0]?._id, id);
  assert.equal(original.sessions[0]?.plan, "Technik");
});
test("selective updates match manual sessions, protect history and reject stale edits atomically", async () => {
  const { coach, groupId } = await trainingFixture();
  await coach.mutation(saveTemplate, {
    groupId,
    revision: 0,
    slots: slots.map((s) => ({
      ...s,
      objective: "Sprint" as const,
      location: "",
      lanes: 2,
    })),
  });
  const create = (date: string, time: string) =>
    coach.mutation(saveSession, { ...timing, date, time, groupId });
  const id = await create(monday, "18:00");
  const other = await create(monday, "19:00");
  const past = await create("2020-01-06", "18:00");
  await create(monday, "20:00");
  const args = { groupId, monday, count: 1 };
  const preview = await coach.query(api.schedule.previewChanges, args);
  assert.equal(preview.rows.length, 2);
  assert.deepEqual(
    preview.rows[0].changes.map((c) => c.field),
    ["objective", "lanes"],
  );
  const apply = (ids: (typeof id)[], revision = 1) =>
    coach.mutation(api.schedule.applyChanges, {
      groupId,
      revision: 1,
      rows: ids.map((id) => ({ id, revision, fields: ["objective"] })),
    });
  await assert.rejects(apply([past]), /CONFLICT/);
  await coach.mutation(savePlan, {
    groupId,
    id: other,
    revision: 1,
    plan: "Technik",
  });
  await assert.rejects(apply([id, other]), /CONFLICT/);
  await apply([other], 2);
  const result = await coach.query(week, { groupId, monday });
  assert.equal(result.sessions[0].revision, 1);
  const row = result.sessions[1];
  assert.equal(row.plan, "Technik");
  assert.equal(row.location, "Halle");
  assert.equal(row.objective, "Sprint");
  assert.equal(row.focuses, undefined);
  assert.equal(row.lanes, undefined);
});
test("custom range clips creation and selective changes to inclusive days", async () => {
  const { coach, groupId } = await trainingFixture();
  const template = [slots[0], { ...slots[1], weekday: 3 }];
  await coach.mutation(saveTemplate, { groupId, revision: 0, slots: template });
  const range = {
    groupId,
    monday,
    count: 2,
    from: "2099-01-06",
    to: "2099-01-12",
  };
  const preview = await coach.query(api.schedule.previewTemplate, range);
  assert.equal(preview.sessions, 2);
  assert.equal(
    (await coach.mutation(applyTemplate, { ...range, revision: 1 })).sessions,
    2,
  );
  await coach.mutation(saveTemplate, {
    groupId,
    revision: 1,
    slots: template.map((slot) => ({ ...slot, objective: "Technik" })),
  });
  const changes = await coach.query(api.schedule.previewChanges, {
    ...range,
    count: 1,
    to: "2099-01-07",
  });
  assert.deepEqual(
    changes.rows.map((r) => r.date),
    ["2099-01-07"],
  );
  assert.deepEqual(
    (await coach.query(api.schedule.previewChanges, range)).rows.map(
      (r) => r.date,
    ),
    ["2099-01-07", "2099-01-12"],
  );
  await assert.rejects(
    coach.query(api.schedule.previewTemplate, { ...range, to: "2099-01-05" }),
    /INVALID_DATE/,
  );
});

test("Stored normal weeks carry only schedule fields forward, leaving plans and archive untouched", async () => {
  const { coach, t, groupId } = await trainingFixture();
  const archive = await t.run(async (ctx) => {
    const owner = await ctx.db.insert("users", {});
    await ctx.db.patch(groupId, {
      normalWeek: [
        {
          ...slots[0],
          objective: "Schnelligkeit, Puppe",
          equipment: "Brett",
          occupancy: "HIGH",
          preferredMeters: 200,
          materials: [{ id: "fins" }],
        },
      ],
      weekRevision: 1,
    });
    return ctx.db.insert("archivedSessions", {
      owner,
      externalId: "A",
      json: "original",
    });
  });
  await coach.mutation(applyTemplate, {
    groupId,
    monday,
    count: 1,
    revision: 1,
  });
  const [row] = (await coach.query(week, { groupId, monday })).sessions;
  assert.equal(row.objective, "Schnelligkeit, Puppe");
  for (const key of [
    "materials",
    "equipment",
    "occupancy",
    "preferredMeters",
    "targets",
  ])
    assert.ok(!(key in row));
  await coach.mutation(savePlan, {
    groupId,
    id: row._id,
    revision: 1,
    plan: "4 × 50 m mit Brett",
  });
  await coach.mutation(saveSession, {
    groupId,
    ...timing,
    existing: { id: row._id, revision: 2 },
    date: monday,
    objective: "   ",
  });
  const [edited] = (await coach.query(week, { groupId, monday })).sessions;
  assert.equal(edited.objective, undefined);
  assert.equal(edited.plan, "4 × 50 m mit Brett");
  assert.equal((await t.run((ctx) => ctx.db.get(archive)))?.json, "original");
});
test("The optional focus also works on land and sessions can diverge from their template", async () => {
  const { coach, groupId } = await trainingFixture();
  const slot = {
    ...slots[0],
    activity: "Athletik" as const,
    objective: "  Stabilität  ",
  };
  await coach.mutation(saveTemplate, { groupId, revision: 0, slots: [slot] });
  await coach.mutation(applyTemplate, {
    groupId,
    monday,
    count: 1,
    revision: 1,
  });
  const [row] = (await coach.query(week, { groupId, monday })).sessions;
  assert.equal(row.objective, "Stabilität");
  await coach.mutation(saveSession, {
    groupId,
    ...timing,
    activity: "Athletik",
    existing: { id: row._id, revision: 1 },
    date: monday,
    objective: "Mobilität",
  });
  const result = await coach.query(week, { groupId, monday });
  assert.equal(result.sessions[0].objective, "Mobilität");
  assert.equal(result.slots[0].objective, "Stabilität");
  await assert.rejects(
    coach.mutation(saveSession, {
      groupId,
      ...timing,
      date: "2099-01-06",
      objective: "x".repeat(121),
    }),
    /INVALID_SLOT/,
  );
});

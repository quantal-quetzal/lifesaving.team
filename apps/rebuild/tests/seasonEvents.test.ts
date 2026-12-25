import test from "node:test";
import assert from "node:assert/strict";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
import {
  adjustEvents,
  dayEffects,
  type SeasonEvent,
} from "../src/features/training/seasonEvents";
import {
  planSeason,
  generateSeason,
} from "../src/features/training/seasonPeriodization";

const monday = "2099-01-05",
  date = "2099-01-07",
  title = "";
const regular = {
  weekday: 1,
  id: "regular",
  time: "18:00",
  minutes: 60,
  location: "Halle",
  activity: "Wasser" as const,
};
const special = { ...regular, weekday: 3, id: "camp", time: "17:00" };
test("Only A anchors cycles, including when several races overlap", () => {
  const a = {
    kind: "A" as const,
    title,
    date: "2099-04-04",
    endDate: "2099-04-05",
  };
  const base = generateSeason({ start: monday, highlights: [a.date] });
  const events: SeasonEvent[] = [
    a,
    { kind: "B", title, date, load: "reduce" },
    { kind: "C", title, date },
    { kind: "D", title, date },
  ];
  const plan = planSeason(monday, events);
  assert.deepEqual(plan.data, base.data);
  assert.deepEqual(plan, planSeason(monday, [...events].reverse()));
  assert.deepEqual(plan.adjustments[0].instructions[0].races, ["B", "C", "D"]);
  assert.equal(plan.adjustments[0].instructions[0].load, "reduce");
  assert.deepEqual(planSeason(monday, [a]).data, base.data);
  assert.equal(planSeason(monday, [{ ...a, date }]).data, null);
});
test("Structured constraints take priority independently of name, order or calendar boundary", () => {
  const range = { start: "2026-12-30", end: "2027-01-05" };
  const common = { title, date: "2026-12-27", endDate: "2027-01-02" };
  const entries: SeasonEvent[] = [
    { ...common, kind: "holidays", availability: "more", load: "increase" },
    { ...common, kind: "camp", availability: "none" },
    { ...common, kind: "A" },
    { kind: "holiday", date, title },
  ];
  const result = adjustEvents(range, entries);
  assert.deepEqual(result, adjustEvents(range, [...entries].reverse()));
  assert.equal(result.segments[0].start, range.start);
  assert.equal(result.segments[0].instructions[0].blocked, true);
  assert.equal(result.segments[0].instructions[0].load, undefined);
  for (const code of [
    "EVENT_CLIPPED",
    "OUTSIDE_SEASON",
    "RACE_CONFLICT",
    "AVAILABILITY_CONFLICT",
    "LOAD_CONFLICT",
  ])
    assert.ok(result.feedback.some((f) => f.code === code));
  assert.equal(dayEffects(entries, "2027-01-03").blocked, false);
  assert.equal(
    dayEffects([{ ...common, kind: "break" }], range.start).blocked,
    false,
  );
  assert.equal(
    dayEffects(
      [{ ...common, kind: "camp", load: "reduce" }, entries[0]],
      range.start,
    ).load,
    "reduce",
  );
});
test("Different special weeks only block days with different slots", () => {
  const events: SeasonEvent[] = ["15:00", "16:00"].map((time) => ({
    kind: "course",
    title,
    date: monday,
    endDate: date,
    week: [{ ...special, time }],
  }));
  assert.equal(dayEffects(events, monday).blocked, false);
  assert.deepEqual(dayEffects(events, date).codes, ["WEEK_CONFLICT"]);
  assert.deepEqual(dayEffects(events, date).week, []);
  assert.equal(dayEffects([], date).week, undefined);
});
test("Preview and apply use current events, keep existing sessions and restore the template after deletion", async () => {
  const { t, coach, groupId } = await trainingFixture();
  const snapshot = async () => {
    const nodes = (await coach.query(api.training.listPlanNodes, { groupId }))!;
    const season = nodes.find((n) => n.kind === "SEASON")!;
    return {
      groupId,
      seasonId: season.id,
      expectedUpdatedAt: season.updatedAt,
      expectedNodes: nodes
        .filter((n) => n.kind !== "SEASON")
        .map(({ id, updatedAt }) => ({ id, updatedAt })),
    };
  };
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: 0,
    slots: [regular, { ...regular, id: "wed", weekday: 3 }],
  });
  await coach.mutation(api.training.saveSeasonPeriodization, {
    ...(await snapshot()),
    startDate: monday,
    highlights: [{ title, date: "2099-04-04" }],
    replaceExisting: false,
    trainingStage: "ABT",
    distanceProfile: "SPRINT",
  });
  const initial = await snapshot();
  const saveEvents = api.training.saveSeasonEvents;
  const clear = { ...initial, events: [] };
  const other = await t.run((ctx) => ctx.db.insert("users", {}));
  await assert.rejects(t.mutation(saveEvents, clear), /UNAUTHENTICATED/);
  await assert.rejects(
    t.withIdentity({ subject: other }).mutation(saveEvents, clear),
    /ACCESS_DENIED/,
  );
  await assert.rejects(
    coach.mutation(saveEvents, {
      ...initial,
      events: [{ kind: "camp", date, title, endDate: monday }],
    }),
    /INVALID_EVENT/,
  );
  await assert.rejects(
    coach.mutation(saveEvents, {
      ...initial,
      events: [
        {
          kind: "camp",
          date,
          title,
          week: [special, { ...special, id: "overlap" }],
        },
      ],
    }),
    /INVALID_EVENT/,
  );
  assert.deepEqual(await snapshot(), initial);
  const input = { groupId, monday, count: 1 };
  const preview = () => coach.query(api.schedule.previewTemplate, input);
  const before = await preview();
  await coach.mutation(api.training.saveSeasonEvents, {
    ...initial,
    events: [
      { kind: "pool", title, date: monday, availability: "none" },
      { kind: "camp", date, title, week: [special] },
    ],
  });
  await assert.rejects(
    coach.mutation(api.schedule.applyTemplate, {
      ...input,
      revision: before.revision,
    }),
    /CONFLICT/,
  );
  await assert.rejects(coach.mutation(saveEvents, clear), /PLAN_CHANGED/);
  const active = await preview();
  assert.equal(active.sessions, 1);
  await coach.mutation(api.schedule.applyTemplate, {
    ...input,
    revision: active.revision,
  });
  const week = () => coach.query(api.schedule.week, { groupId, monday });
  assert.deepEqual((await week()).feedback, []);
  const rows = (await week()).sessions;
  assert.deepEqual(
    rows.map((r) => [r.date, r.time]),
    [[date, special.time]],
  );
  await coach.mutation(api.training.saveSeasonEvents, {
    ...(await snapshot()),
    events: [
      {
        kind: "pool",
        title,
        date,
        endDate: "2099-01-20",
        availability: "none",
      },
    ],
  });
  assert.ok(
    (await week()).feedback.some((f) => f.code === "SESSION_PROTECTED"),
  );
  const next = () =>
    coach.query(api.schedule.previewTemplate, {
      ...input,
      monday: "2099-01-12",
    });
  assert.equal((await next()).sessions, 0);
  await coach.mutation(api.training.saveSeasonEvents, {
    ...(await snapshot()),
    events: [],
  });
  assert.equal((await next()).sessions, 2);
  assert.deepEqual((await week()).sessions, rows);
  assert.deepEqual((await snapshot()).expectedNodes, initial.expectedNodes);
});

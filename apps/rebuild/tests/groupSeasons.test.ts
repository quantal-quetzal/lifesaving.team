import test from "node:test";
import assert from "node:assert/strict";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
import { displayEvents } from "../src/features/training/holidayDisplay";
import { holidayStates } from "../src/features/training/holidayStates";
import { keys } from "../src/features/training/catalog";

test("Groups have no year. Navigation includes each intersecting season year once", async () => {
  const { coach, t, organizationId, groupId } = await trainingFixture();
  const a = api.training;
  const other = await coach.mutation(a.saveGroup, {
    organizationId,
    name: "B",
  });
  assert.equal("year" in (await t.run((ctx) => ctx.db.get(other)))!, false);
  assert.deepEqual(await coach.query(a.listPlanNodes, { groupId: other }), []);
  await assert.rejects(
    coach.mutation(a.saveGroup, { organizationId, name: "b" }),
    /TRAINING_GROUP_EXISTS/,
  );
  const create = (startDate: string, endDate: string) =>
    coach.mutation(a.savePlanNode, {
      groupId,
      parentId: null,
      kind: "SEASON",
      startDate,
      endDate,
    });
  const next = await create("2028-09-01", "2029-03-31");
  await create("2029-04-01", "2029-10-01");
  await assert.rejects(create("2028-06-01", "2028-09-01"), /SEASON_OVERLAP/);
  assert.deepEqual(
    await coach.query(a.listYears, { organizationId }),
    [2029, 2028, 2027],
  );
  assert.deepEqual(
    (await coach.query(a.listGroups, { organizationId, year: 2031 })).map(
      (g) => g.id,
    ),
    [other],
  );
  assert.deepEqual(
    await coach.query(a.listNavigationGroups, {
      organizationId,
      years: [2028, 2029],
    }),
    [{ id: groupId, name: "A", year: 2028, years: [2028, 2029] }],
  );
  const season = (await coach.query(a.listPlanNodes, { groupId }))!.find(
    (n) => n.id === next,
  )!;
  await assert.rejects(
    coach.mutation(a.saveSeasonPeriodization, {
      groupId,
      seasonId: next,
      startDate: "2028-09-01",
      expectedUpdatedAt: season.updatedAt,
      expectedNodes: [],
      highlights: [{ date: "2029-04-15", title: "" }],
      replaceExisting: false,
    }),
    /SEASON_OVERLAP/,
  );
  await coach.mutation(a.deletePlanNode, {
    nodeId: next,
    expectedUpdatedAt: season.updatedAt,
  });
  assert.deepEqual(
    await coach.query(a.listYears, { organizationId }),
    [2029, 2027],
  );
});
test("Holiday display is season-local, reversible and absent from the schedule", async () => {
  const { coach, groupId } = await trainingFixture();
  const a = api.training;
  const first = (await coach.query(a.listPlanNodes, { groupId }))![0]!;
  const second = await coach.mutation(a.savePlanNode, {
    groupId,
    parentId: null,
    kind: "SEASON",
    startDate: "2028-01-01",
    endDate: "2028-12-31",
  });
  const snapshot = async () =>
    (await coach.query(a.listPlanNodes, { groupId }))!.find(
      (n) => n.id === second,
    )!;
  const set = async (holidayState: "NW" | null) =>
    coach.mutation(a.saveSeasonEvents, {
      groupId,
      seasonId: second,
      expectedUpdatedAt: (await snapshot()).updatedAt,
      expectedNodes: [],
      holidayState,
      publicHolidayState: holidayState,
    });
  const week = () =>
    coach.query(api.schedule.week, { groupId, monday: "2028-07-24" });
  const before = await week();
  await set("NW");
  assert.equal((await snapshot()).holidayState, "NW");
  assert.equal((await snapshot()).publicHolidayState, "NW");
  assert.deepEqual(
    (await coach.query(a.listPlanNodes, { groupId }))!.find(
      (n) => n.id === first.id,
    ),
    first,
  );
  assert.deepEqual(await week(), before);
  await set(null);
  assert.equal((await snapshot()).holidayState, undefined);
  assert.equal((await snapshot()).publicHolidayState, undefined);
  await coach.mutation(a.saveSeasonEvents, {
    groupId,
    seasonId: second,
    expectedUpdatedAt: (await snapshot()).updatedAt,
    expectedNodes: [],
    events: [{ kind: "camp", date: "2028-07-24", title: "Camp" }],
  });
  assert.equal((await week()).events[0].title, "Camp");
});
test("All Länder have summer dates through 2030, including cross-year Christmas breaks", () => {
  assert.equal(keys(holidayStates).length, 16);
  for (const state of keys(holidayStates))
    for (const year of [2026, 2027, 2028, 2029, 2030]) {
      const events = displayEvents([], state, {
        start: year + "-01-01",
        end: year + "-12-31",
      });
      assert.equal(
        events.filter((e) => e.title === "Sommerferien").length,
        1,
        state + " " + year,
      );
    }
  assert.equal(
    displayEvents([], "NW", { start: "2027-01-01", end: "2027-01-03" })[0].date,
    "2026-12-23",
  );
  assert.deepEqual(
    displayEvents([], undefined, { start: "2027-01-01", end: "2027-12-31" }),
    [],
  );
});

test("Feiertage je Bundesland und Jahreswechsel nur zur Anzeige", () => {
  const range = { start: "2027-05-06", end: "2028-01-01" };
  for (const state of keys(holidayStates)) {
    const events = displayEvents([], undefined, range, state);
    assert.equal(events[0].title, "Christi Himmelfahrt", state);
    assert.equal(events.at(-1)?.date, "2028-01-01");
    assert.equal(
      events.find((e) => e.date === "2027-10-03")?.title,
      "Tag der Deutschen Einheit",
    );
    assert.equal(
      events.some((e) => e.date === "2027-05-27" && e.title === "Fronleichnam"),
      ["BW", "BY", "HE", "NW", "RP", "SL"].includes(state),
      state,
    );
  }
  assert.equal(
    displayEvents(
      [{ kind: "holiday", title: "Himmelfahrt", date: range.start }],
      undefined,
      range,
      "NW",
    ).filter((e) => e.date === range.start).length,
    1,
  );
});

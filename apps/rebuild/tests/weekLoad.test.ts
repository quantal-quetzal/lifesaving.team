import { test } from "node:test";
import assert from "node:assert/strict";
import {
  availableSlots,
  distribute,
  type WaterSlot,
} from "../src/features/training/load/week";
import { profile } from "../src/features/training/load/model";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
const w: WaterSlot = {
  date: "2099-01-07",
  id: "a",
  time: "16:00",
  activity: "Wasser",
  location: "",
  minutes: 60,
  poolMeters: 25,
};
const p = profile("PREPARATION", 2, 4, {
  trainingStage: "ABT",
  distanceProfile: "SPRINT",
});
const ref = { distanceMeters: 2000, durationMinutes: 45 };
test("independent water sessions, overrides and no redistribution", () => {
  const slots: WaterSlot[] = [
    w,
    { ...w, id: "b", time: "18:00", objective: "Sprint", goalMeters: 1000 },
    { ...w, id: "c", date: "2099-01-08", minutes: 75 },
    { ...w, id: "d", activity: "Kraft" },
  ];
  for (const input of [slots, slots.toReversed()]) {
    const week = distribute(p, input, [], ref);
    assert.equal(week.sessions.length, 3);
    for (const session of week.sessions) {
      assert.deepEqual(
        session,
        distribute(p, [session.slot], [], ref).sessions[0],
      );
      assert.deepEqual(session.params, p);
    }
    assert.equal(week.total, 2250 + 1000 + 2850);
  }
  assert.equal(distribute(p, [w], [], ref).total, 2250);
  assert.equal(distribute(p, [w], []).total, undefined);
  assert.equal(
    distribute(p, [w], [{ kind: "A", date: w.date, title: "" }]).sessions[0]
      .params.pattern,
    "recovery",
  );
  assert.equal(
    distribute(
      p,
      [w],
      [{ kind: "break", date: w.date, title: "", availability: "none" }],
    ).sessions.length,
    0,
  );
});
test("normal week is only a fallback, even when last planned session was deleted", async () => {
  const { coach, groupId } = await trainingFixture();
  const monday = "2099-01-05";
  const now = { date: "2098-01-01", time: "00:00" };
  const timing = {
    activity: w.activity,
    time: w.time,
    location: "Halle",
    minutes: 60,
  };
  const read = async () =>
    availableSlots(
      await coach.query(api.schedule.week, { groupId, monday }),
      monday,
      now,
    );
  const initial = await coach.query(api.schedule.week, { groupId, monday });
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: initial.revision,
    slots: [{ ...timing, id: "abc", weekday: 1 }],
  });
  assert.equal((await read()).provisional, true);
  assert.equal((await read()).slots.length, 1);
  const id = await coach.mutation(api.schedule.saveSession, {
    groupId,
    date: w.date,
    ...timing,
    goalMeters: 1200,
  });
  assert.deepEqual(
    (await read()).slots.map((s) => s.goalMeters),
    [1200],
  );
  await coach.mutation(api.schedule.deleteSession, {
    groupId,
    id,
    revision: 1,
  });
  assert.equal((await read()).slots.length, 0);
});

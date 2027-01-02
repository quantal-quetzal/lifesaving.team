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
      assert.deepEqual({ ...session.params, share: p.share }, p);
      assert.equal(
        Number(session.params.share.toFixed(4)),
        session.slot.minutes === 60 ? 0.5375 : 0.59,
      );
    }
    assert.equal(week.total, 2550 + 1000 + 3150);
  }
  assert.equal(distribute(p, [w], [], ref).total, 2550);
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

test("concrete weeks override print defaults, fill preserves work and reset restores the live template", async () => {
  const { coach, groupId } = await trainingFixture();
  const monday = "2099-01-05";
  const key = { groupId, monday };
  const read = () => coach.query(api.schedule.week, key);
  const print = () =>
    coach.query(api.schedule.printSchedule, { ...key, end: "2099-01-12" });
  const { time, minutes, location, activity } = w;
  const timing = { time, minutes, location, activity };
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: (await read()).revision,
    slots: [
      { ...timing, id: "m", weekday: 1, focuses: ["A", "S"] },
      { ...timing, id: "w", weekday: 3 },
    ],
  });
  const revise = async (mode: "fill" | "reset") => {
    const { sessions, revision } = await read();
    return coach.mutation(api.schedule.reviseWeek, {
      ...key,
      mode,
      revision,
      expected: sessions.map((s) => ({ id: s._id, revision: s.revision })),
    });
  };
  assert.equal((await print()).weeks[monday], undefined);
  const id = await coach.mutation(api.schedule.saveSession, {
    groupId,
    date: w.date,
    ...timing,
    minutes: 75,
    goalMeters: 1800,
    focuses: ["KA"],
  });
  const planned = (await print()).weeks[monday];
  assert.equal(planned.length, 1);
  assert.equal(planned[0].hasPlan, false);
  assert.equal(planned[0].goalMeters, 1800);
  assert.deepEqual(planned[0].focuses, ["KA"]);
  await coach.mutation(api.schedule.savePlan, {
    groupId,
    id,
    revision: 1,
    plan: "8 × 50",
  });
  await assert.rejects(revise("reset"), /PROTECTED_PLAN/);
  assert.equal(await revise("fill"), 1);
  assert.equal(await revise("fill"), 0);
  const [first, second] = (await read()).sessions;
  assert.deepEqual(first.focuses, ["A", "S"]);
  assert.equal(second.plan, "8 × 50");
  assert.equal("plan" in (await print()).weeks[monday][1], false);
  assert.equal((await print()).weeks[monday][1].hasPlan, true);
  await coach.mutation(api.schedule.deleteSession, {
    groupId,
    id,
    revision: second.revision,
  });
  await assert.rejects(
    coach.mutation(api.schedule.reviseWeek, {
      ...key,
      revision: (await read()).revision,
      expected: [],
      mode: "reset",
    }),
    /CONFLICT/,
  );
  await revise("reset");
  assert.equal((await read()).protectedWeek, false);
  assert.equal((await print()).weeks[monday], undefined);
  const temp = await coach.mutation(api.schedule.saveSession, {
    groupId,
    date: monday,
    ...timing,
  });
  await coach.mutation(api.schedule.deleteSession, {
    groupId,
    id: temp,
    revision: 1,
  });
  assert.deepEqual((await print()).weeks[monday], []);
  await revise("reset");
  assert.equal((await print()).weeks[monday], undefined);
});

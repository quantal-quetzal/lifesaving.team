import { test } from "node:test";
import assert from "node:assert/strict";
import { seriesAdvice } from "../src/features/training/load/series";
import { profile } from "../src/features/training/load/model";
import { distribute, type WaterSlot } from "../src/features/training/load/week";
const water: WaterSlot = {
  date: "2027-01-04",
  time: "16:00",
  minutes: 60,
  activity: "Wasser",
  id: "a",
  poolMeters: 25,
  location: "",
  objective: "Ausdauer + Sprint",
};
const ref = { distanceMeters: 3000, durationMinutes: 60 };
const config = { trainingStage: "ABT", distanceProfile: "SPRINT" } as const;
const base = profile("BASE", 1, 4, config);
const rec = distribute(base, [water], [], ref).sessions[0];
const fast = { primary: 60, other: 60, speed: 45 };
test("double sets require distinct objectives, lane compatibility and time", () => {
  const original = structuredClone(rec);
  const advice = seriesAdvice(rec);
  assert.equal(advice.status, "UNVERIFIED");
  assert.equal(advice.sets.length, 1);
  const two = seriesAdvice(rec, fast);
  assert.equal(two.status, "FEASIBLE");
  assert.equal(two.sets.length, 2);
  assert.equal(two.sets[1].zone[0], 8);
  assert.ok(two.sets[1].volume![1] <= 150);
  assert.equal(
    seriesAdvice({ ...rec, slot: { ...water, objective: "Ausdauer" } }, fast)
      .sets.length,
    1,
  );
  assert.equal(
    seriesAdvice({ ...rec, slot: { ...water, minutes: 44 } }, fast).sets.length,
    1,
  );
  const long = { ...rec, slot: { ...water, poolMeters: 50 as const } };
  assert.equal(seriesAdvice(long, fast).sets.length, 1);
  assert.deepEqual(two.sets[1].distance, [25, 25]);
  assert.deepEqual(
    seriesAdvice(
      { ...long, params: { ...long.params, distance: [25, 75] } },
      fast,
    ).sets[0].distance,
    [50, 50],
  );
  assert.equal(seriesAdvice(rec, { ...fast, other: 240 }).status, "CONFLICT");
  assert.deepEqual(rec, original);
});
test("transition, uncertainty, invalid distances and unachievable repetitions", () => {
  const transition = distribute(profile("TRANSITION", 0, 1), [water], [], ref)
    .sessions[0];
  assert.equal(seriesAdvice(transition).sets.length, 0);
  const unknown = seriesAdvice({ ...rec, meters: undefined });
  assert.equal(unknown.sets[0].volume, undefined);
  assert.equal(unknown.status, "UNVERIFIED");
  assert.equal(seriesAdvice({ ...rec, meters: 20 }).status, "CONFLICT");
  assert.equal(
    seriesAdvice({
      ...rec,
      params: { ...base, distance: [12.5, 25] },
      slot: { ...water, poolMeters: 50 },
    }).status,
    "CONFLICT",
  );
});
test("all phase lengths and profiles yield finite bounded corridors", () => {
  for (const type of [
    "INTRODUCTION",
    "BASE",
    "PREPARATION",
    "COMPETITION",
    "TRANSITION",
  ] as const)
    for (const trainingStage of ["GLT", "ABT", "AST", "HLT"] as const)
      for (const distanceProfile of [
        "SPRINT",
        "MIDDLE",
        "LONG",
        "ALLROUND",
      ] as const)
        for (const count of [1, 2, 3, 4, 6, 8])
          for (let i = 0; i < count; i++) {
            const p = profile(type, i, count, {
              trainingStage,
              distanceProfile,
            });
            const session = distribute(p, [water], [], ref).sessions[0];
            const advice = seriesAdvice(session, fast);
            assert.ok(
              advice.sets.reduce((sum, c) => sum + c.volume![1], 0) <=
                session.meters!,
            );
            for (const c of advice.sets) {
              for (const [a, b] of [c.distance, c.volume!, c.rest, c.zone])
                assert.ok(a > 0 && a <= b && Number.isFinite(b));
              assert.ok(
                c.zone.every((z) => Number.isInteger(z) && z >= 1 && z <= 8),
              );
            }
          }
});

test("AK 12 sprint is the main set, with easy metres counted once", () => {
  const glt = { trainingStage: "GLT", distanceProfile: "SPRINT" } as const;
  const reference = { distanceMeters: 1200, durationMinutes: 45 };
  const slot = { ...water, minutes: 45, date: "2027-03-10" };
  const race = [{ kind: "A" as const, date: "2027-03-12", title: "A" }];
  const p = profile("COMPETITION", 0, 2, glt);
  const rec = distribute(p, [slot], race, reference).sessions[0];
  const set = seriesAdvice(rec).sets[0];
  assert.deepEqual(set.sprint, { reps: 4, lane: 25, fast: 12.5 });
  assert.equal(set.target, 50);
  assert.equal(seriesAdvice({ ...rec, meters: 25 }).status, "CONFLICT");
  assert.equal(seriesAdvice({ ...rec, meters: 75 }).sets[0].sprint?.reps, 3);
  assert.equal(
    seriesAdvice({ ...rec, slot: { ...slot, poolMeters: 50 } }).sets[0].sprint
      ?.lane,
    50,
  );
  assert.equal(
    seriesAdvice(rec, { primary: 80, other: 300 }).status,
    "CONFLICT",
  );
  for (const date of ["2027-03-11", "2027-03-12", "2027-03-13"]) {
    const easy = distribute(p, [{ ...slot, date }], race, reference)
      .sessions[0];
    assert.equal(easy.params.sprint, undefined);
    assert.deepEqual(easy.params.zone, [1, 3]);
  }
  const prep = distribute(
    profile("PREPARATION", 1, 2, glt),
    [slot, { ...slot, id: "b" }],
    [],
    reference,
  );
  assert.equal(prep.sessions.filter((s) => s.params.sprint).length, 1);
  assert.equal(seriesAdvice(prep.sessions[0]).sets[0].target, 100);
  assert.equal(profile("PREPARATION", 0, 2, glt).sprint, undefined);
  assert.equal(
    distribute(profile("TRANSITION", 0, 1, glt), [slot], [], reference).total,
    700,
  );
});

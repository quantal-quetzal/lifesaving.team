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
test("duration gates and automatic composition without an objective", () => {
  const original = structuredClone(rec);
  for (const [minutes, count] of [
    [44, 1],
    [45, 2],
    [74, 2],
    [75, 3],
  ]) {
    const session = distribute(
      base,
      [{ ...water, minutes, objective: undefined }],
      [],
      ref,
    ).sessions[0];
    const advice = seriesAdvice(session);
    assert.equal(advice.sets.length, count);
    assert.deepEqual(
      advice.sets.map((s) => s.zone[1]),
      [3, 5, 8].slice(0, count),
    );
  }
  assert.deepEqual(rec, original);
  assert.equal(seriesAdvice({ ...rec, allowExtras: false }).sets.length, 1);
  assert.equal(seriesAdvice({ ...rec, meters: 100 }).sets.length, 0);
});
test("anaerobic limits and stage-specific steps", () => {
  for (const [trainingStage, limit] of [
    ["ABT", 200],
    ["AST", 400],
  ] as const) {
    const p = profile("PREPARATION", 1, 4, { ...config, trainingStage });
    const session = distribute(p, [water], [], ref).sessions[0];
    const sets = seriesAdvice(session).sets;
    assert.deepEqual(
      sets.map((s) => s.zone),
      [
        [2, 3],
        [6, 6],
      ],
    );
    assert.ok(sets[1].total! <= limit);
    assert.equal(p.cap, limit);
    const single = seriesAdvice({ ...session, allowExtras: false }).sets;
    assert.equal(single.length, 1);
    assert.equal(single[0].zone[0], 6);
    assert.ok(single[0].total! <= limit);
    const race = distribute(
      p,
      [water],
      [{ kind: "B", date: "2027-01-08", title: "Test" }],
      ref,
    ).sessions[0];
    assert.deepEqual(
      seriesAdvice(race).sets.map((s) => s.zone),
      [[1, 3]],
    );
  }
});
test("transition, uncertainty, invalid distances and unachievable repetitions", () => {
  const transition = distribute(profile("TRANSITION", 0, 1), [water], [], ref)
    .sessions[0];
  assert.equal(seriesAdvice(transition).sets.length, 0);
  const unknown = seriesAdvice({ ...rec, meters: undefined });
  assert.equal(unknown.sets[0].total, undefined);
  assert.equal(seriesAdvice({ ...rec, meters: 20 }).sets.length, 0);
  assert.equal(
    seriesAdvice({
      ...rec,
      params: { ...base, distance: [12.5, 25] },
      slot: { ...water, poolMeters: 50 },
    }).sets.length,
    0,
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
            const advice = seriesAdvice(session);
            assert.ok(
              advice.sets.reduce((sum, c) => sum + c.total!, 0) <=
                session.meters!,
            );
            for (const c of advice.sets) {
              for (const [a, b] of [c.distance, c.rest, c.zone])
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
  assert.equal(set.reps, 4);
  assert.equal(set.length, 25);
  assert.equal(set.total, 100);
  assert.equal(set.fastMeters, 50);
  assert.equal(seriesAdvice({ ...rec, meters: 25 }).sets.length, 0);
  assert.equal(seriesAdvice({ ...rec, meters: 75 }).sets[0].reps, 3);
  assert.equal(
    seriesAdvice({ ...rec, slot: { ...slot, poolMeters: 50 } }).sets[0].length,
    50,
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
  assert.equal(prep.sessions.filter((s) => s.params.sprint).length, 2);
  const sets = seriesAdvice(prep.sessions[0]).sets;
  assert.equal(sets.length, 2);
  assert.equal(sets[1].fastMeters, 100);
  assert.deepEqual(
    sets.map((s) => s.total),
    [300, 200],
  );
  assert.equal(profile("PREPARATION", 0, 2, glt).sprint, undefined);
  assert.equal(
    distribute(profile("TRANSITION", 0, 1, glt), [slot], [], reference).total,
    700,
  );
});

test("drop the aerobic complement before cutting a prescribed sprint block", () => {
  const phase = profile("PREPARATION", 1, 2, {
    ...config,
    trainingStage: "GLT",
  });
  const session = distribute(phase, [{ ...water, minutes: 45 }], [], {
    distanceMeters: 1200,
    durationMinutes: 45,
  }).sessions[0];
  const advice = seriesAdvice({ ...session, meters: 250 });
  assert.equal(advice.sets.length, 1);
  assert.equal(advice.sets[0].fastMeters, 100);
});

test("third set stays optional and every whole length counts against the target", () => {
  const slot = { ...water, minutes: 75 };
  const p = profile("BASE", 3, 6, { ...config, trainingStage: "GLT" });
  const reference = { distanceMeters: 1200, durationMinutes: 45 };
  const session = distribute(p, [slot], [], reference).sessions[0];
  const sets = seriesAdvice(session).sets;
  assert.deepEqual(
    sets.map((s) => s.zone),
    [
      [3, 3],
      [4, 4],
      [8, 8],
    ],
  );
  assert.deepEqual(
    sets.map((s) => s.total),
    [600, 300, 125],
  );
  assert.equal(sets[2].fastMeters, 62.5);
  const adjacent = distribute(
    p,
    [slot, { ...slot, id: "k", activity: "Kraft" }],
    [],
    reference,
  ).sessions[0];
  assert.deepEqual(seriesAdvice(adjacent).sets, sets);
});

test("manual metres alone support multiple sets regardless of rest or reference pace", () => {
  const slot = { ...water, goalMeters: 2000, minutes: 75 };
  const sets = (rest: [number, number], reference?: typeof ref) =>
    seriesAdvice(
      distribute({ ...base, rest }, [slot], [], reference).sessions[0],
    ).sets.map((s) => [s.reps, s.length, s.zone]);
  const expected = sets([10, 20]);
  assert.equal(expected.length, 3);
  assert.deepEqual(
    sets([180, 240], { distanceMeters: 500, durationMinutes: 60 }),
    expected,
  );
});

test("Schwarz GZ uses each session's duration independently of lane count", () => {
  const reference = { distanceMeters: 1900, durationMinutes: 60 };
  for (const lanes of [0, 1, 8]) {
    const slots = [45, 60, 90].map((minutes, i) => ({
      ...water,
      id: String(i),
      minutes,
      lanes,
      date: ["2027-01-13", "2027-01-15", "2027-01-16"][i],
      objective: i === 1 ? "Schnelligkeit, Puppe" : undefined,
    }));
    for (let i = 0; i < 4; i++) {
      const week = distribute(
        profile("BASE", i, 4, config),
        slots,
        [],
        reference,
      );
      assert.deepEqual(
        week.sessions.map((s) =>
          seriesAdvice(s).sets.map((set) => set.zone[1]),
        ),
        [
          [3, 5],
          [3, 8],
          [3, 5, 8],
        ],
      );
    }
  }
});

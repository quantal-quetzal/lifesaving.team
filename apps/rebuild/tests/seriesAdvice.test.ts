import { test } from "node:test";
import assert from "node:assert/strict";
import {
  seriesAdvice,
  proposal,
  zones,
  describeSet,
  restFor,
} from "../src/features/training/load/series";
import { profile, meters } from "../src/features/training/load/model";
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
      advice.sets.map((s) => s.zone),
      [3, 8, 2].slice(0, count),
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
      [2, 6],
    );
    assert.ok(sets[1].total! <= limit);
    assert.equal(p.cap, limit);
    const single = seriesAdvice({ ...session, allowExtras: false }).sets;
    assert.equal(single.length, 1);
    assert.equal(single[0].zone, 6);
    assert.ok(single[0].total! <= limit);
    const race = distribute(
      p,
      [water],
      [{ kind: "B", date: "2027-01-08", title: "Test" }],
      ref,
    ).sessions[0];
    assert.deepEqual(
      seriesAdvice(race).sets.map((s) => s.zone),
      [1],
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
      params: { ...base, distance: [50, 75] },
      slot: { ...water, poolMeters: 100 },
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
              const bounds = zones[trainingStage][c.zone];
              assert.ok(bounds);
              assert.ok(
                c.reps! >= bounds.repetitions[0] &&
                  c.reps! <= bounds.repetitions[1],
              );
              assert.ok(c.total! <= (bounds.cap ?? Infinity));
              const work = c.sprint?.fast ?? c.length!;
              assert.ok(
                work >= bounds.distance[0] && work <= bounds.distance[1],
              );
              assert.deepEqual(
                c.rest,
                c.reps === 1 ? [0, 0] : restFor(c.zone, work),
              );
              assert.ok(describeSet(c).endsWith("BZ " + c.zone));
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
    assert.deepEqual(easy.params.zone, [1, 1]);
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
    [375, 200],
  );
  assert.equal(profile("PREPARATION", 0, 2, glt).sprint, undefined);
  assert.equal(
    distribute(profile("TRANSITION", 0, 1, glt), [slot], [], reference).total,
    800,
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
    [3, 4, 8],
  );
  assert.deepEqual(
    sets.map((s) => s.total),
    [900, 400, 150],
  );
  assert.equal(sets[2].fastMeters, 75);
  const adjacent = distribute(
    p,
    [slot, { ...slot, id: "k", activity: "Kraft" }],
    [],
    reference,
  ).sessions[0];
  assert.deepEqual(seriesAdvice(adjacent).sets, sets);
});

test("manual metres alone support multiple sets regardless of reference pace", () => {
  const slot = { ...water, goalMeters: 2000, minutes: 75 };
  const sets = (reference?: typeof ref) =>
    seriesAdvice(distribute(base, [slot], [], reference).sessions[0]).sets.map(
      (s) => [s.reps, s.length, s.zone],
    );
  const expected = sets();
  assert.equal(expected.length, 3);
  assert.deepEqual(
    sets({ distanceMeters: 500, durationMinutes: 60 }),
    expected,
  );
});

test("Schwarz GZ places available speed work on Friday independently of lane count", () => {
  const reference = { distanceMeters: 1900, durationMinutes: 60 };
  for (const lanes of [0, 1, 8]) {
    const slots = [45, 60, 90].map((minutes, i) => ({
      ...water,
      id: String(i),
      minutes,
      lanes,
      date: ["2027-01-13", "2027-01-15", "2027-01-16"][i],
      focuses: i === 1 ? ["S" as const] : [],
    }));
    for (let i = 0; i < 4; i++) {
      const week = distribute(
        profile("BASE", i, 4, config),
        slots,
        [],
        reference,
      );
      assert.deepEqual(
        week.sessions.map((s) => seriesAdvice(s).sets.map((set) => set.zone)),
        [
          [i === 3 ? 2 : 3, [4, 8, 5, 3][i]],
          [i === 3 ? 2 : 3, [8, 8, 5, 8][i]],
          [i === 3 ? 2 : 3, [4, 8, 7, 3][i], 2],
        ],
      );
    }
  }
});

test("375 m intensive work uses at least 50 m repeats and exports to PDF", async () => {
  const { weekPdf } = await import("../src/features/training/load/weekPdf");
  for (const trainingStage of ["GLT", "ABT"] as const) {
    const phase = profile("BASE", 2, 4, { ...config, trainingStage });
    const week = distribute(
      phase,
      [{ ...water, objective: undefined, goalMeters: 2500 }],
      [],
    );
    const set = seriesAdvice(week.sessions[0]).sets[1];
    assert.equal(set.zone, trainingStage === "GLT" ? 4 : 5);
    assert.ok(set.length! >= 50);
    assert.deepEqual(set.rest, trainingStage === "GLT" ? [15, 20] : [20, 30]);
    await weekPdf("Schwarz", water.date, week, false);
  }
});

test("BZ 5 prefers 100 m from AST within ten percent of target", () => {
  for (const trainingStage of ["AST", "HLT"] as const) {
    const p = profile("BASE", 2, 4, { ...config, trainingStage });
    for (const [goalMeters, length] of [
      [2500, 100],
      [1650, 75],
    ]) {
      const r = distribute(
        p,
        [{ ...water, objective: undefined, goalMeters }],
        [],
      ).sessions[0];
      const set = seriesAdvice(r).sets[1];
      assert.equal(set.zone, 5);
      assert.equal(set.length, length);
    }
  }
});

test("rest intervals follow actual working distance", () => {
  for (const [zone, length, rest] of [
    [1, 100, [5, 5]],
    [2, 50, [10, 10]],
    [2, 100, [10, 15]],
    [2, 200, [15, 20]],
    [3, 50, [10, 15]],
    [3, 100, [15, 20]],
    [3, 200, [20, 30]],
    [4, 50, [15, 20]],
    [4, 100, [20, 30]],
    [4, 150, [25, 35]],
    [4, 200, [30, 45]],
    [5, 50, [20, 30]],
    [5, 75, [25, 35]],
    [5, 100, [30, 40]],
    [6, 100, null],
    [7, 25, [50, 70]],
    [7, 50, [90, 150]],
    [7, 75, [120, 180]],
    [8, 12.5, [90, 180]],
    [8, 15, [90, 180]],
    [8, 25, [120, 240]],
  ] as const)
    assert.deepEqual(restFor(zone, length), rest);
});

test("recovery progresses with work distance and aerobic zone in each stage", () => {
  for (const [stage, frames] of Object.entries(zones)) {
    const distances = [
      10, 12.5, 15, 25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800,
    ];
    const previousByDistance = new Map<number, number[]>();
    for (const [id, bounds] of Object.entries(frames)) {
      const zone = Number(id);
      let previous = [0, 0];
      for (const length of distances) {
        if (
          !bounds ||
          length < bounds.distance[0] ||
          length > bounds.distance[1]
        )
          continue;
        const pause = restFor(zone, length);
        const key = [stage, zone, length].join("/");
        if (zone === 6) {
          assert.equal(pause, null, key);
          continue;
        }
        assert.ok(pause && pause[0] <= pause[1], key);
        assert.ok(
          pause.every((v, i) => v >= previous[i]),
          key,
        );
        previous = pause;
        if (zone <= 5) {
          const lower = previousByDistance.get(length) ?? [0, 0];
          assert.ok(
            pause.every((v, i) => v >= lower[i]),
            key,
          );
          previousByDistance.set(length, pause);
        }
      }
    }
  }
});

test("lifesaving SA uses stage-specific work and recovery", () => {
  for (const [trainingStage, goalMeters, poolMeters, expected, work] of [
    ["GLT", 600, 25, "5 × 25 m", 125],
    ["GLT", 1500, 25, "6 × 25 m", 150],
    ["ABT", 2200, 25, "10 × 25 m", 250],
    ["ABT", 2200, 50, "5 × 50 m", 250],
    ["AST", 1500, 25, "12 × 25 m · P. 50–70 s", 300],
    ["AST", 1725, 25, "14 × 25 m", 350],
    ["AST", 1850, 25, "5 × 75 m", 375],
    ["HLT", 4500, 25, "20 × 25 m", 500],
  ] as const) {
    const p = profile("BASE", 2, 4, { ...config, trainingStage });
    const rec = distribute(
      p,
      [{ ...water, minutes: 90, focuses: [], goalMeters, poolMeters }],
      [],
    ).sessions[0];
    const set = seriesAdvice(rec).sets.find((s) => s.zone === 7)!;
    assert.ok(describeSet(set).startsWith(expected), describeSet(set));
    assert.ok(!describeSet(set).includes("SP."));
    assert.equal(set.total, work);
    assert.equal(set.fastMeters, work);
    assert.equal(set.total, set.reps! * set.length!);
    assert.ok(
      proposal(rec).balance.endsWith(
        meters(
          goalMeters - seriesAdvice(rec).sets.reduce((n, s) => n + s.total!, 0),
        ) + " frei",
      ),
    );
  }
});
test("SA stays local and respects GLT, phase, pool, race and distance profile", () => {
  const glt = { ...config, trainingStage: "GLT" } as const;
  const slot: WaterSlot = { ...water, minutes: 90, focuses: ["SA"] };
  const phase = profile("BASE", 2, 4, glt);
  const hasSA = (p: typeof phase, poolMeters = 25) =>
    seriesAdvice(
      distribute(p, [{ ...slot, poolMeters }], [], ref).sessions[0],
    ).sets.some((set) => set.zone === 7);
  assert.ok(hasSA(phase));
  assert.ok(!hasSA(phase, 50));
  assert.ok(!hasSA(profile("BASE", 3, 4, glt)));
  assert.ok(!hasSA(profile("INTRODUCTION", 1, 2, glt)));
  assert.ok(!hasSA(profile("BASE", 2, 4, { ...glt, distanceProfile: "LONG" })));
  assert.ok(
    !distribute(
      phase,
      [slot],
      [{ kind: "B", date: slot.date, title: "" }],
      ref,
    ).sessions.some((s) => seriesAdvice(s).sets.some((set) => set.zone === 7)),
  );
  assert.deepEqual(
    distribute(phase, [water, slot], [], ref).sessions.map(
      (s) => seriesAdvice(s).sets.at(1)?.zone,
    ),
    [4, 7],
  );
});

test("structured priorities keep the phase stimulus and respect protected weeks", () => {
  const phase = profile("BASE", 3, 6, { ...config, trainingStage: "AST" });
  const sets = (
    focuses: WaterSlot["focuses"],
    minutes = 60,
    race = false,
    p = phase,
  ) => {
    const r = distribute(
      p,
      [{ ...water, minutes, focuses, objective: "Technik", goalMeters: 2500 }],
      race ? [{ kind: "A", date: water.date, title: "" }] : [],
      ref,
    ).sessions[0];
    assert.equal(r.meters, 2500);
    return seriesAdvice(r).sets;
  };
  assert.deepEqual(
    sets([]).map((s) => s.zone),
    [3, 5],
  );
  assert.deepEqual(
    sets(["S"]).map((s) => s.zone),
    [3, 5],
  );
  assert.deepEqual(
    sets(["SA"]).map((s) => s.zone),
    [3, 5],
  );
  assert.deepEqual(sets(["S", "SA"], 90), sets(["SA", "S"], 90));
  assert.deepEqual(sets(["SA"], 44), sets([], 44));
  assert.deepEqual(sets(["SA"], 60, true), sets([], 60, true));
  assert.ok(sets(["A"])[0].length! > sets(["KA"])[0].length!);
  assert.deepEqual(sets(["A", "KA"]), sets([]));
  for (const type of [
    "INTRODUCTION",
    "TRANSITION",
    "COMPETITION",
    "BASE",
  ] as const) {
    const last = profile(type, 3, 4, config);
    assert.deepEqual(sets(["SA"], 60, false, last), sets([], 60, false, last));
  }
});
test("BZ 8 – schnelle Meter und ganze Bahnen ohne Blockvorgabe", () => {
  for (const [trainingStage, minutes, reps, fast] of [
    ["GLT", 60, 8, 12.5],
    ["ABT", 60, 8, 15],
    ["ABT", 90, 10, 15],
    ["AST", 60, 8, 25],
    ["AST", 75, 12, 15],
    ["HLT", 105, 16, 15],
  ] as const)
    for (const poolMeters of [25, 50] as const) {
      const p = profile("BASE", 1, 4, { ...config, trainingStage });
      const r = distribute(
        p,
        [{ ...water, minutes, poolMeters, focuses: ["S"], goalMeters: 5000 }],
        [],
        ref,
      ).sessions[0];
      const s = seriesAdvice(r).sets.find((x) => x.sprint)!;
      assert.equal(s.fastMeters, reps * fast);
      assert.equal(s.total, reps * poolMeters);
      assert.equal(s.sprint?.fast, fast);
      const detail = proposal(r).rows[0].detail;
      assert.doesNotMatch(detail, /Wasserstart|vom Block/);
      assert.ok(!detail.includes("SP."));
      assert.ok(detail.startsWith(reps + " × "));
      if (fast === 15)
        assert.ok(
          detail.includes("je " + (poolMeters - fast) + " m locker"),
          detail,
        );
    }
});
test("AST – weniger Starts zum WZ-Ende", () => {
  for (const [index, expected] of [
    [2, "6 × 25 m"],
    [3, "4 × 15 m"],
  ] as const) {
    const p = profile("COMPETITION", index, 4, {
      ...config,
      trainingStage: "AST",
    });
    const r = distribute(p, [water], [], ref).sessions[0];
    assert.ok(proposal(r).rows[0].detail.startsWith(expected + " · "));
  }
});
test("race protection uses a single easy series with short rests", () => {
  const p = profile("COMPETITION", 0, 4, { ...config, trainingStage: "AST" });
  const r = distribute(
    p,
    [{ ...water, minutes: 90, goalMeters: 3150 }],
    [{ kind: "A", date: water.date, title: "WK" }],
  ).sessions[0];
  assert.equal(r.decision, "race");
  assert.deepEqual(
    proposal(r).rows.map((s) => s.detail),
    ["12 × 100 m · P. 5 s · BZ 1"],
  );
});

test("duration increases only the series budget, not the session target", () => {
  const p = profile("BASE", 1, 4, config);
  for (const [minutes, share] of [
    [30, 0.5],
    [45, 0.5],
    [60, 0.575],
    [90, 0.65],
    [120, 0.6875],
  ]) {
    const r = distribute(p, [{ ...water, minutes, goalMeters: 3150 }], [])
      .sessions[0];
    assert.ok(Math.abs(r.params.share - share) < 1e-8);
    assert.equal(r.meters, 3150);
    if (minutes === 90)
      assert.equal(proposal(r).balance, "2.050 m Hauptserien · 1.100 m frei");
  }
  assert.equal(
    distribute(profile("TRANSITION", 0, 1, config), [water], [], ref)
      .sessions[0].params.share,
    0,
  );
});

test("S and SA relocate an existing extra only where both units can accommodate it", () => {
  for (const [focus, index, zone] of [
    ["SA", 2, 7],
    ["S", 0, 8],
  ] as const) {
    const p = profile("BASE", index, 4, config);
    const target = {
      ...water,
      id: "fri",
      date: "2027-01-08",
      focuses: [focus],
    };
    const donor = { ...water, id: "sat", date: "2027-01-09", minutes: 90 };
    const make = (a: WaterSlot, b: WaterSlot, reverse = false) =>
      distribute(p, reverse ? [b, a] : [a, b], [], {
        distanceMeters: 1900,
        durationMinutes: 60,
      }).sessions;
    const baseline = make({ ...target, focuses: [] }, donor);
    const moved = make(target, donor);
    assert.deepEqual(moved, make(target, donor, true).reverse());
    const sets = (r: (typeof moved)[number]) => seriesAdvice(r).sets;
    assert.deepEqual(
      moved.map((r) => r.meters),
      baseline.map((r) => r.meters),
    );
    assert.equal(sets(moved[0])[1].zone, zone);
    assert.equal(
      sets(moved[0])[1].fastMeters,
      sets(baseline[1]).find((s) => s.zone === zone)?.fastMeters,
    );
    assert.ok(sets(moved[1]).every((s) => s.zone < 6));
    for (const saved of [
      make(target, { ...donor, hasPlan: true }),
      make({ ...target, hasPlan: true }, donor),
      make({ ...target, hasPlan: true }, { ...donor, hasPlan: true }),
    ])
      assert.deepEqual(saved.map(sets), moved.map(sets));
    for (const entries of [
      baseline,
      make({ ...target, minutes: 44 }, donor),

      make(target, { ...donor, focuses: [focus] }),
      make({ ...target, goalMeters: 200 }, donor),
      make({ ...target, focuses: [focus === "S" ? "SA" : "S"] }, donor),
    ])
      assert.ok(entries.every((r) => !r.shift));
  }
});

test("two 90-minute sessions exchange S and SA before sizing the sets", () => {
  const p = profile("BASE", 2, 4, { ...config, trainingStage: "AST" });
  const a: WaterSlot = {
    ...water,
    minutes: 90,
    goalMeters: 950,
    focuses: ["SA"],
  };
  const b: WaterSlot = {
    ...water,
    id: "b",
    date: "2027-01-08",
    minutes: 90,
    goalMeters: 3000,
    focuses: ["S"],
  };
  const run = (slots: WaterSlot[]) => distribute(p, slots, []).sessions;
  const zones = (slots: WaterSlot[]) =>
    run(slots).map((r) => seriesAdvice(r).sets.map((s) => s.zone));
  assert.deepEqual(
    zones([
      { ...a, focuses: [] },
      { ...b, focuses: [] },
    ]),
    [
      [3, 4, 8],
      [3, 7, 2],
    ],
  );
  assert.deepEqual(zones([a, b]), [
    [3, 7, 2],
    [3, 4, 8],
  ]);
  assert.deepEqual(run([a, b]), run([b, a]).reverse());
  assert.deepEqual(
    zones([
      { ...a, hasPlan: true },
      { ...b, hasPlan: true },
    ]),
    zones([a, b]),
  );
  assert.ok(run([{ ...a, goalMeters: 3000 }, b]).every((r) => !r.shift));
  assert.ok(
    distribute(
      p,
      [a, b],
      [{ date: a.date, kind: "B", title: "WK" }],
    ).sessions.every((r) => !r.shift),
  );
});

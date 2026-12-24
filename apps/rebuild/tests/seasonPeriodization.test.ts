import assert from "node:assert/strict";
import test from "node:test";
import {
  allocateMesocycleWeeks,
  generateSeason,
  getMacrocycles,
  getMesocycles,
  getMicrocycles,
  splitBasePhase,
} from "../src/features/training/seasonPeriodization.ts";

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

test("allocates every macro length from 4 through 52 weeks", () => {
  for (let weeks = 4; weeks <= 52; weeks += 1) {
    const allocation = allocateMesocycleWeeks(weeks);
    assert.ok(allocation, `allocation exists for ${weeks} weeks`);
    assert.equal(
      allocation.introduction +
        allocation.base +
        allocation.preparation +
        allocation.competition,
      weeks,
    );
    assert.ok(allocation.base >= 2);
    assert.ok(allocation.preparation >= 1);
    assert.ok(allocation.competition >= 1);
  }
});

test("splits long base phases into balanced blocks no longer than six weeks", () => {
  for (let weeks = 1; weeks <= 30; weeks += 1) {
    const split = splitBasePhase(weeks);
    assert.equal(sum(split), weeks);
    assert.ok(Math.max(...split) - Math.min(...split) <= 1);
    if (weeks >= 8) assert.ok(Math.max(...split) <= 6);
  }
});

test("generates continuous seasonal macros, mesocycles and complete plan weeks", () => {
  const result = generateSeason({
    start: "2027-01-04",
    highlights: ["2027-04-10", "2027-07-17"],
  });
  assert.ok(result.data);
  const season = result.data;
  assert.equal(season.start, "2027-01-04");
  assert.equal(season.end, "2027-08-01");
  assert.deepEqual(
    season.macrocycles.map(({ start, end, transitionWeeks }) => ({
      start,
      end,
      transitionWeeks,
    })),
    [
      { start: "2027-01-04", end: "2027-04-18", transitionWeeks: 1 },
      { start: "2027-04-19", end: "2027-08-01", transitionWeeks: 2 },
    ],
  );
  for (const macro of season.macrocycles) {
    assert.equal(macro.mesocycles[0]?.start, macro.start);
    assert.equal(macro.mesocycles.at(-1)?.end, macro.end);
    assert.ok(macro.mesocycles.some(({ type }) => type === "BASE"));
    assert.equal(
      macro.mesocycles.filter(({ type }) => type === "COMPETITION").length,
      1,
    );
    assert.equal(
      macro.mesocycles.filter(({ type }) => type === "TRANSITION").length,
      macro.transitionWeeks ? 1 : 0,
    );
    const competition = macro.mesocycles.find(
      ({ type }) => type === "COMPETITION",
    );
    assert.ok(competition);
    assert.ok(
      competition.start <= macro.highlight &&
        competition.end >= macro.highlight,
    );
    for (const meso of macro.mesocycles) {
      const microcycles = getMicrocycles(meso);
      assert.equal(microcycles.length, meso.microcycles.length);
      assert.equal(microcycles[0]?.start, meso.start);
      assert.equal(microcycles.at(-1)?.end, meso.end);
      for (const micro of microcycles) {
        assert.equal(new Date(`${micro.start}T00:00:00Z`).getUTCDay(), 1);
        assert.equal(new Date(`${micro.end}T00:00:00Z`).getUTCDay(), 0);
      }
    }
  }
});

test("normalizes season start and accepts highlights across a year boundary", () => {
  const result = generateSeason({
    start: "2026-12-30",
    highlights: ["2027-02-13"],
  });
  assert.ok(result.data);
  assert.equal(result.data.start, "2026-12-28");
  assert.equal(result.data.macrocycles[0]?.highlight, "2027-02-13");
  assert.ok(
    result.feedback.some(({ code }) => code === "SEASON_START_NORMALIZED"),
  );
});

test("rejects missing, invalid and same-week highlights", () => {
  assert.equal(getMacrocycles("2027-01-04", []).data, null);
  assert.equal(getMacrocycles("2027-01-04", ["2027-02-29"]).data, null);
  const duplicateWeek = getMacrocycles("2027-01-04", [
    "2027-04-06",
    "2027-04-10",
  ]);
  assert.equal(duplicateWeek.data, null);
  assert.ok(
    duplicateWeek.feedback.some(
      ({ code }) => code === "MULTIPLE_HIGHLIGHTS_SAME_WEEK",
    ),
  );
});

test("reduces a preceding transition when highlights are close", () => {
  const result = getMacrocycles("2027-01-04", ["2027-04-10", "2027-05-08"]);
  assert.ok(result.data);
  assert.equal(result.data[0]?.transitionWeeks, 0);
  assert.equal(result.data[1]?.start, "2027-04-12");
  assert.ok(result.feedback.some(({ code }) => code === "TRANSITION_SKIPPED"));
});

test("every four-week cycle omits its own transition and feedback uses final boundaries", () => {
  const result = generateSeason({
    start: "2027-01-04",
    highlights: ["2027-05-23", "2027-02-28", "2027-04-25", "2027-03-28"],
  });
  assert.ok(result.data);
  assert.deepEqual(
    result.data.macrocycles.map((m) => m.transitionWeeks),
    [0, 0, 0, 0],
  );
  assert.deepEqual(
    result.feedback
      .filter((f) => f.code === "SHORT_MACROCYCLE")
      .map((f) => [f.severity, f.parameters?.durationWeeks]),
    [8, 4, 4, 4].map((n) => ["warning", n]),
  );
  assert.equal(
    getMacrocycles("2027-01-04", ["2027-02-28", "2027-03-21"]).data,
    null,
  );
});

test("complete calendar coverage, determinism and feedback thresholds across leap day", () => {
  for (let n = 4; n <= 52; n++) {
    const start = "2027-12-27";
    const day = (offset: number) =>
      new Date(Date.parse(start) + offset * 86400000)
        .toISOString()
        .slice(0, 10);
    const config = { start, highlights: [day(n * 7 - 4)] };
    const result = generateSeason(config);
    assert.deepEqual(generateSeason(config), result);
    assert.ok(result.data);
    assert.deepEqual(
      generateSeason({
        ...config,
        trainingStage: "ABT",
        distanceProfile: "SPRINT",
      }).data?.macrocycles,
      result.data.macrocycles,
    );
    const weeks = n + (n === 4 ? 0 : 2);
    const macro = result.data.macrocycles[0]!;
    assert.deepEqual(
      macro.mesocycles.flatMap((m) => m.microcycles),
      Array.from({ length: weeks }, (_, i) => ({
        start: day(i * 7),
        end: day(i * 7 + 6),
      })),
    );
    assert.equal(
      macro.mesocycles.find((m) => m.type === "COMPETITION")?.end,
      day(n * 7 - 1),
    );
    const rating = result.feedback.find((f) => f.parameters?.durationWeeks);
    assert.equal(
      rating?.code,
      weeks < 13
        ? "SHORT_MACROCYCLE"
        : weeks < 21
          ? "OPTIMAL"
          : weeks < 25
            ? "LONG_MACROCYCLE"
            : "ADDITIONAL_HIGHLIGHT_RECOMMENDED",
    );
    assert.equal(
      rating?.severity,
      weeks < 9 || weeks >= 25
        ? "warning"
        : weeks >= 13 && weeks < 21
          ? "success"
          : "info",
    );
    if (weeks >= 25) {
      assert.ok(rating?.suggestedRange);
      for (const date of Object.values(rating.suggestedRange))
        assert.ok(
          generateSeason({ start, highlights: [...config.highlights, date] })
            .data,
        );
    }
  }
});

test("rejects partial weeks and inconsistent macro boundaries", () => {
  assert.deepEqual(
    getMicrocycles({ start: "2027-01-05", end: "2027-01-10" }),
    [],
  );
  assert.deepEqual(
    getMicrocycles({ start: "2027-01-04", end: "2027-01-12" }),
    [],
  );
  for (const transitionWeeks of [-1, 0.5, 2])
    assert.equal(
      getMesocycles({
        start: "2027-01-04",
        end: "2027-02-14",
        highlight: "2027-02-07",
        transitionWeeks,
      }).data,
      null,
    );
});

import assert from "node:assert/strict";
import test from "node:test";
import {
  allocateMesocycleWeeks,
  generateSeason,
  getMacrocycles,
  getMicrocycles,
  splitBasePhase,
} from "../src/features/training/seasonPeriodization.ts";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

test("allocates every macro length from 4 through 52 weeks", () => {
  for (let weeks = 4; weeks <= 52; weeks += 1) {
    const allocation = allocateMesocycleWeeks(weeks);
    assert.ok(allocation, `allocation exists for ${weeks} weeks`);
    assert.equal(
      allocation.introduction + allocation.base + allocation.preparation + allocation.competition,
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
    season.macrocycles.map(({ start, end, transitionWeeks }) => ({ start, end, transitionWeeks })),
    [
      { start: "2027-01-04", end: "2027-04-18", transitionWeeks: 1 },
      { start: "2027-04-19", end: "2027-08-01", transitionWeeks: 2 },
    ],
  );
  for (const macro of season.macrocycles) {
    assert.equal(macro.mesocycles[0]?.start, macro.start);
    assert.equal(macro.mesocycles.at(-1)?.end, macro.end);
    assert.ok(macro.mesocycles.some(({ type }) => type === "BASE"));
    assert.equal(macro.mesocycles.filter(({ type }) => type === "COMPETITION").length, 1);
    assert.equal(macro.mesocycles.filter(({ type }) => type === "TRANSITION").length, macro.transitionWeeks ? 1 : 0);
    const competition = macro.mesocycles.find(({ type }) => type === "COMPETITION");
    assert.ok(competition);
    assert.ok(competition.start <= macro.highlight && competition.end >= macro.highlight);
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
  const result = generateSeason({ start: "2026-12-30", highlights: ["2027-02-13"] });
  assert.ok(result.data);
  assert.equal(result.data.start, "2026-12-28");
  assert.equal(result.data.macrocycles[0]?.highlight, "2027-02-13");
  assert.ok(result.feedback.some(({ code }) => code === "SEASON_START_NORMALIZED"));
});

test("rejects missing, invalid and same-week highlights", () => {
  assert.equal(getMacrocycles("2027-01-04", []).data, null);
  assert.equal(getMacrocycles("2027-01-04", ["2027-02-29"]).data, null);
  const duplicateWeek = getMacrocycles("2027-01-04", ["2027-04-06", "2027-04-10"]);
  assert.equal(duplicateWeek.data, null);
  assert.ok(duplicateWeek.feedback.some(({ code }) => code === "MULTIPLE_HIGHLIGHTS_SAME_WEEK"));
});

test("reduces a preceding transition when highlights are close", () => {
  const result = getMacrocycles("2027-01-04", ["2027-04-10", "2027-05-08"]);
  assert.ok(result.data);
  assert.equal(result.data[0]?.transitionWeeks, 0);
  assert.equal(result.data[1]?.start, "2027-04-12");
  assert.ok(result.feedback.some(({ code }) => code === "TRANSITION_SKIPPED"));
});


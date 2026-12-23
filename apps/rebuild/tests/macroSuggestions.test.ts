import assert from "node:assert/strict";
import test from "node:test";
import {
  proposeMacroRanges,
  validateMacroRanges,
} from "../src/features/training/macroSuggestions";
import type { SeasonHighlight } from "../src/features/training/planningModel";

const highlight = (
  title: string,
  startDate: string,
  endDate = startDate,
): SeasonHighlight => ({ title, startDate, endDate });

test("without highlights the wizard does not invent a season-long macrocycle", () => {
  assert.deepEqual(proposeMacroRanges("2027-01-01", "2027-12-31", []), []);
});

test("a spring highlight starts its macrocycle in the prior November", () => {
  const [macro] = proposeMacroRanges("2027-01-01", "2027-12-31", [
    highlight("Frühjahrsziel", "2027-03-01"),
  ]);
  assert.equal(macro?.startDate, "2026-11-16");
  assert.equal(macro?.endDate, "2027-03-21");
});

test("widely spaced highlights create focused nonoverlapping macrocycles", () => {
  const highlights = [
    highlight("Frühjahr", "2027-03-20", "2027-03-21"),
    highlight("Herbst", "2027-09-10"),
  ];
  const macros = proposeMacroRanges("2027-01-01", "2027-12-31", highlights);
  assert.equal(macros.length, 2);
  assert.equal(validateMacroRanges(macros, highlights), null);
  assert.equal(macros[0]?.startDate, "2026-11-30");
  assert.equal(macros[0]?.endDate, "2027-04-04");
  assert.equal(macros[1]?.startDate, "2027-05-24");
  assert.equal(macros[1]?.endDate, "2027-09-26");
});

test("nearby highlights share one focused macrocycle instead of spanning the season", () => {
  const macros = proposeMacroRanges("2027-01-01", "2027-12-31", [
    highlight("Frühjahr", "2027-03-01"),
    highlight("Frühsommer", "2027-06-01"),
  ]);
  assert.equal(macros.length, 1);
  assert.equal(macros[0]?.startDate, "2026-11-16");
  assert.equal(macros[0]?.endDate, "2027-06-20");
});

test("overlapping highlight ranges cannot produce an ambiguous proposal", () => {
  assert.throws(
    () =>
      proposeMacroRanges("2027-01-01", "2027-12-31", [
        highlight("A", "2027-03-01", "2027-03-08"),
        highlight("B", "2027-03-08", "2027-03-10"),
      ]),
    /OVERLAPPING_HIGHLIGHTS/,
  );
});

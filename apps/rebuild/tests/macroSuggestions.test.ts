import assert from "node:assert/strict";
import test from "node:test";
import {
  proposeMacroRanges,
  validateMacroRanges,
} from "../src/features/training/macroSuggestions";
import type { SeasonHighlight } from "../src/features/training/planningModel";

const highlight = (title: string, date: string): SeasonHighlight => ({
  title,
  date,
});

test("without highlights the wizard does not invent a season-long macrocycle", () => {
  assert.deepEqual(proposeMacroRanges("2027-01-01", "2027-12-31", []), []);
});

test("a spring highlight starts the planning frame in the prior November", () => {
  const macros = proposeMacroRanges("2027-01-01", "2027-12-31", [
    highlight("Frühjahrsziel", "2027-03-01"),
  ]);
  assert.deepEqual(macros.map(({ startDate, endDate }) => [startDate, endDate]), [
    ["2026-11-16", "2027-03-07"],
    ["2027-03-08", "2027-03-21"],
  ]);
});

test("widely spaced highlights partition the focused frame at week boundaries", () => {
  const highlights = [
    highlight("Frühjahr", "2027-03-20"),
    highlight("Herbst", "2027-09-10"),
  ];
  const macros = proposeMacroRanges("2027-01-01", "2027-12-31", highlights);
  assert.equal(macros.length, 3);
  assert.equal(validateMacroRanges(macros, highlights), null);
  assert.deepEqual(macros.map(({ startDate, endDate }) => [startDate, endDate]), [
    ["2026-11-30", "2027-03-21"],
    ["2027-03-22", "2027-09-12"],
    ["2027-09-13", "2027-09-26"],
  ]);
});

test("nearby highlights each anchor a cycle while sharing contiguous week boundaries", () => {
  const macros = proposeMacroRanges("2027-01-01", "2027-12-31", [
    highlight("Frühjahr", "2027-03-01"),
    highlight("Frühsommer", "2027-06-01"),
  ]);
  assert.deepEqual(macros.map(({ startDate, endDate }) => [startDate, endDate]), [
    ["2026-11-16", "2027-03-07"],
    ["2027-03-08", "2027-06-06"],
    ["2027-06-07", "2027-06-20"],
  ]);
});

test("duplicate highlight dates cannot produce an ambiguous proposal", () => {
  assert.throws(
    () =>
      proposeMacroRanges("2027-01-01", "2027-12-31", [
        highlight("A", "2027-03-01"),
        highlight("B", "2027-03-01"),
      ]),
    /DUPLICATE_HIGHLIGHT_DATE/,
  );
});

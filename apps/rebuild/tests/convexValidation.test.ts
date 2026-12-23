import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidBirthDate,
  normalizeRequiredName,
} from "../convex/lib/validation";

test("normalizes athlete names and rejects blank or oversized values", () => {
  assert.equal(normalizeRequiredName("  Anna   Maria  "), "Anna Maria");
  assert.equal(normalizeRequiredName("   "), null);
  assert.equal(normalizeRequiredName("a".repeat(256)), null);
});

test("validates optional birth dates as real past or current calendar dates", () => {
  const today = new Date("2026-12-23T12:00:00.000Z");
  assert.equal(isValidBirthDate(null, today), true);
  assert.equal(isValidBirthDate("2012-02-29", today), true);
  assert.equal(isValidBirthDate("2011-02-29", today), false);
  assert.equal(isValidBirthDate("2027-01-01", today), false);
  assert.equal(isValidBirthDate("12.01.2012", today), false);
});

test("validates birthdays against the German local calendar date, not UTC", () => {
  const afterBerlinMidnight = new Date("2026-03-29T22:30:00.000Z");
  assert.equal(isValidBirthDate("2026-03-30", afterBerlinMidnight), true);
  assert.equal(isValidBirthDate("2026-03-31", afterBerlinMidnight), false);
});

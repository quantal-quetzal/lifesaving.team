import assert from "node:assert/strict";
import test from "node:test";
import {
  isoWeekLabel,
  weekMonday,
  duration,
  plainDay,
  plainDate,
} from "../src/features/training/planningDates";
import {
  containsRange,
  isIsoWeekRange,
  isValidPlainDate,
  rangesOverlap,
} from "../convex/lib/trainingPlanning";

test("planning dates are validated and round-trip as plain calendar dates", () => {
  assert.equal(Number.isFinite(plainDay("2028-02-29")), true);
  assert.equal(Number.isNaN(plainDay("2027-02-29")), true);
  assert.equal(Number.isNaN(plainDay("2027-13-01")), true);
  assert.equal(plainDate(plainDay("2027-01-01")), "2027-01-01");
});

test("ISO plan weeks keep the correct week-year across New Year", () => {
  assert.equal(isoWeekLabel("2027-01-01"), "KW 53 · 2026");
  assert.equal(isoWeekLabel("2027-01-04"), "KW 01 · 2027");
  assert.equal(isoWeekLabel("2027-12-27"), "KW 52 · 2027");
});

test("server planning rules accept year-crossing weeks and reject broken ranges", () => {
  assert.equal(isValidPlainDate("2028-02-29"), true);
  assert.equal(isValidPlainDate("2027-02-29"), false);
  assert.equal(isIsoWeekRange("2026-12-28", "2027-01-03"), true);
  assert.equal(isIsoWeekRange("2026-12-29", "2027-01-04"), false);
  assert.equal(
    containsRange("2026-11-01", "2027-06-30", "2026-12-01", "2027-01-15"),
    true,
  );
  assert.equal(
    rangesOverlap("2027-01-01", "2027-01-15", "2027-01-15", "2027-02-01"),
    true,
  );
  assert.equal(
    rangesOverlap("2027-01-01", "2027-01-14", "2027-01-15", "2027-02-01"),
    false,
  );
});

test("Wochenwahl und Dauer im Saisoneditor", () => {
  assert.equal(weekMonday("2027-01-03"), "2026-12-28");
  assert.equal(weekMonday("2028-02-29"), "2028-02-28");
  assert.equal(duration({ start: "2027-01-04", end: "2027-01-10" }), "1 Woche");
  assert.equal(
    duration({ start: "2027-01-04", end: "2027-01-17" }),
    "2 Wochen",
  );
});

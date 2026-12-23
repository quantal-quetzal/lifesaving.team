import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDateInput,
  formatPlainDate,
  getCurrentLocalDate,
  parseDateInput,
} from "../src/features/athletes/dateInput.ts";

describe("birth date quick input", () => {
  const today = new Date(2051, 11, 31, 12);

  it("accepts dotted and compact dates", () => {
    assert.equal(parseDateInput("1.2.2000", today), "2000-02-01");
    assert.equal(parseDateInput("01022000", today), "2000-02-01");
    assert.equal(parseDateInput("010200", today), "2000-02-01");
  });

  it("applies the original two-digit year pivot", () => {
    assert.equal(parseDateInput("01.02.50", today), "2050-02-01");
    assert.equal(parseDateInput("010250", today), "2050-02-01");
    assert.equal(parseDateInput("01.02.51", today), "1951-02-01");
    assert.equal(parseDateInput("010251", today), "1951-02-01");
  });

  it("accepts leap days and rejects impossible or future dates", () => {
    assert.equal(parseDateInput("29.02.2024", today), "2024-02-29");
    assert.equal(parseDateInput("29.02.2023", today), null);
    assert.equal(parseDateInput("31.04.2000", today), null);
    assert.equal(parseDateInput("01.01.2052", today), null);
  });

  it("keeps an empty optional value empty and rejects malformed values", () => {
    assert.equal(parseDateInput("  ", today), null);
    assert.equal(parseDateInput("1.2.00x", today), null);
    assert.equal(parseDateInput("12345", today), null);
  });

  it("round-trips stored ISO dates through the German edit field", () => {
    const displayed = formatDateInput("2010-02-28");
    assert.equal(displayed, "28.02.2010");
    assert.equal(parseDateInput(displayed, today), "2010-02-28");
    assert.equal(formatDateInput(null), "");
  });

  it("formats stored dates without parsing them through a timezone", () => {
    assert.equal(formatPlainDate("2008-02-29"), "29.2.2008");
    assert.equal(formatPlainDate("1986-09-16"), "16.9.1986");
    assert.equal(formatPlainDate(null), "");
  });

  it("gets the local calendar day from local date fields", () => {
    const localDate = new Date(2026, 2, 30, 0, 15);
    assert.equal(getCurrentLocalDate(localDate), "2026-03-30");
  });
});

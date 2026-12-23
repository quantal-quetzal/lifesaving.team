import assert from "node:assert/strict";
import test from "node:test";
import {
  getBerlinPlainDate,
  getHealthDeclarationValidUntil,
  getSignaturePacketStatus,
  isValidCopyEmail,
  isGuardianRequired,
  isValidSignatureToken,
} from "../src/features/signatures/signatureState.ts";

test("guardian signature is required for minors at competition year end", () => {
  assert.equal(isGuardianRequired("2009-01-01", 2026), true);
  assert.equal(isGuardianRequired("2008-12-31", 2026), false);
  assert.equal(isGuardianRequired(null, 2026), true);
  assert.equal(isGuardianRequired("not-a-date", 2026), true);
});

test("signature links accept only the generated 32-byte hex token shape", () => {
  assert.equal(isValidSignatureToken("a".repeat(64)), true);
  assert.equal(isValidSignatureToken("a".repeat(63)), false);
  assert.equal(isValidSignatureToken("g".repeat(64)), false);
});

test("optional document-copy email accepts blank and one valid address only", () => {
  assert.equal(isValidCopyEmail(""), true);
  assert.equal(isValidCopyEmail("  "), true);
  assert.equal(isValidCopyEmail(" felix@example.org "), true);
  assert.equal(isValidCopyEmail("not-an-email"), false);
  assert.equal(isValidCopyEmail("felix@example"), false);
  assert.equal(isValidCopyEmail("one@example.org, two@example.org"), false);
  assert.equal(isValidCopyEmail("a".repeat(250) + "@example.org"), false);
});

test("awaiting signature packets become expired at their local expiry instant", () => {
  assert.equal(
    getSignaturePacketStatus("AWAITING_SIGNATURES", 100, 99),
    "AWAITING_SIGNATURES",
  );
  assert.equal(
    getSignaturePacketStatus("AWAITING_SIGNATURES", 100, 100),
    "EXPIRED",
  );
  assert.equal(getSignaturePacketStatus("APPROVED", 100, 500), "APPROVED");
  assert.equal(getSignaturePacketStatus("SIGNING", 100, 500), "SIGNING");
});

test("document validity dates use the Berlin local calendar date", () => {
  const nearUtcMidnight = new Date("2026-12-31T23:30:00.000Z");
  assert.equal(getBerlinPlainDate(nearUtcMidnight), "2027-01-01");
  assert.equal(getHealthDeclarationValidUntil(nearUtcMidnight), "2029-01-01");
});

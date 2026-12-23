import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Athlete } from "../src/features/athletes/model";
import {
  deleteDemoHealthDeclaration,
  getAthleteHealthDeclarations,
  getHealthDeclarationValidUntil,
  getValidHealthDeclaration,
  isHealthDeclarationValidForYear,
  saveDemoHealthDeclaration,
} from "../src/features/athletes/healthDeclarationState";
import type { AthleteHealthDeclaration } from "../src/features/athletes/healthDeclarationModel";
import type { HealthDeclarationMimeType } from "../src/features/athletes/healthDeclarationModel";

const athletes: Athlete[] = [
  {
    id: "athlete-1",
    organizationId: "org-a",
    name: "Alex Beispiel",
    dateOfBirth: null,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
  {
    id: "athlete-2",
    organizationId: "org-b",
    name: "Fremde Person",
    dateOfBirth: null,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
];

const declarations: AthleteHealthDeclaration[] = [
  {
    id: "old",
    organizationId: "org-a",
    athleteId: "athlete-1",
    signedAt: "2024-12-31",
    fileUrl: "blob:old",
    fileName: "alt.pdf",
    mimeType: "application/pdf",
  },
  {
    id: "new",
    organizationId: "org-a",
    athleteId: "athlete-1",
    signedAt: "2025-01-01",
    fileUrl: "blob:new",
    fileName: "neu.pdf",
    mimeType: "application/pdf",
  },
  {
    id: "foreign",
    organizationId: "org-b",
    athleteId: "athlete-2",
    signedAt: "2026-01-01",
    fileUrl: "blob:foreign",
    fileName: "fremd.pdf",
    mimeType: "application/pdf",
  },
];

describe("health declaration state", () => {
  it("uses the original strict two-year competition cutoff", () => {
    assert.equal(isHealthDeclarationValidForYear("2024-12-31", 2026), false);
    assert.equal(isHealthDeclarationValidForYear("2025-01-01", 2026), true);
    assert.equal(getHealthDeclarationValidUntil("2025-01-01"), "2026-12-31");
    assert.equal(
      getValidHealthDeclaration(declarations, "org-a", "athlete-1", 2026)?.id,
      "new",
    );
    assert.equal(
      getValidHealthDeclaration(declarations, "org-a", "athlete-1", 2027),
      null,
    );
    assert.equal(
      getValidHealthDeclaration(declarations, "org-a", "athlete-1", 2025)?.id,
      "new",
    );
  });

  it("lists only the selected organization athlete and sorts newest first", () => {
    assert.deepEqual(
      getAthleteHealthDeclarations(declarations, "org-a", "athlete-1").map(
        ({ id }) => id,
      ),
      ["new", "old"],
    );
    assert.deepEqual(
      getAthleteHealthDeclarations(declarations, "org-a", "athlete-2"),
      [],
    );
  });

  it("creates, edits, and deletes a tenant-bound supported document", () => {
    const saved = saveDemoHealthDeclaration(
      declarations,
      athletes,
      "org-a",
      "athlete-1",
      "new",
      "2026-05-12",
      "blob:replacement",
      "aktuell.png",
      "image/png",
    );
    assert.equal(
      saved?.find(({ id }) => id === "new")?.fileName,
      "aktuell.png",
    );
    assert.equal(saved?.find(({ id }) => id === "new")?.signedAt, "2026-05-12");
    assert.equal(
      saveDemoHealthDeclaration(
        declarations,
        athletes,
        "org-a",
        "athlete-2",
        "cross-tenant",
        "2026-05-12",
        "blob:foreign",
        "fremd.pdf",
        "application/pdf",
      ),
      null,
    );
    assert.equal(
      saveDemoHealthDeclaration(
        declarations,
        athletes,
        "org-a",
        "athlete-1",
        "unsupported",
        "2026-05-12",
        "blob:unsupported",
        "unbekannt.txt",
        "text/plain" as HealthDeclarationMimeType,
      ),
      null,
    );
    const deleted = deleteDemoHealthDeclaration(
      saved ?? [],
      "org-a",
      "athlete-1",
      "new",
    );
    assert.equal(
      deleted?.some(({ id }) => id === "new"),
      false,
    );
    assert.equal(
      deleteDemoHealthDeclaration(declarations, "org-a", "athlete-2", "new"),
      null,
    );
  });

  it("rejects future dates and non-blob file references", () => {
    assert.equal(
      saveDemoHealthDeclaration(
        [],
        athletes,
        "org-a",
        "athlete-1",
        "future",
        "9999-12-31",
        "blob:future",
        "future.pdf",
        "application/pdf",
      ),
      null,
    );
    assert.equal(
      saveDemoHealthDeclaration(
        [],
        athletes,
        "org-a",
        "athlete-1",
        "url",
        "2026-01-01",
        "https://example.test/health.pdf",
        "health.pdf",
        "application/pdf",
      ),
      null,
    );
    assert.equal(
      saveDemoHealthDeclaration(
        [],
        athletes,
        "org-a",
        "athlete-1",
        "invalid-date",
        "2026-02-30",
        "blob:invalid",
        "invalid.pdf",
        "application/pdf",
      ),
      null,
    );
  });
});

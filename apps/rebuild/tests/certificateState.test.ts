import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  deleteDemoCertificate,
  deleteDemoExaminer,
  getAthleteCertificates,
  saveDemoCertificate,
  saveDemoExaminer,
} from "../src/features/athletes/certificateState";
import type {
  AthleteCertificate,
  CertificateExaminer,
} from "../src/features/athletes/model";

const examiner: CertificateExaminer = {
  id: "examiner-1",
  organizationId: "org-a",
  name: "Alex Prüfer",
  licenseNumber: "DLRG-123",
};

const certificate: AthleteCertificate = {
  id: "certificate-1",
  organizationId: "org-a",
  athleteId: "athlete-1",
  type: "DRSA Silber",
  date: "2024-06-01",
  examLocation: "Kiel",
  examinerId: examiner.id,
};

describe("certificate demo state", () => {
  it("creates, edits, sorts, and deletes certificates within the organization and athlete", () => {
    const created = saveDemoCertificate(
      [],
      [examiner],
      "org-a",
      "athlete-1",
      certificate.id,
      certificate.type,
      certificate.date,
      certificate.examLocation,
      certificate.examinerId,
    );
    assert.ok(created);
    assert.deepEqual(getAthleteCertificates(created, "org-a", "athlete-1"), [
      certificate,
    ]);

    const withOlderCertificate = saveDemoCertificate(
      created,
      [],
      "org-a",
      "athlete-1",
      "certificate-older",
      "Seepferdchen",
      "2020-06-01",
      "",
      null,
    );
    assert.deepEqual(
      getAthleteCertificates(
        withOlderCertificate ?? [],
        "org-a",
        "athlete-1",
      ).map(({ id }) => id),
      [certificate.id, "certificate-older"],
    );

    const edited = saveDemoCertificate(
      withOlderCertificate ?? [],
      [examiner],
      "org-a",
      "athlete-1",
      certificate.id,
      "DRSA Gold",
      "2025-03-04",
      "Lübeck",
      examiner.id,
    );
    assert.equal(edited?.[0]?.type, "DRSA Gold");
    assert.equal(edited?.[0]?.examLocation, "Lübeck");

    assert.equal(
      saveDemoCertificate(
        edited ?? [],
        [examiner],
        "org-b",
        "athlete-1",
        certificate.id,
        "DSA Gold",
        "2024-01-01",
        "",
        null,
      ),
      null,
    );
    assert.deepEqual(
      getAthleteCertificates(edited ?? [], "org-b", "athlete-1"),
      [],
    );
    assert.equal(
      deleteDemoCertificate(edited ?? [], "org-b", "athlete-1", certificate.id),
      null,
    );
    assert.equal(
      deleteDemoCertificate(edited ?? [], "org-a", "athlete-2", certificate.id),
      null,
    );
    assert.equal(
      deleteDemoCertificate(edited ?? [], "org-a", "athlete-1", certificate.id)
        ?.length,
      1,
    );
  });

  it("keeps examiner and location optional for regular swim badges but requires both for DRSA", () => {
    const swimmerBadge = saveDemoCertificate(
      [],
      [],
      "org-a",
      "athlete-1",
      "regular",
      "Seepferdchen",
      "2024-01-01",
      "",
      null,
    );
    assert.equal(swimmerBadge?.[0]?.examinerId, null);
    assert.equal(
      saveDemoCertificate(
        [],
        [],
        "org-a",
        "athlete-1",
        "missing-location",
        "DRSA Bronze",
        "2024-01-01",
        "",
        examiner.id,
      ),
      null,
    );
    assert.equal(
      saveDemoCertificate(
        [],
        [],
        "org-a",
        "athlete-1",
        "missing-examiner",
        "DRSA Bronze",
        "2024-01-01",
        "Kiel",
        null,
      ),
      null,
    );
    assert.equal(
      saveDemoCertificate(
        [],
        [],
        "org-a",
        "athlete-1",
        "wrong-org-examiner",
        "DRSA Bronze",
        "2024-01-01",
        "Kiel",
        "examiner-b",
      ),
      null,
    );
  });

  it("rejects malformed, future, and impossible dates", () => {
    assert.equal(
      saveDemoCertificate(
        [],
        [],
        "org-a",
        "athlete-1",
        "invalid",
        "DSA Gold",
        "2023-02-29",
        "",
        null,
      ),
      null,
    );
    assert.equal(
      saveDemoCertificate(
        [],
        [],
        "org-a",
        "athlete-1",
        "future",
        "DSA Gold",
        "2099-01-01",
        "",
        null,
      ),
      null,
    );
  });

  it("allows examiner CRUD and blocks deletion while the examiner is referenced", () => {
    const created = saveDemoExaminer(
      [],
      "org-a",
      examiner.id,
      " Alex Prüfer ",
      "DLRG-123",
    );
    assert.deepEqual(created, [examiner]);
    assert.equal(
      saveDemoExaminer(created ?? [], "org-b", examiner.id, "Name", ""),
      null,
    );
    assert.equal(
      deleteDemoExaminer(created ?? [], [certificate], "org-a", examiner.id),
      null,
    );
    const edited = saveDemoExaminer(
      created ?? [],
      "org-a",
      examiner.id,
      "Alex Neu",
      "DLRG-456",
    );
    assert.equal(edited?.[0]?.name, "Alex Neu");
    assert.equal(
      deleteDemoExaminer(edited ?? [], [], "org-a", examiner.id)?.length,
      0,
    );
  });
});

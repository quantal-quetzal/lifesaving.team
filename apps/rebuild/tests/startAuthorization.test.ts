import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AthleteCertificate } from "../src/features/athletes/model";
import {
  findStartAuthorizationCertificate,
  getMissingStartAuthorizationData,
  getStartAuthorizationProfileChecks,
  getRequiredCertificateTypes,
} from "../src/features/athletes/startAuthorization";

function certificate(
  id: string,
  type: AthleteCertificate["type"],
  date: string,
): AthleteCertificate {
  return {
    id,
    type,
    date,
    examLocation: "Kiel",
    examinerId: "examiner-1",
    organizationId: "org-a",
    athleteId: "athlete-1",
  };
}

describe("start authorization badge requirements", () => {
  it("reports the required profile and badge data before PDF generation", () => {
    const athlete = {
      id: "athlete-1",
      organizationId: "org-1",
      name: "Alex Beispiel",
      dateOfBirth: null,
      gender: "UNKNOWN" as const,
      address: null,
      organizationEntryDate: null,
      passportPhotoUrl: null,
      passportPhotoMimeType: null,
      archived: false,
    };
    assert.deepEqual(getMissingStartAuthorizationData(athlete, null), [
      "Geburtsdatum",
      "vollständige Adresse",
      "Eintrittsdatum",
      "gültiges Abzeichen",
    ]);
    assert.deepEqual(
      getMissingStartAuthorizationData(
        {
          ...athlete,
          dateOfBirth: "2008-02-29",
          address: {
            addressLine1: "Hafenstraße 3",
            addressLine2: "",
            zipCode: "12345",
            city: "Kiel",
            country: "Deutschland",
          },
          organizationEntryDate: "2015-09-01",
        },
        {
          certificate: certificate("start", "DRSA Silber", "2025-03-04"),
          combinedExercise: null,
        },
      ),
      [],
    );
  });

  it("checks complete address and organization entry date without requiring optional country data", () => {
    assert.deepEqual(
      getStartAuthorizationProfileChecks(
        {
          addressLine1: "Hafenstraße 3",
          addressLine2: "",
          zipCode: "12345",
          city: "Kiel",
          country: "",
        },
        "2015-09-01",
      ),
      { addressComplete: true, organizationEntryDateSet: true },
    );
    assert.deepEqual(
      getStartAuthorizationProfileChecks(
        {
          addressLine1: " ",
          addressLine2: "",
          zipCode: "12345",
          city: "Kiel",
          country: "Deutschland",
        },
        null,
      ),
      { addressComplete: false, organizationEntryDateSet: false },
    );
  });

  it("uses the athlete age on the competition date for each age band", () => {
    assert.deepEqual(getRequiredCertificateTypes("2017-12-31", "2026-12-31"), [
      "DSA Silber",
      "DSA Gold",
    ]);
    assert.deepEqual(getRequiredCertificateTypes("2016-12-31", "2026-12-31"), [
      "DSA Gold",
      "DRSA Bronze",
    ]);
    assert.deepEqual(getRequiredCertificateTypes("2014-12-31", "2026-12-31"), [
      "DSA Gold",
      "DRSA Bronze",
    ]);
    assert.deepEqual(getRequiredCertificateTypes("2013-12-31", "2026-12-31"), [
      "DRSA Bronze",
      "DRSA Silber",
    ]);
    assert.deepEqual(getRequiredCertificateTypes("2010-12-31", "2026-12-31"), [
      "DRSA Silber",
      "DRSA Gold",
    ]);
    assert.deepEqual(getRequiredCertificateTypes("1976-12-31", "2026-12-31"), [
      "DRSA Bronze",
      "DRSA Silber",
      "DRSA Gold",
    ]);
  });

  it("uses the Kader year end instead of today's age and handles missing dates", () => {
    assert.deepEqual(getRequiredCertificateTypes("2010-12-31", "2023-12-31"), [
      "DRSA Bronze",
      "DRSA Silber",
    ]);
    assert.deepEqual(getRequiredCertificateTypes(null, "2026-12-31"), []);
    assert.equal(
      findStartAuthorizationCertificate(null, [], "2026-12-31"),
      null,
    );
  });

  it("accepts direct recent certificates and valid combined exercises", () => {
    const direct = certificate("direct", "DRSA Gold", "2025-12-01");
    assert.deepEqual(
      findStartAuthorizationCertificate("2000-01-01", [direct], "2026-12-31"),
      { certificate: direct, combinedExercise: null },
    );

    const main = certificate("main", "DRSA Silber", "2023-12-01");
    const combo = certificate("combo", "DRSA Gold Kombi", "2026-01-01");
    assert.deepEqual(
      findStartAuthorizationCertificate(
        "2000-01-01",
        [main, combo],
        "2026-12-31",
      ),
      { certificate: main, combinedExercise: combo },
    );
  });

  it("rejects expired combinations, missing combinations, and future certificates", () => {
    const oldMain = certificate("main", "DRSA Silber", "2024-06-30");
    const oldCombo = certificate("combo", "DRSA Gold Kombi", "2025-11-30");
    const outsideThreeYears = certificate(
      "outside",
      "DRSA Silber",
      "2023-11-30",
    );
    const futureGold = certificate("future", "DRSA Gold", "2027-01-01");
    assert.equal(
      findStartAuthorizationCertificate("2000-01-01", [oldMain], "2026-12-31"),
      null,
    );
    assert.equal(
      findStartAuthorizationCertificate(
        "2000-01-01",
        [oldMain, oldCombo],
        "2026-12-31",
      ),
      null,
    );
    assert.equal(
      findStartAuthorizationCertificate(
        "2000-01-01",
        [
          outsideThreeYears,
          certificate("recent-combo", "DRSA Gold Kombi", "2026-01-01"),
        ],
        "2026-12-31",
      ),
      null,
    );
    assert.equal(
      findStartAuthorizationCertificate(
        "2000-01-01",
        [futureGold],
        "2026-12-31",
      ),
      null,
    );
  });

  it("does not expire older age-band certificates for athletes 50 and older", () => {
    const oldBronze = certificate("bronze", "DRSA Bronze", "2000-01-01");
    assert.equal(
      findStartAuthorizationCertificate("1970-01-01", [oldBronze], "2026-12-31")
        ?.certificate.id,
      oldBronze.id,
    );
  });
});

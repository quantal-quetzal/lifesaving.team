import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEMO_ATHLETES,
  DEMO_CERTIFICATES,
  DEMO_EXAMINERS,
  DEMO_ORGANIZATIONS,
  DEMO_SQUAD_MEMBERSHIPS,
  DEMO_SQUADS,
} from "../src/features/demo/demoData";
import { findStartAuthorizationCertificate } from "../src/features/athletes/startAuthorization";

describe("demo data", () => {
  it("keeps seeded organization, athletes, certificates, and squads connected", () => {
    const organizationId = DEMO_ORGANIZATIONS[0]?.organization.id;
    assert.ok(organizationId);
    assert.equal(DEMO_ATHLETES.length, 3);
    assert.equal(DEMO_SQUADS.length, 2);

    for (const athlete of DEMO_ATHLETES) {
      assert.equal(athlete.organizationId, organizationId);
      const certificates = DEMO_CERTIFICATES.filter(
        (certificate) => certificate.athleteId === athlete.id,
      );
      assert.ok(
        findStartAuthorizationCertificate(
          athlete.dateOfBirth,
          certificates,
          "2026-12-31",
        ),
        `${athlete.name} has a valid sample badge for 2026`,
      );
    }

    assert.ok(
      DEMO_CERTIFICATES.every(
        (certificate) =>
          certificate.organizationId === organizationId &&
          DEMO_ATHLETES.some(({ id }) => id === certificate.athleteId) &&
          DEMO_EXAMINERS.some(({ id }) => id === certificate.examinerId),
      ),
    );
    assert.ok(
      DEMO_SQUAD_MEMBERSHIPS.every(
        (membership) =>
          membership.organizationId === organizationId &&
          DEMO_SQUADS.some(({ id }) => id === membership.squadId) &&
          DEMO_ATHLETES.some(({ id }) => id === membership.athleteId),
      ),
    );
  });
});

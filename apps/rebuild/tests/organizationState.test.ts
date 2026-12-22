import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { OrganizationAccess } from "../src/features/organizations/model.ts";
import {
  createDemoOrganization,
  getActiveOrganization,
  resolveOrganizationSelection,
} from "../src/features/organizations/organizationState.ts";

describe("organization demo state", () => {
  const organization: OrganizationAccess = {
    organization: { id: "org-1", name: "Küstenverein", isPersonal: false },
    membership: { organizationId: "org-1", role: "ADMIN" },
  };

  it("rejects blank and overlong names", () => {
    assert.equal(createDemoOrganization([], "  \n ", "new"), null);
    assert.equal(createDemoOrganization([], "x".repeat(256), "new"), null);
  });

  it("trims the name and creates an organization with an owner membership", () => {
    const result = createDemoOrganization([], "  Neuer Verein  ", "org-new");

    assert.deepEqual(result, [
      {
        organization: {
          id: "org-new",
          name: "Neuer Verein",
          isPersonal: false,
        },
        membership: { organizationId: "org-new", role: "OWNER" },
      },
    ]);
  });

  it("accepts a name at the database limit", () => {
    const result = createDemoOrganization([], "x".repeat(255), "org-limit");
    assert.equal(result?.[0].organization.name.length, 255);
  });

  it("rejects missing and duplicate IDs", () => {
    assert.equal(createDemoOrganization([], "Verein", ""), null);
    assert.equal(
      createDemoOrganization([organization], "Verein", "org-1"),
      null,
    );
  });

  it("has no active organization when none is selected", () => {
    assert.equal(getActiveOrganization([], null), null);
    assert.equal(getActiveOrganization([organization], "missing"), null);
  });

  it("keeps the active ID when a requested organization does not exist", () => {
    assert.equal(
      resolveOrganizationSelection([organization], "missing", "org-1"),
      "org-1",
    );
    assert.equal(resolveOrganizationSelection([], "missing", null), null);
  });

  it("selects a known organization", () => {
    assert.equal(
      resolveOrganizationSelection([organization], "org-1", null),
      "org-1",
    );
  });
});

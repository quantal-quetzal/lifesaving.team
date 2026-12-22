import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Athlete } from "../src/features/athletes/model";
import {
  addDemoSquadMembers,
  deleteDemoSquad,
  getOrganizationSquads,
  getSquadMembers,
  removeDemoSquadMembers,
  saveDemoSquad,
} from "../src/features/squads/squadState";
import type {
  CompetitionSquad,
  SquadMembership,
} from "../src/features/squads/model";

const athletes: Athlete[] = [
  {
    id: "a1",
    organizationId: "org-a",
    name: "Anna",
    dateOfBirth: null,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
  {
    id: "a2",
    organizationId: "org-a",
    name: "Zoe",
    dateOfBirth: null,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
  {
    id: "a3",
    organizationId: "org-b",
    name: "Fremd",
    dateOfBirth: null,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
  {
    id: "a4",
    organizationId: "org-a",
    name: "Archiviert",
    dateOfBirth: null,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: true,
  },
];

describe("squad demo state", () => {
  it("creates, edits, sorts, and deletes organization squads", () => {
    let squads: CompetitionSquad[] = [];
    squads = saveDemoSquad(squads, "org-a", "s1", "Nord", 2025) ?? [];
    squads = saveDemoSquad(squads, "org-a", "s2", "Süd", 2026) ?? [];
    assert.deepEqual(
      getOrganizationSquads(squads, "org-a").map(({ id }) => id),
      ["s2", "s1"],
    );
    assert.deepEqual(getOrganizationSquads(squads, "org-b"), []);
    assert.equal(saveDemoSquad(squads, "org-b", "s1", "Fremd", 2026), null);
    assert.equal(saveDemoSquad(squads, "org-a", "s1", "Nord", 0), null);
    squads = saveDemoSquad(squads, "org-a", "s1", "Nord 2", 2025) ?? [];
    assert.equal(squads.find(({ id }) => id === "s1")?.name, "Nord 2");
  });

  it("allows many-to-many membership within the same year and isolates member changes", () => {
    const squads: CompetitionSquad[] = [
      { id: "s1", organizationId: "org-a", name: "Nord", year: 2026 },
      { id: "s2", organizationId: "org-a", name: "Süd", year: 2026 },
    ];
    let memberships: SquadMembership[] = [];
    memberships =
      addDemoSquadMembers(memberships, squads, athletes, "org-a", "s1", [
        "a1",
        "a2",
        "a1",
      ]) ?? [];
    memberships =
      addDemoSquadMembers(memberships, squads, athletes, "org-a", "s2", [
        "a1",
      ]) ?? [];
    assert.equal(
      memberships.filter(({ athleteId }) => athleteId === "a1").length,
      2,
    );
    assert.deepEqual(
      getSquadMembers(memberships, athletes, "org-a", "s1").map(({ id }) => id),
      ["a1", "a2"],
    );
    assert.equal(
      addDemoSquadMembers(memberships, squads, athletes, "org-a", "s1", ["a3"]),
      null,
    );
    assert.equal(
      addDemoSquadMembers(memberships, squads, athletes, "org-a", "s1", ["a4"]),
      null,
    );

    const removed = removeDemoSquadMembers(memberships, squads, "org-a", "s1", [
      "a1",
    ]);
    assert.ok(removed);
    assert.equal(
      removed.filter(({ athleteId }) => athleteId === "a1").length,
      1,
    );
    assert.equal(
      removeDemoSquadMembers(removed, squads, "org-a", "s1", ["a3"]),
      null,
    );

    const deleted = deleteDemoSquad(squads, removed, "org-a", "s1");
    assert.deepEqual(
      deleted?.squads.map(({ id }) => id),
      ["s2"],
    );
    assert.equal(
      deleted?.memberships.some(({ squadId }) => squadId === "s1"),
      false,
    );
  });
});

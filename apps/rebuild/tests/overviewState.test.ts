import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Athlete, AthleteCertificate } from "../src/features/athletes/model";
import type { CompetitionSquad, SquadMembership } from "../src/features/squads/model";
import { getBadgeRenewals, getUpcomingBirthdays } from "../src/features/workspace/overviewState";

const organizationId = "org-a";

function athlete(id: string, dateOfBirth: string | null = "2000-01-01"): Athlete {
  return {
    id,
    organizationId,
    name: id,
    dateOfBirth,
    gender: "UNKNOWN",
    address: null,
    organizationEntryDate: null,
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  };
}

function squad(id: string, year: number): CompetitionSquad {
  return { id, organizationId, name: `Kader ${year}`, year };
}

function membership(squadId: string, athleteId: string): SquadMembership {
  return { organizationId, squadId, athleteId };
}

function certificate(date: string): AthleteCertificate {
  return {
    id: "certificate-1",
    organizationId,
    athleteId: "member",
    type: "DRSA Gold",
    date,
    examLocation: "",
    examinerId: null,
  };
}

describe("dashboard overview data", () => {
  it("orders local calendar birthdays across year end and includes today", () => {
    const result = getUpcomingBirthdays(
      [athlete("today", "1990-12-23"), athlete("tomorrow", "2010-12-24"), athlete("later", "1990-01-20")],
      organizationId,
      "2026-12-23",
    );
    assert.deepEqual(result.map(({ athlete: item, occurrence, age }) => [item.id, occurrence, age]), [
      ["today", "2026-12-23", 36],
      ["tomorrow", "2026-12-24", 16],
      ["later", "2027-01-20", 37],
    ]);
  });

  it("handles leap day and excludes archived, other organization, and out-of-window athletes", () => {
    const archived = { ...athlete("archived", "2000-12-25"), archived: true };
    const otherOrg = { ...athlete("other", "2000-12-25"), organizationId: "org-b" };
    const result = getUpcomingBirthdays(
      [athlete("leap", "2000-02-29"), archived, otherOrg, athlete("outside", "2000-03-15")],
      organizationId,
      "2026-02-01",
    );
    assert.deepEqual(result.map(({ athlete: item, occurrence }) => [item.id, occurrence]), [
      ["leap", "2026-02-28"],
    ]);
  });

  it("uses previous/current squads through June, then current/next from July", () => {
    const athletes = [athlete("previous"), athlete("old"), athlete("next"), athlete("current")];
    const squads = [squad("squad-2024", 2024), squad("squad-2025", 2025), squad("squad-2026", 2026), squad("squad-2027", 2027)];
    const memberships = [
      membership("squad-2024", "old"),
      membership("squad-2025", "previous"),
      membership("squad-2026", "current"),
      membership("squad-2027", "next"),
    ];
    const throughJune = getBadgeRenewals(athletes, [], squads, memberships, organizationId, "2026-06-30");
    assert.deepEqual(throughJune.map(({ athlete: item }) => item.id), ["current", "previous"]);
    const fromJuly = getBadgeRenewals(athletes, [], squads, memberships, organizationId, "2026-07-01");
    assert.deepEqual(fromJuly.map(({ athlete: item }) => item.id), ["current", "next"]);
  });

  it("flags renewal for the first failing authorization year and missing birth dates", () => {
    const athletes = [athlete("member"), athlete("no-birthdate", null)];
    const result = getBadgeRenewals(
      athletes,
      [certificate("2026-03-01")],
      [squad("squad-2026", 2026), squad("squad-2027", 2027)],
      [membership("squad-2026", "member"), membership("squad-2027", "no-birthdate")],
      organizationId,
      "2026-07-01",
    );
    assert.deepEqual(result.map(({ athlete: item, year, missingBirthDate }) => [item.id, year, missingBirthDate]), [
      ["member", 2027, false],
      ["no-birthdate", 2026, true],
    ]);
  });
});

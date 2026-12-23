import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addDemoAthlete,
  getOrganizationAthletes,
  searchAthletes,
  setDemoAthleteArchived,
  updateDemoAthlete,
  updateDemoAthletePhoto,
} from "../src/features/athletes/athleteState.ts";
import { getCurrentLocalDate } from "../src/features/athletes/dateInput.ts";
import type { Athlete } from "../src/features/athletes/model.ts";

describe("athlete demo state", () => {
  const athletes: Athlete[] = [
    {
      id: "2",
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
      id: "1",
      organizationId: "org-a",
      name: "Anna",
      dateOfBirth: "2010-02-28",
      gender: "FEMALE",
      address: null,
      organizationEntryDate: null,
      passportPhotoUrl: null,
      passportPhotoMimeType: null,
      archived: false,
    },
    {
      id: "3",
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
    {
      id: "4",
      organizationId: "org-b",
      name: "Fremde Organisation",
      dateOfBirth: null,
      gender: "UNKNOWN",
      address: null,
      organizationEntryDate: null,
      passportPhotoUrl: null,
      passportPhotoMimeType: null,
      archived: false,
    },
  ];

  it("returns only active athletes from the selected organization in name order", () => {
    assert.deepEqual(
      getOrganizationAthletes(athletes, "org-a").map(({ name }) => name),
      ["Anna", "Zoe"],
    );
    assert.deepEqual(getOrganizationAthletes(athletes, null), []);
    assert.deepEqual(getOrganizationAthletes(athletes, "missing"), []);
  });

  it("archives and restores only athletes in the selected organization", () => {
    const archived = setDemoAthleteArchived(athletes, "org-a", "1", true);
    assert.equal(archived?.find(({ id }) => id === "1")?.archived, true);
    assert.deepEqual(
      getOrganizationAthletes(archived ?? [], "org-a").map(({ id }) => id),
      ["2"],
    );
    assert.deepEqual(
      getOrganizationAthletes(archived ?? [], "org-a", true).map(
        ({ id }) => id,
      ),
      ["1", "3", "2"],
    );
    assert.equal(setDemoAthleteArchived(athletes, "org-a", "4", true), null);
    const restored = setDemoAthleteArchived(
      archived ?? [],
      "org-a",
      "1",
      false,
    );
    assert.equal(restored?.find(({ id }) => id === "1")?.archived, false);
  });

  it("trims names and accepts optional dates and unknown gender", () => {
    const updated = addDemoAthlete(
      [],
      "org-a",
      "  Sam  ",
      null,
      "UNKNOWN",
      "new",
    );
    assert.equal(updated?.[0].name, "Sam");
    assert.equal(updated?.[0].gender, "UNKNOWN");
  });

  it("searches names without case sensitivity and leaves an empty search unchanged", () => {
    assert.deepEqual(
      searchAthletes(athletes, "  zOE ").map(({ id }) => id),
      ["2"],
    );
    assert.equal(searchAthletes(athletes, "").length, athletes.length);
  });

  it("rejects blank, overlong, and organization-less records", () => {
    assert.equal(
      addDemoAthlete([], "org-a", "   ", null, "UNKNOWN", "new"),
      null,
    );
    assert.equal(
      addDemoAthlete([], "org-a", "x".repeat(256), null, "UNKNOWN", "new"),
      null,
    );
    assert.equal(addDemoAthlete([], "", "Name", null, "UNKNOWN", "new"), null);
  });

  it("rejects invalid calendar dates and future dates", () => {
    assert.equal(
      addDemoAthlete([], "org-a", "Name", "2019-02-29", "UNKNOWN", "new"),
      null,
    );
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = getCurrentLocalDate(tomorrowDate);
    assert.equal(
      addDemoAthlete([], "org-a", "Name", tomorrow, "UNKNOWN", "new"),
      null,
    );
    assert.equal(
      addDemoAthlete([], "org-a", "Name", "nonsense", "UNKNOWN", "new"),
      null,
    );
  });

  it("rejects duplicate IDs and invalid genders", () => {
    assert.equal(
      addDemoAthlete(athletes, "org-a", "Name", null, "UNKNOWN", "1"),
      null,
    );
    assert.equal(
      addDemoAthlete(
        [],
        "org-a",
        "Name",
        null,
        "BROKEN" as Athlete["gender"],
        "new",
      ),
      null,
    );
  });

  it("updates only the selected organization member", () => {
    const updated = updateDemoAthlete(
      athletes,
      "org-a",
      "1",
      "  Anna Neu  ",
      "2011-03-04",
      "OTHER",
      {
        addressLine1: "Hafenstraße 3",
        addressLine2: "2. OG",
        zipCode: "12345",
        city: "Kiel",
        country: "Deutschland",
      },
      "2015-09-01",
    );

    assert.equal(updated?.find(({ id }) => id === "1")?.name, "Anna Neu");
    assert.equal(
      updated?.find(({ id }) => id === "1")?.dateOfBirth,
      "2011-03-04",
    );
    assert.equal(updated?.find(({ id }) => id === "1")?.gender, "OTHER");
    assert.equal(updated?.find(({ id }) => id === "1")?.address?.city, "Kiel");
    assert.equal(
      updated?.find(({ id }) => id === "1")?.organizationEntryDate,
      "2015-09-01",
    );
    assert.equal(athletes.find(({ id }) => id === "1")?.name, "Anna");
    assert.equal(
      updated?.find(({ id }) => id === "4")?.name,
      "Fremde Organisation",
    );
  });

  it("adds, replaces, and removes only valid local photos on an organization athlete", () => {
    const saved = updateDemoAthletePhoto(
      athletes,
      "org-a",
      "1",
      "blob:athlete-photo",
      "image/png",
    );
    assert.equal(
      saved?.find(({ id }) => id === "1")?.passportPhotoUrl,
      "blob:athlete-photo",
    );
    assert.equal(
      updateDemoAthletePhoto(
        athletes,
        "org-a",
        "4",
        "blob:foreign-photo",
        "image/jpeg",
      ),
      null,
    );
    assert.equal(
      updateDemoAthletePhoto(
        athletes,
        "org-a",
        "1",
        "https://example.test/photo.jpg",
        "image/jpeg",
      ),
      null,
    );
    assert.equal(
      updateDemoAthletePhoto(athletes, "org-a", "1", "blob:photo", null),
      null,
    );
    assert.equal(
      updateDemoAthletePhoto(athletes, "org-a", "1", null, null)?.find(
        ({ id }) => id === "1",
      )?.passportPhotoUrl,
      null,
    );
  });

  it("rejects unknown, cross-organization, and invalid updates", () => {
    assert.equal(
      updateDemoAthlete(
        athletes,
        "org-a",
        "missing",
        "Name",
        null,
        "UNKNOWN",
        null,
        null,
      ),
      null,
    );
    assert.equal(
      updateDemoAthlete(
        athletes,
        "org-a",
        "4",
        "Name",
        null,
        "UNKNOWN",
        null,
        null,
      ),
      null,
    );
    assert.equal(
      updateDemoAthlete(
        athletes,
        "org-a",
        "1",
        "  ",
        null,
        "UNKNOWN",
        null,
        null,
      ),
      null,
    );
    assert.equal(
      updateDemoAthlete(
        athletes,
        "org-a",
        "1",
        "Name",
        "2019-02-29",
        "UNKNOWN",
        null,
        null,
      ),
      null,
    );
    assert.equal(
      updateDemoAthlete(
        athletes,
        "org-a",
        "1",
        "Name",
        null,
        "UNKNOWN",
        null,
        "2019-02-29",
      ),
      null,
    );
  });
});

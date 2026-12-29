import test from "node:test";
import assert from "node:assert/strict";
import { profile, target } from "../src/features/training/load/model";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
const ref = { distanceMeters: 2000, durationMinutes: 45 };
test("profile interpolation and volumes", () => {
  const config = { trainingStage: "ABT", distanceProfile: "SPRINT" } as const;
  for (const n of [1, 2, 3, 4, 6, 8])
    for (let i = 0; i < n; i++) {
      const p = profile("BASE", i, n, config);
      assert.ok(p.volume >= 0.8 && p.volume <= 1.05);
      assert.ok(p.zone.every(Number.isInteger));
    }
  assert.equal(profile("COMPETITION", 0, 1).volume, 0.75);
  assert.equal(profile("TRANSITION", 0, 1).volume, 0.6);
  assert.equal(profile("BASE", 1, 4).volume, 0.95);
  assert.deepEqual(profile("BASE", 1, 3).zone, [3, 3]);
  assert.throws(() => profile("BASE", 1, 1));
  assert.equal(target(ref, 60, 0.9), 2400);
  assert.equal(target(ref, 60, 1), 2650);
  assert.equal(target(undefined, 60, 1), undefined);
  assert.equal(target(ref, 1, 1, 33), 33);
});
test("group reference can be saved, preserved, rejected and cleared", async () => {
  const { coach, groupId, organizationId } = await trainingFixture();
  const save = (referenceVolume?: typeof ref | null) =>
    coach.mutation(api.training.saveGroup, {
      groupId,
      organizationId,
      name: "A",
      referenceVolume,
    });
  const read = async () =>
    (await coach.query(api.training.listGroups, { organizationId }))[0]
      .referenceVolume;
  await save(ref);
  await save();
  assert.deepEqual(await read(), ref);
  await assert.rejects(
    save({ ...ref, durationMinutes: 0 }),
    /INVALID_REFERENCE_VOLUME/,
  );
  await save(null);
  assert.equal(await read(), undefined);
});

test("AK 12: fourth foundation week and current GLT competition rule", () => {
  const config = { trainingStage: "GLT", distanceProfile: "SPRINT" } as const;
  const reference = { distanceMeters: 1200, durationMinutes: 45 };
  const base = profile("BASE", 3, 6, config);
  assert.equal(target(reference, 45, base.volume), 1250);
  assert.deepEqual(base.zone, [3, 4]);
  assert.equal(base.character, "Aerobe Ausdauer");
  const race = profile("COMPETITION", 1, 2, config);
  assert.equal(target(reference, 45, race.volume), 900);
  assert.deepEqual(race.zone, [8, 8]);
  assert.equal(race.sprint?.reps, 4);
  assert.deepEqual(race.distance, [12.5, 12.5]);
  assert.deepEqual(
    profile("COMPETITION", 1, 2, { ...config, trainingStage: "ABT" }).zone,
    [7, 8],
  );
});

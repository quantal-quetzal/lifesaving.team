import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "./trainingFixture";

const timing = {
  activity: "Wasser" as const,
  time: "18:00",
  minutes: 45,
  location: "",
};
test("venue lifecycle guards access and references across groups", async () => {
  const { t, coach, organizationId, groupId } = await trainingFixture("ADMIN");
  const input = {
    organizationId,
    name: "Bad",
    kind: "pool" as const,
    revision: 0,
  };
  await assert.rejects(
    t.mutation(api.schedule.saveVenue, input),
    /UNAUTHENTICATED/,
  );
  const outsider = await t.run((ctx) => ctx.db.insert("users", {}));
  await assert.rejects(
    t
      .withIdentity({ subject: outsider })
      .mutation(api.schedule.saveVenue, input),
    /ORGANIZATION_ACCESS_DENIED/,
  );
  const id = await coach.mutation(api.schedule.saveVenue, input);
  const groupB = await coach.mutation(api.training.saveGroup, {
    organizationId,
    name: "B",
  });
  await coach.mutation(api.schedule.saveTemplate, {
    groupId: groupB,
    revision: 0,
    slots: [{ ...timing, venueId: id, id: "a", weekday: 1 }],
  });
  await coach.mutation(api.schedule.saveVenue, {
    ...input,
    id,
    revision: 1,
    archived: true,
  });
  const remove = () =>
    coach.mutation(api.schedule.deleteVenue, {
      id,
      organizationId,
      revision: 2,
    });
  await assert.rejects(remove(), /VENUE_USED/);
  await coach.mutation(api.schedule.saveTemplate, {
    groupId: groupB,
    revision: 1,
    slots: [],
  });
  await remove();
  assert.deepEqual(
    (await coach.query(api.schedule.context, { groupId })).venues,
    [],
  );
});

import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "./trainingFixture";
import {
  resolveTrainingContext,
  validStock,
} from "../src/features/training/trainingContext";

const timing = {
  activity: "Wasser" as const,
  time: "18:00",
  minutes: 45,
  location: "",
};
const monday = "2099-01-05";
test("no resources, unknown, none and legacy are distinct", () => {
  for (const materials of [
    undefined,
    "unknown" as const,
    [],
    [{ id: "manikin" as const, quantity: 4 }],
  ]) {
    const c = resolveTrainingContext({ ...timing, materials });
    assert.deepEqual(c.resources.materials, materials);
    assert.deepEqual(c.explicit, {});
    assert.deepEqual(c.targets, {});
  }
  assert.deepEqual(
    resolveTrainingContext({
      ...timing,
      equipment: "Brett, Puppe",
      materials: [],
    }).resources.materials,
    [],
  );
  assert.deepEqual(
    resolveTrainingContext({ ...timing, equipment: "Brett, Puppe" }).resources
      .materials,
    [{ id: "board" }, { id: "manikin" }],
  );
  assert.equal(validStock([{ id: "board", quantity: 0 }]), false);
});
test("shared venue, private soft preferences and actual resources stay independent", async () => {
  const { coach, t, groupId, organizationId } = await trainingFixture();
  const venue = {
    groupId,
    name: "Bad",
    kind: "pool" as const,
    lanes: 5,
    poolMeters: 25 as const,
    inventory: [{ id: "manikin" as const, quantity: 8 }],
  };
  const venueId = await coach.mutation(api.schedule.saveVenue, {
    ...venue,
    revision: 0,
  });
  const slots = [
    {
      ...timing,
      venueId,
      id: "slot",
      weekday: 3,
      lanes: 1,
      occupancy: "HIGH" as const,
      materials: [
        { id: "manikin" as const, quantity: 4 },
        { id: "fins" as const, brought: true },
      ],
    },
  ];
  const preference = {
    slotId: "slot",
    values: {
      objectives: ["aerobic" as const, "technique" as const],
      contents: ["carry" as const],
      materials: ["rescueTube" as const],
      minimalChanges: true,
      simpleSetup: true,
    },
  };
  for (const invalid of [
    { lanes: 6 },
    { materials: [{ id: "manikin" as const, quantity: 9 }] },
    { materials: [{ id: "fins" as const }] },
  ])
    await assert.rejects(
      coach.mutation(api.schedule.saveTemplate, {
        groupId,
        revision: 0,
        slots: [{ ...slots[0], ...invalid }],
      }),
      /INVALID_RESOURCE/,
    );
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: 0,
    slots,
    preference,
  });
  await coach.mutation(api.schedule.applyTemplate, {
    groupId,
    revision: 1,
    monday,
    count: 1,
  });
  const row = (await coach.query(api.schedule.week, { groupId, monday }))
    .sessions[0];
  const { venues, preferences } = await coach.query(api.schedule.context, {
    groupId,
  });
  assert.deepEqual(
    resolveTrainingContext({ ...timing, venueId }, venues).resources,
    { lanes: undefined, poolMeters: 25, materials: undefined },
  );
  const ctx = resolveTrainingContext(row, venues, preferences);
  assert.deepEqual(ctx.explicit, preference.values);
  assert.deepEqual(ctx.targets, {});
  assert.deepEqual(ctx.resources, {
    lanes: 1,
    poolMeters: 25,
    materials: slots[0].materials,
  });
  assert.equal(
    resolveTrainingContext({ ...row, poolMeters: 50 }, venues).resources
      .poolMeters,
    50,
  );
  assert.equal(
    resolveTrainingContext({ ...row, poolUnknown: true }, venues).resources
      .poolMeters,
    undefined,
  );
  const uid = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {});
    await ctx.db.insert("memberships", {
      organizationId,
      userId,
      role: "COACH",
      createdAt: 1,
    });
    return userId;
  });
  const other = await t
    .withIdentity({ subject: uid })
    .query(api.schedule.context, { groupId });
  assert.deepEqual(other.preferences, []);
  assert.deepEqual(other.venues, venues);
  await coach.mutation(api.schedule.saveSession, {
    groupId,
    ...timing,
    venueId,
    date: row.date,
    existing: { id: row._id, revision: 1 },
    materials: [],
    targets: {
      objectives: ["speed", "manikinPickup"],
      contents: ["carry"],
      methods: ["repetition"],
    },
  });
  const changed = (await coach.query(api.schedule.week, { groupId, monday }))
    .sessions[0];
  assert.deepEqual(changed.materials, []);
  assert.deepEqual(changed.targets?.contents, ["carry"]);
  assert.deepEqual(changed.targets?.objectives, ["speed", "manikinPickup"]);
  await coach.mutation(api.schedule.saveVenue, {
    ...venue,
    id: venueId,
    revision: 1,
    archived: true,
  });
  await assert.rejects(
    coach.mutation(api.schedule.saveVenue, {
      ...venue,
      id: venueId,
      revision: 1,
    }),
    /CONFLICT/,
  );
  await coach.mutation(api.schedule.saveTemplate, {
    groupId,
    revision: 1,
    slots: [],
  });
  assert.deepEqual(
    (await coach.query(api.schedule.context, { groupId })).preferences,
    [],
  );
});

test("venue lifecycle guards access and references across groups", async () => {
  const { t, coach, organizationId, groupId } = await trainingFixture();
  const input = { groupId, name: "Bad", kind: "pool" as const, revision: 0 };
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
    year: 2028,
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
    coach.mutation(api.schedule.deleteVenue, { id, groupId, revision: 2 });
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

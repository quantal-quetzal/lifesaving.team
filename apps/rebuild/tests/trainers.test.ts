import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "./trainingFixture";
const {
  saveTrainer,
  deleteTrainer,
  saveTemplate,
  applyTemplate,
  saveSession,
  savePlan,
  week,
  context,
  trainers,
} = api.schedule;
const person = {
  firstName: "Kim",
  lastName: "Seidel",
  archived: false,
  revision: 0,
};
const monday = "2099-01-05";
const timing = {
  time: "18:00",
  minutes: 60,
  activity: "Wasser" as const,
  location: "Halle",
};
test("Kartei schützt Konten, Organisation, Revision und Archiv", async () => {
  const { coach, t, organizationId, groupId } = await trainingFixture("ADMIN");
  const { currentUserId: userId } = await coach.query(context, { groupId });
  const args = { organizationId, ...person, userId };
  const id = await coach.mutation(saveTrainer, args);
  await assert.rejects(coach.mutation(saveTrainer, args), /TRAINER_LINKED/);
  const foreign = await t.run(async (ctx) => {
    const org = await ctx.db.insert("organizations", {
      name: "B",
      landesverband: "",
      bezirk: "",
      gliederung: "",
      createdBy: userId,
      createdAt: 1,
    });
    return ctx.db.insert("trainers", {
      organizationId: org,
      ...person,
      revision: 1,
    });
  });
  await assert.rejects(
    coach.mutation(saveSession, {
      groupId,
      date: monday,
      ...timing,
      trainerId: foreign,
    }),
    /INVALID_TRAINER/,
  );
  await assert.rejects(
    coach.mutation(saveTrainer, { ...args, firstName: " " }),
    /INVALID_NAME/,
  );
  const outsider = await t.run((ctx) => ctx.db.insert("users", {}));
  await assert.rejects(
    coach.mutation(saveTrainer, { ...args, userId: outsider }),
    /INVALID_MEMBER/,
  );
  await assert.rejects(
    coach.mutation(saveTrainer, { ...args, id }),
    /CONFLICT/,
  );
  await coach.mutation(saveTrainer, {
    ...args,
    id,
    revision: 1,
    userId: undefined,
    archived: true,
  });
  assert.equal(
    (await coach.query(trainers, { organizationId }))[0].userId,
    undefined,
  );
  await assert.rejects(
    coach.mutation(saveSession, {
      groupId,
      date: monday,
      ...timing,
      trainerId: id,
    }),
    /INVALID_TRAINER/,
  );
  await coach.mutation(saveTrainer, { ...args, id, revision: 2 });
  await coach.mutation(saveTrainer, {
    ...args,
    id,
    revision: 3,
    archived: true,
  });
  await coach.mutation(deleteTrainer, { organizationId, id, revision: 4 });
  assert.deepEqual(await coach.query(trainers, { organizationId }), []);
  const other = await trainingFixture();
  await assert.rejects(
    other.coach.mutation(saveTrainer, {
      organizationId: other.organizationId,
      ...person,
    }),
    /ORGANIZATION_ADMIN_REQUIRED/,
  );
});
test("Vertretung, Autor und letzte Bearbeitung bleiben unabhängig", async () => {
  const { coach, t, groupId, organizationId } = await trainingFixture("ADMIN");
  const { currentUserId: userId } = await coach.query(context, { groupId });
  const editor = await t.run(async (ctx) => {
    const id = await ctx.db.insert("users", {});
    await ctx.db.insert("memberships", {
      organizationId,
      userId: id,
      role: "COACH",
      createdAt: 2,
    });
    return id;
  });
  const args = { organizationId, ...person };
  const a = await coach.mutation(saveTrainer, args),
    b = await coach.mutation(saveTrainer, { ...args, firstName: "Max" });
  const group = {
    organizationId,
    groupId,
    name: "A",
    trainerIds: [a],
    leadTrainerId: b,
  };
  await assert.rejects(
    coach.mutation(api.training.saveGroup, group),
    /INVALID_TRAINER/,
  );
  await coach.mutation(api.training.saveGroup, {
    ...group,
    trainerIds: [a, b],
    leadTrainerId: a,
  });
  await coach.mutation(saveTemplate, {
    groupId,
    revision: 0,
    slots: [{ ...timing, weekday: 1, id: "slot", trainerId: a }],
  });
  await coach.mutation(applyTemplate, {
    groupId,
    monday,
    count: 1,
    revision: 1,
  });
  const read = async () =>
    (await coach.query(week, { groupId, monday })).sessions[0];
  const row = await read();
  assert.equal(row.trainerId, a);
  const id = row._id;
  await coach.mutation(savePlan, { groupId, id, revision: 1, plan: "100 m" });
  await coach.mutation(saveSession, {
    groupId,
    existing: { id, revision: 2 },
    date: monday,
    ...timing,
    trainerId: b,
  });
  await t
    .withIdentity({ subject: editor })
    .mutation(savePlan, { groupId, id, revision: 3, plan: "200 m" });
  const planned = await read();
  assert.equal(planned.planAuthorId, userId);
  assert.equal(planned.planEditorId, editor);
  assert.equal(planned.trainerId, b);
  assert.equal(
    (await t.run((ctx) => ctx.db.get(groupId)))?.normalWeek?.[0].trainerId,
    a,
  );
  await coach.mutation(saveTrainer, {
    ...args,
    id: a,
    revision: 1,
    archived: true,
  });
  await assert.rejects(
    coach.mutation(deleteTrainer, { organizationId, id: a, revision: 2 }),
    /TRAINER_USED/,
  );
  assert.equal(
    (await coach.query(context, { groupId })).leadTrainerId,
    undefined,
  );
  const next = "2099-01-12";
  await coach.mutation(applyTemplate, {
    groupId,
    monday: next,
    count: 1,
    revision: 2,
  });
  assert.equal(
    (await coach.query(week, { groupId, monday: next })).sessions[0].trainerId,
    undefined,
  );
  assert.deepEqual(await read(), planned);
  await coach.mutation(savePlan, { groupId, id, revision: 4, plan: "" });
  assert.equal((await read()).planAuthorId, undefined);
});

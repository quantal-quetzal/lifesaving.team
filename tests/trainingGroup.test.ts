import assert from "node:assert/strict";
import test from "node:test";
import { trainingGroupRouter } from "../src/server/api/routers/trainingGroup.router";

// The router imports the application Prisma singleton. These tests use its
// transaction surface without opening a connection to a database.
import { prisma } from "../src/server/db";

test("group details and member updates stay inside the organization", async () => {
  const originalFindFirst = prisma.trainingGroup.findFirst;
  const originalTransaction = prisma.$transaction;
  const memberships = [{ trainingGroupId: "group-a", athleteId: "athlete-a" }];
  const group = { id: "group-a", organizationId: "org-a", name: "A", description: "" };
  const findFirst = async ({ where }: { where: { id: string; organizationId: string } }) =>
    where.id === group.id && where.organizationId === group.organizationId ? group : null;
  const tx = {
    trainingGroup: { findFirst, update: async () => group },
    athlete: { findMany: async ({ where }: { where: { id: { in: string[] }; organizationId: string } }) =>
      where.id.in.filter((id) => id === "athlete-a" && where.organizationId === "org-a").map((id) => ({ id })) },
    athleteTrainingGroup: {
      deleteMany: async ({ where }: { where: { trainingGroupId: string; athleteId: { notIn: string[] } } }) => {
        for (let i = memberships.length - 1; i >= 0; i--) if (memberships[i]!.trainingGroupId === where.trainingGroupId && !where.athleteId.notIn.includes(memberships[i]!.athleteId)) memberships.splice(i, 1);
      },
      findMany: async () => memberships,
      createMany: async ({ data }: { data: typeof memberships }) => { memberships.push(...data); },
    },
  };
  prisma.trainingGroup.findFirst = findFirst as unknown as typeof originalFindFirst;
  prisma.$transaction = (async (fn: (value: typeof tx) => unknown) => fn(tx)) as unknown as typeof originalTransaction;
  try {
    const caller = (organizationId: string) => trainingGroupRouter.createCaller({ session: { user: { membership: { organizationId } } }, prisma } as never);
    assert.equal(await caller("org-b").getById({ id: "group-a", organizationId: "org-b" }), null);
    await assert.rejects(() => caller("org-b").getById({ id: "group-a", organizationId: "org-a" }));
    await assert.rejects(() => caller("org-b").update({ id: "group-a", name: "unzulässig" }));
    await assert.rejects(() => caller("org-a").update({ id: "group-a", athleteIds: ["athlete-b"] }));
    assert.deepEqual(memberships, [{ trainingGroupId: "group-a", athleteId: "athlete-a" }]);
    await caller("org-a").update({ id: "group-a", athleteIds: ["athlete-a"] });
    assert.deepEqual(memberships, [{ trainingGroupId: "group-a", athleteId: "athlete-a" }]);
  } finally {
    prisma.trainingGroup.findFirst = originalFindFirst;
    prisma.$transaction = originalTransaction;
  }
});

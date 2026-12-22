import assert from "node:assert/strict";
import test from "node:test";
import { trainingPlanningRouter } from "../src/server/api/routers/trainingPlanning.router";

type Row = { id: string; trainingGroupId: string; revision: number; snapshot: unknown };
const id = "5b9e8a7b-8c44-432b-b123-52c0bebf0001";
const snapshot = { rootPlan: { kind: "Saisonplan", title: "Saison" }, subplans: [], activeNodeId: "root" };

function fixture() {
  const groups = [{ id: "group-a", organizationId: "org-a", name: "A" }, { id: "group-b", organizationId: "org-b", name: "B" }];
  const rows: Row[] = [];
  const prisma = {
    trainingGroup: { findFirst: async ({ where }: { where: { id: string; organizationId: string } }) => groups.find((group) => group.id === where.id && group.organizationId === where.organizationId) ?? null },
    trainingPlanningProject: {
      findMany: async ({ where }: { where: { trainingGroupId: string } }) => rows.filter((row) => row.trainingGroupId === where.trainingGroupId),
      create: async ({ data }: { data: Omit<Row, "revision"> }) => { rows.push({ ...data, revision: 0 }); },
      updateMany: async ({ where, data }: { where: Pick<Row, "id" | "revision" | "trainingGroupId">; data: { snapshot: unknown } }) => {
        const row = rows.find((item) => item.id === where.id && item.trainingGroupId === where.trainingGroupId && item.revision === where.revision);
        if (!row) return { count: 0 };
        row.snapshot = data.snapshot; row.revision++; return { count: 1 };
      },
      deleteMany: async ({ where }: { where: Pick<Row, "id" | "revision" | "trainingGroupId"> }) => {
        const index = rows.findIndex((item) => item.id === where.id && item.trainingGroupId === where.trainingGroupId && item.revision === where.revision);
        if (index < 0) return { count: 0 };
        rows.splice(index, 1); return { count: 1 };
      },
    },
  };
  const caller = (organizationId: string) => trainingPlanningRouter.createCaller({ session: { user: { membership: { organizationId } } }, prisma } as never);
  return { caller, rows };
}

test("planning workspaces are scoped to their group's organization", async () => {
  const { caller, rows } = fixture();
  await caller("org-a").save({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: null, snapshot });
  assert.equal((await caller("org-a").list({ trainingGroupId: "group-a", organizationId: "org-a" })).projects.length, 1);
  await assert.rejects(() => caller("org-b").list({ trainingGroupId: "group-a", organizationId: "org-a" }));
  await assert.rejects(() => caller("org-b").list({ trainingGroupId: "group-a", organizationId: "org-b" }));
  await assert.rejects(() => caller("org-b").save({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: 0, snapshot }));
  await assert.rejects(() => caller("org-b").remove({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: 0 }));
  assert.equal(rows.length, 1);
});

test("stale saves and deletions do not overwrite concurrent changes", async () => {
  const { caller, rows } = fixture();
  const api = caller("org-a");
  await api.save({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: null, snapshot });
  const changed = { ...snapshot, rootPlan: { ...snapshot.rootPlan, title: "Geändert" } };
  assert.equal((await api.save({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: 0, snapshot: changed })).revision, 1);
  await assert.rejects(() => api.save({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: 0, snapshot }));
  await assert.rejects(() => api.remove({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: 0 }));
  assert.deepEqual(rows[0]?.snapshot, changed);
  await api.remove({ trainingGroupId: "group-a", organizationId: "org-a", id, revision: 1 });
  assert.equal(rows.length, 0);
});

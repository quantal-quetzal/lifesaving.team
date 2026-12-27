import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "./trainingFixture";
import {
  parseJsonl,
  totalMeters,
} from "../src/features/training/archive/contract";

const record = {
  version: 2,
  id: "coach-1",
  sections: [
    {
      name: "Technik",
      rounds: 2,
      sets: [
        {
          task: "Kraul",
          repetitions: 4,
          meters: 25,
          equipment: [],
          restSeconds: 15,
        },
      ],
    },
  ],
  declaredMeters: 200,
};
const line = JSON.stringify(record);
const { archive, changeArchive } = api.library;
const input = (revision: number, jsonl: string, replace = false) => ({
  revision,
  action: { kind: "import" as const, jsonl, replace },
});
test("archive contract checks lines, totals and interval semantics", () => {
  assert.equal(totalMeters(parseJsonl("\uFEFF" + line + "\r\n")[0]), 200);
  for (const text of [
    "",
    line + "\n" + line,
    line + "\nnot-json",
    line.replace('"version":2', '"version":1'),
    line.replace("200", "201"),
    line.replace('"restSeconds":15', '"restSeconds":15,"sendoffSeconds":60'),
    line.replace('"equipment":[]', '"equipment":["bad"]'),
  ])
    assert.throws(() => parseJsonl(text));
});
test("private archive imports atomically without scheduling or implicit replacement", async () => {
  const { coach, t } = await trainingFixture();
  const other = t.withIdentity({
    subject: await t.run((ctx) => ctx.db.insert("users", {})),
  });
  await assert.rejects(t.query(archive, {}), /UNAUTHENTICATED/);
  await assert.rejects(
    t.mutation(changeArchive, input(0, line)),
    /UNAUTHENTICATED/,
  );
  await assert.rejects(
    coach.mutation(changeArchive, input(0, line + "\n{}")),
    /Zeile 2/,
  );
  assert.deepEqual(await coach.query(archive, {}), { revision: 0, rows: [] });
  assert.equal(await coach.mutation(changeArchive, input(0, line)), 1);
  assert.equal(await coach.mutation(changeArchive, input(1, line)), 0);
  assert.equal((await other.query(archive, {})).rows.length, 0);
  const remove = { kind: "remove" as const, id: record.id };
  await assert.rejects(
    other.mutation(changeArchive, { revision: 0, action: remove }),
    /MISSING/,
  );
  const changed = line.replace("Kraul", "Brust");
  assert.equal(await coach.mutation(changeArchive, input(1, changed)), 0);
  assert.equal(await coach.mutation(changeArchive, input(1, changed, true)), 1);
  await assert.rejects(
    coach.mutation(changeArchive, input(1, line, true)),
    /CONFLICT/,
  );
  assert.equal(await other.mutation(changeArchive, input(0, line)), 1);
  assert.match((await coach.query(archive, {})).rows[0].json, /Brust/);
  await coach.mutation(changeArchive, { revision: 2, action: remove });
  assert.equal((await coach.query(archive, {})).rows.length, 0);
  assert.match((await other.query(archive, {})).rows[0].json, /Kraul/);
  assert.deepEqual(
    await t.run((ctx) => ctx.db.query("trainingSessions").collect()),
    [],
  );
});

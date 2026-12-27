import { test } from "node:test";
import assert from "node:assert/strict";
import { trainingFixture } from "./trainingFixture";
import { api } from "../convex/_generated/api";
import { archiveSource } from "../src/features/training/library/archiveSource";
import { resolveTrainingContext } from "../src/features/training/trainingContext";
import { propose } from "../src/features/training/library/proposal";
import type { ImportedSession } from "../src/features/training/archive/contract";

const session = {
  date: "2027-01-05",
  time: "18:00",
  activity: "Wasser" as const,
  location: "",
  minutes: 60,
  poolMeters: 25 as const,
};
const sample = (id: string): ImportedSession => ({
  version: 2,
  id,
  source: { originalText: "PRIVATE" },
  sections: [
    {
      name: "Technik",
      rounds: 2,
      sets: [
        {
          task: id,
          meters: 50,
          repetitions: 4,
          equipment: [],
          restSeconds: 15,
          zone: 2,
        },
      ],
    },
  ],
});
const derive = (sessions: ImportedSession[]) =>
  archiveSource(sessions, session.date, resolveTrainingContext(session));
function suggest(
  source: ReturnType<typeof derive>,
  skip: string[] = [],
  recent?: string,
) {
  return propose(
    { version: 2, entries: source.entries },
    session,
    undefined,
    undefined,
    undefined,
    { maxZone: 2 },
    [],
    skip,
    source.scores,
    recent,
  );
}
test("Archive ranks stable distinct drafts and respects rounds, exclusions and recent repetition", () => {
  const a = sample("Kraul"),
    b = sample("Brust");
  const source = derive([a, b, { ...a, id: "copy" }]);
  assert.deepEqual(source, derive([b, a]));
  const first = suggest(source);
  assert.ok("text" in first);
  assert.equal(first.meters, 400);
  assert.match(first.text, /BZ2, P. 15 s/);
  const second = suggest(source, [first.text]);
  assert.ok("text" in second);
  assert.deepEqual(second, suggest(source, [], first.text));
  assert.ok("error" in suggest(source, [first.text, second.text]));
});
test("Unknown equipment, stock, pool, duration, dates and zones cannot bypass checks", () => {
  const cases = Array.from({ length: 7 }, (_, i) => sample("x" + i));
  cases[0].sections[0].sets[0].equipment = "unknown";
  cases[1].sections[0].sets[0].equipment = ["board"];
  cases[2].sections[0].sets[0].requires = { poolMeters: [50] };
  cases[3].context = { durationMinutes: 61 };
  cases[4].source = { date: session.date };
  cases[5].sections[0].sets[0].zone = 3;
  cases[6].sections[0].sets[0].zone = undefined;
  assert.ok("error" in suggest(derive(cases)));
});
test("Only a matching safe task can replace a missing set", () => {
  const a = sample("A"),
    b = sample("B");
  const x = a.sections[0].sets[0],
    y = b.sections[0].sets[0];
  x.contents = y.contents = ["crawl"];
  x.equipment = ["board"];
  a.sections[0].sets.push({ ...y, task: "locker" });
  const source = derive([a, b]);
  const p = propose(
    { version: 2, entries: source.entries },
    session,
    undefined,
    800,
  );
  assert.ok("text" in p);
  assert.match(p.text, /50 m B,/);
  assert.doesNotMatch(p.text, /50 m A,/);
  y.zone = 3;
  assert.equal(Object.keys(derive([a, b]).scores).length, 1);
});
test("Proposal uses the caller's archive only, omits source and refreshes after deletion", async () => {
  const { t, coach, organizationId, groupId } = await trainingFixture();
  const id = await coach.mutation(api.schedule.saveSession, {
    groupId,
    ...session,
  });
  const other = t.withIdentity({
    subject: await t.run(async (ctx) => {
      const userId = await ctx.db.insert("users", {});
      await ctx.db.insert("memberships", {
        organizationId,
        userId,
        role: "ADMIN",
        createdAt: 1,
      });
      return userId;
    }),
  });
  await coach.mutation(api.library.changeArchive, {
    revision: 0,
    action: {
      kind: "import",
      jsonl: JSON.stringify(sample("Kraul")),
      replace: false,
    },
  });
  const query = api.schedule.proposalHistory;
  const { archive } = await coach.query(query, { groupId, id });
  assert.doesNotMatch(JSON.stringify(archive), /PRIVATE/);
  assert.ok("text" in suggest(archive));
  assert.deepEqual(
    (await other.query(query, { groupId, id })).archive.entries,
    [],
  );
  await coach.mutation(api.library.changeArchive, {
    revision: 1,
    action: { kind: "remove", id: "Kraul" },
  });
  assert.deepEqual(
    (await coach.query(query, { groupId, id })).archive.entries,
    [],
  );
});
test("New proposal skips dosage-only changes and prefers new tasks", () => {
  const a = sample("A"),
    b = sample("B"),
    c = sample("C");
  a.sections[0].sets[0].task = "Kraul";
  b.sections[0].sets[0].task = "Kraul";
  b.sections[0].sets[0].meters = 100;
  b.sections[0].sets.push({ ...b.sections[0].sets[0], task: "Brust" });
  const source = derive([a, b, c]);
  const next = suggest(source, [
    "## Andere Überschrift\n\n8 × 100 m Kraul, BZ1, P. 30 s",
  ]);
  assert.ok("text" in next);
  assert.match(next.text, /50 m C,/);
  assert.ok("error" in suggest(derive([a]), ["8 × 100 m Kraul, BZ1, P. 30 s"]));
});

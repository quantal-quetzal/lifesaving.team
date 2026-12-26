import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "./trainingFixture";
import {
  contract,
  parseBundle,
  mergeBundle,
  checkedBundle,
} from "../src/features/training/library/contract";
import { choices, estimate } from "../src/features/training/library/selection";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");
const json = read("../src/features/training/library/basis.json");
const base = parseBundle(json);
const extra = parseBundle(
  read("../../../docs/training-import/ergaenzung.json"),
);
const block = base.entries.find((e) => e.kind === "block")!;
test("v2 matches published schema and rejects malformed or contradictory data", () => {
  assert.deepEqual(
    JSON.parse(read("../../../docs/training-import/schema.v2.json")),
    JSON.parse(
      JSON.stringify(
        z.toJSONSchema(contract, { target: "draft-2020-12", reused: "ref" }),
      ),
    ),
  );
  for (const input of [
    "{",
    " ".repeat(400001),
    JSON.stringify({ ...base, version: 3 }),
    JSON.stringify({ ...base, unexpected: true }),
  ])
    assert.throws(() => parseBundle(input));
  assert.throws(() => checkedBundle([block, block]));
  const v = block.variants[0];
  for (const variants of [
    [v, v],
    [{ ...v, repetitions: 0 }],
    [{ ...v, restSeconds: 5, sendoffSeconds: 60 }],
    [{ ...v, restSeconds: undefined, sendoffSeconds: 60, swimSeconds: 61 }],
  ])
    assert.throws(() => checkedBundle([{ ...block, variants }]));
});
test("partial imports require valid links and are idempotent", () => {
  assert.throws(() => checkedBundle(extra.entries));
  const merged = mergeBundle(base, extra);
  assert.equal(merged.added, 2);
  assert.deepEqual(mergeBundle(merged.bundle, extra).bundle, merged.bundle);
  assert.deepEqual(mergeBundle(extra, base).bundle, merged.bundle);
  assert.throws(() =>
    checkedBundle(
      merged.bundle.entries.map((e) =>
        e.kind === "history"
          ? { ...e, series: [{ blockId: "warm", variantId: "missing" }] }
          : e,
      ),
    ),
  );
  assert.deepEqual(
    mergeBundle(base, { version: 2, entries: [{ ...block, title: "Neu" }] })
      .conflicts,
    [block.id],
  );
});
test("time excludes final rest and preserves unknown duration", () => {
  const v = {
    id: "v",
    origin: "manual" as const,
    repetitions: 4,
    meters: 50,
    swimSeconds: 40,
  };
  assert.deepEqual(estimate({ ...v, restSeconds: 10 }, 5), {
    meters: 200,
    seconds: 195,
  });
  assert.equal(estimate({ ...v, sendoffSeconds: 55 }, 5).seconds, 210);
  assert.equal(estimate(v, 0).seconds, null);
});
test("local preferences override defaults without bypassing hard constraints", () => {
  const ctx = {
    date: "2026-03-04",
    time: "16:00",
    activity: "Wasser" as const,
    minutes: 60,
    occupancy: "HIGH" as const,
    location: "",
  };
  const data = mergeBundle(base, extra).bundle;
  const source = {
    venues: [],
    preferences: [
      {
        slotId: "fr",
        values: {
          objectives: ["speed" as const],
          materials: ["manikin" as const],
          avoidContents: ["crawl" as const],
        },
      },
    ],
  };
  const session = { ...ctx, sourceSlot: "fr", preferredMeters: 50 };
  const rows = choices(data, session, source);
  assert.ok(!rows.some((c) => c.reasons.includes("Teilstrecke")));
  assert.ok(
    rows.some(
      (c) =>
        c.reasons.includes("Material bevorzugt") &&
        c.conflicts.some((s) => s.includes("Material fehlt")),
    ),
  );
  assert.ok(rows.some((c) => c.avoid && !c.conflicts.length));
  assert.deepEqual(
    rows,
    choices({ ...data, entries: [...data.entries].reverse() }, session, source),
  );
});
test("v1 retains legacy fields without treating unknown equipment as available", () => {
  const old = {
    ...block,
    objectives: ["Ausdauer"],
    equipment: ["Puppe", "Sondergerät"],
    method: "Dauermethode",
    contents: undefined,
    methods: undefined,
  };
  const data = parseBundle(
    JSON.stringify({
      version: 1,
      entries: [
        old,
        {
          kind: "preference",
          id: "old",
          source: block.source,
          title: "Alt",
          preferredMeters: 100,
        },
      ],
    }),
  );
  const b = data.entries[0];
  assert.ok(b.kind === "block");
  assert.deepEqual(b.equipment, ["manikin"]);
  assert.deepEqual(b.legacy?.equipment, old.equipment);
  assert.deepEqual(b.objectives, ["aerobic"]);
  assert.ok(
    choices(data, {
      activity: "Wasser",
      location: "",
      minutes: 60,
      time: "18:00",
      date: "2027-01-01",
      equipment: "Puppe",
    }).every((c) => c.conflicts.some((s) => s.includes("Sondergerät"))),
  );
  assert.throws(() =>
    checkedBundle([{ ...block, equipment: ["Puppe" as never] }]),
  );
});
test("mutations isolate libraries and protect edits and linked entries", async () => {
  const { t, coach, groupId, organizationId } = await trainingFixture();
  const action = { kind: "import" as const, json };
  const get = () => coach.query(api.library.read, { groupId });
  await assert.rejects(t.query(api.library.read, { groupId }));
  await coach.mutation(api.library.update, { groupId, revision: 0, action });
  await assert.rejects(
    coach.mutation(api.library.update, { groupId, revision: 0, action }),
    /CONFLICT/,
  );
  await coach.mutation(api.library.update, {
    groupId,
    revision: 1,
    action: { kind: "rename", id: "warm", title: "Mein Titel" },
  });
  const edited = await get();
  assert.match(edited.bundle, /Mein Titel/);
  await coach.mutation(api.library.update, { groupId, revision: 2, action });
  await assert.rejects(
    coach.mutation(api.library.update, {
      groupId,
      revision: 2,
      action: { kind: "remove", id: "warm" },
    }),
  );
  assert.deepEqual(await get(), edited);
  const other = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {});
    await ctx.db.insert("memberships", {
      organizationId,
      userId,
      role: "COACH",
      createdAt: 1,
    });
    return userId;
  });
  assert.equal(
    (
      await t
        .withIdentity({ subject: other })
        .query(api.library.read, { groupId })
    ).revision,
    0,
  );
  const second = await coach.mutation(api.training.saveGroup, {
    organizationId,
    name: "B",
  });
  assert.equal(
    (await coach.query(api.library.read, { groupId: second })).revision,
    0,
  );
  for (const [i, id] of ["standard", "warm"].entries())
    await coach.mutation(api.library.update, {
      groupId,
      revision: 2 + i,
      action: { kind: "remove", id },
    });
  assert.equal((await get()).revision, 4);
});

import { propose } from "../src/features/training/library/proposal";
import {
  checkTrainingText,
  renderTrainingText,
} from "../../../src/client/coach/markdown.ts";
test("Vorschlag mit 1900 Metern, BZ3 und offenen Zeiten", () => {
  const data = structuredClone(base);
  const template = data.entries.find((e) => e.kind === "structure")!;
  template.sections[1].blocks.push("aerob", "aerob");
  const session = {
    date: "2026-03-04",
    time: "16:00",
    activity: "Wasser" as const,
    minutes: 60,
    location: "",
  };
  const result = propose(data, session, undefined, 1900, 3);
  assert.ok("text" in result);
  assert.equal(result.unknown, true);
  assert.equal(checkTrainingText(result.text).total, 1900);
  data.entries.reverse();
  assert.deepEqual(propose(data, session, undefined, 1900, 3), result);
  for (const target of [1901, 9999])
    assert.ok("error" in propose(data, session, undefined, target));
  assert.ok(
    "error" in propose(data, { ...session, lanes: 0 }, undefined, 1900),
  );
  assert.ok(
    "error" in propose(data, { ...session, minutes: 1 }, undefined, 1900),
  );
  assert.ok("error" in propose(data, session, undefined, 1900, 8));
});
test("Interpreter trennt Abgang und Pause und lässt Freitext sicher stehen", () => {
  const text =
    "4 × 50 m Kraul, BZ3, P. 15 s\n2 × 100 m Rücken, Abgang 120 s\n\n<script>alert(1)</script>";
  const result = checkTrainingText(text);
  assert.equal(result.total, 400);
  assert.equal(result.series[0].rest, "15 s");
  assert.equal(result.series[1].sendoff, "120 s");
  assert.equal(result.series[0].zone, "3");
  assert.ok(!renderTrainingText(text).includes("<script>"));
});

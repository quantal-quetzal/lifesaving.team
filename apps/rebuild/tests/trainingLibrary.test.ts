import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { api, internal } from "../convex/_generated/api";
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
const json = read("./fixtures/basis.json");
const base = parseBundle(json);
const extra = parseBundle(read("./fixtures/ergaenzung.json"));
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
  const action = {
    kind: "import" as const,
    json: json.replaceAll("Rebuild · Beispiel 1", "Eigene Serien"),
  };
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

import { cycleContext } from "../src/features/training/library/cycleContext";
test("Vorgaben der aktiven Saison bis zur Woche begrenzen Entwürfe", async () => {
  const { coach, groupId } = await trainingFixture("ADMIN");
  const args = { groupId, startDate: "2038-01-04", endDate: "2038-01-10" };
  const save = api.training.savePlanNode;
  const season = await coach.mutation(save, {
    ...args,
    parentId: null,
    kind: "SEASON",
    maxMeters: 1800,
  });
  const macro = await coach.mutation(save, {
    ...args,
    parentId: season,
    kind: "MACRO",
    maxZone: 5,
  });
  const meso = await coach.mutation(save, {
    ...args,
    parentId: macro,
    kind: "MESO",
    maxZone: 3,
  });
  const micro = await coach.mutation(save, {
    ...args,
    parentId: meso,
    kind: "MICRO",
    maxMeters: 1000,
  });
  const read = async () =>
    (await coach.query(api.training.listPlanNodes, { groupId }))!;
  const nodes = await read();
  const cycle = cycleContext(nodes, args.startDate);
  assert.equal(cycle.maxZone, 3);
  assert.equal(cycle.maxMeters, 1000);
  assert.deepEqual(cycleContext(nodes.reverse(), args.endDate), cycle);
  assert.equal(cycleContext(nodes, "2038-01-11").maxMeters, undefined);
  const session = {
    date: args.startDate,
    time: "15:00",
    activity: "Wasser" as const,
    minutes: 60,
    location: "",
  };
  assert.ok("error" in propose(base, session, undefined, 1100, 3, cycle));
  await assert.rejects(
    coach.mutation(save, {
      ...args,
      nodeId: micro,
      parentId: meso,
      kind: "MICRO",
      maxZone: 9,
    }),
  );
  await coach.mutation(save, {
    ...args,
    nodeId: micro,
    parentId: meso,
    kind: "MICRO",
    maxMeters: null,
  });
  assert.equal(cycleContext(await read(), args.startDate).maxMeters, 1800);
  const root = nodes.find((n) => n.id === season)!;
  root.events = [
    {
      kind: "break",
      title: "Ausfall",
      date: args.startDate,
      availability: "none",
    },
  ];
  assert.ok(cycleContext(nodes, args.startDate).blocked);
  assert.ok(!cycleContext(nodes, args.endDate).blocked);
});

test("Aufbau und Materialwechsel werden in der gesamten Folge geprüft", () => {
  const data = structuredClone(base);
  for (const b of data.entries)
    if (b.kind === "block") {
      if (b.id === "technik") {
        b.equipment = ["fins"];
        b.setupSeconds = 15;
      }
      for (const v of b.variants) v.zone ??= 1;
    }
  const session = {
    date: "2027-01-04",
    time: "15:00",
    activity: "Wasser" as const,
    minutes: 60,
    location: "",
    materials: [{ id: "fins" }],
  };
  const result = propose(data, session, undefined, 1100, 3, {
    maxZone: 3,
    pace: 100,
    changeSeconds: 30,
  });
  assert.ok("text" in result);
  assert.deepEqual(
    result.factors.map((f) => [f.name, f.share]),
    [
      ["Ziele", 0.6],
      ["Organisation", 0.4],
    ],
  );
  const unknown = propose(data, session, undefined, 1100, 3, { pace: 100 });
  assert.ok("text" in unknown && unknown.unknown);
  assert.equal(result.seconds, unknown.seconds + 60);
  assert.equal(result.switches, 2);
  assert.equal(result.unknown, false);
  assert.ok(result.seconds >= 1175);
  assert.ok(
    "error" in
      propose(data, session, undefined, 1100, 3, {
        pace: 100,
        changeSeconds: 1600,
      }),
  );
  assert.ok(
    "error" in propose(data, session, undefined, 1100, 3, { maxZone: 2 }),
  );
  assert.ok(
    "error" in propose(data, session, undefined, 1100, 3, { blocked: true }),
  );
  assert.ok(
    "error" in propose(base, session, undefined, 1100, 3, { maxZone: 3 }),
  );
});

import { comparisons } from "../src/features/training/library/history";
test("Historie beeinflusst die Auswahl, ohne Plantext oder harte Grenzen zu übernehmen", () => {
  const session = {
    date: "2026-03-04",
    time: "16:00",
    activity: "Wasser" as const,
    minutes: 60,
    location: "",
  };
  const past = {
    date: "2026-02-25",
    minutes: 60,
    plan: "300 m vertraulich\n4 × 100 m Technik\n6 × 100 m Kraul, BZ3\n150 m locker",
  };
  const plans = [
    past,
    { ...past, date: session.date },
    { ...past, plan: "4x50 m oder 100 m" },
  ];
  const examples = comparisons(base, session, [], {
    before: session.date,
    plans,
  });
  assert.equal(examples.length, 1);
  assert.equal(examples[0].profile.meters, 1450);
  assert.ok(examples[0].coverage < 1);
  const first = propose(
    base,
    session,
    undefined,
    undefined,
    undefined,
    {},
    examples,
  );
  assert.ok("text" in first);
  assert.equal(first.meters, 1450);
  assert.doesNotMatch(first.text, /vertraulich/);
  const second = propose(
    base,
    session,
    undefined,
    undefined,
    undefined,
    {},
    examples,
    [first.text],
  );
  // The fixture only changes repetitions and distances within one sequence.
  assert.ok("error" in second);
  const capped = propose(
    base,
    session,
    undefined,
    undefined,
    undefined,
    { maxMeters: 900 },
    examples,
  );
  assert.ok("text" in capped && capped.meters <= 900);
  assert.deepEqual(
    comparisons(base, session, [], {
      before: session.date,
      plans: plans.reverse(),
    }),
    examples,
  );
});
test("Nur ältere Wasserpläne derselben Gruppe sind Vergleichsdaten", async () => {
  const { coach, t, groupId, organizationId } = await trainingFixture();
  const other = await coach.mutation(api.training.saveGroup, {
    organizationId,
    name: "B",
  });
  const id = await t.run(async (ctx) => {
    const session = {
      groupId,
      date: "2020-04-04",
      time: "16:00",
      activity: "Wasser" as const,
      minutes: 60,
      location: "",
      revision: 1,
      plan: "200 m locker",
    };
    await ctx.db.insert("trainingSessions", session);
    await ctx.db.insert("trainingSessions", { ...session, groupId: other });
    await ctx.db.insert("trainingSessions", { ...session, date: "2020-04-06" });
    return ctx.db.insert("trainingSessions", {
      ...session,
      date: "2020-04-05",
    });
  });
  const history = await coach.query(api.schedule.proposalHistory, {
    groupId,
    id,
  });
  assert.deepEqual(
    history.plans.map((s) => s.date),
    ["2020-04-04"],
  );
  await assert.rejects(
    coach.query(api.schedule.proposalHistory, { groupId: other, id }),
  );
  await assert.rejects(t.query(api.schedule.proposalHistory, { groupId, id }));
});

test("Historische Importe werden nach Datum, Quelle und Kontext eingeordnet", () => {
  const bundle = structuredClone(base);
  const record = {
    kind: "history" as const,
    id: "vergleich",
    title: "Vergleich",
    date: "2020-01-03",
    minutes: 60,
    source: { origin: "observed" as const, reference: "test", confidence: 0.7 },
    series: [{ blockId: "aerob", variantId: "r6d100" }],
  };
  bundle.entries.push(
    record,
    { ...record, id: "future", date: "2028-01-01" },
    {
      ...record,
      id: "unrelated",
      minutes: 15,
      source: { ...record.source, confidence: 0.2 },
    },
  );
  const examples = comparisons(
    bundle,
    { date: "2027-01-01", minutes: 60 },
    [],
    { before: "2026-01-01", plans: [] },
  );
  assert.deepEqual(
    examples.map((h) => h.origin),
    ["vergleich", "unrelated"],
  );
  assert.equal(examples[0].profile.zones[3], 600);
  assert.equal(examples[0].confidence, 0.7);
});

test("Purge removes only the old starter, protects personal entries and blocks reimport", async () => {
  const { coach, t, groupId, organizationId } = await trainingFixture();
  const own = {
    ...block,
    id: "own",
    source: { ...block.source, reference: "Training" },
  };
  const doc = await t.run(async (ctx) => {
    const member = await ctx.db
      .query("memberships")
      .filter((q) => q.eq(q.field("organizationId"), organizationId))
      .first();
    return ctx.db.insert("trainingLibraries", {
      groupId,
      coachId: member!.userId,
      revision: 7,
      slotPreferences: [],
      bundle: JSON.stringify({ ...base, entries: [...base.entries, own] }),
    });
  });
  const visible = await coach.query(api.library.read, { groupId });
  assert.deepEqual(JSON.parse(visible.bundle).entries, [own]);
  assert.deepEqual(await t.mutation(internal.library.purgeStarter, {}), {
    removed: base.entries.length,
  });
  assert.deepEqual(await t.mutation(internal.library.purgeStarter, {}), {
    removed: 0,
  });
  const saved = await t.run((ctx) => ctx.db.get(doc));
  assert.equal(saved?.revision, 8);
  assert.deepEqual(saved?.slotPreferences, []);
  assert.deepEqual(JSON.parse(saved!.bundle).entries, [own]);
  await assert.rejects(
    coach.mutation(api.library.update, {
      groupId,
      revision: 8,
      action: { kind: "import", json },
    }),
    /Beispieldaten/,
  );
});

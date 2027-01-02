import { focusLabels, keys } from "../src/features/training/catalog";
import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { profile } from "../src/features/training/load/model";
import { distribute, type WaterSlot } from "../src/features/training/load/week";
import {
  proposal,
  type Attempt,
  seriesAdvice,
  zones,
} from "../src/features/training/load/series";
import { weekPdf } from "../src/features/training/load/weekPdf";

const monday = "2027-01-11";
const slot: WaterSlot = {
  id: "a",
  activity: "Wasser",
  date: monday,
  time: "18:00",
  location: "Bad",
  minutes: 60,
  poolMeters: 25,
};
const stages = ["GLT", "ABT", "AST", "HLT"] as const;
const phases = [
  "INTRODUCTION",
  "BASE",
  "PREPARATION",
  "COMPETITION",
  "TRANSITION",
] as const;
const rates = [1600, 1900, 2800, 3600];
const output = process.env.HS_REPORT;
const priorities = keys(focusLabels);
const selections = Array.from({ length: 2 ** priorities.length }, (_, mask) =>
  priorities.filter((_, i) => mask & (1 << i)),
);
test("sprint groups across phase lengths, positions, pools and duration boundaries", () => {
  const results = [];
  for (const trainingStage of stages)
    for (const type of phases)
      for (const count of [1, 2, 4, 6])
        for (let i = 0; i < count; i++)
          for (const poolMeters of [25, 50])
            for (const minutes of [30, 44, 45, 60, 74, 75, 90, 120]) {
              const p = profile(type, i, count, {
                trainingStage,
                distanceProfile: "SPRINT",
              });
              const r = distribute(p, [{ ...slot, poolMeters, minutes }], [], {
                distanceMeters: rates[stages.indexOf(trainingStage)],
                durationMinutes: 60,
              }).sessions[0];
              const baselineZones = seriesAdvice(r).sets.map((s) => s.zone);
              for (const focuses of selections) {
                const variant = distribute(
                  p,
                  [{ ...slot, poolMeters, minutes, focuses }],
                  [],
                  {
                    distanceMeters: rates[stages.indexOf(trainingStage)],
                    durationMinutes: 60,
                  },
                ).sessions[0];
                const chosen = seriesAdvice(variant).sets;
                assert.deepEqual(
                  chosen.map((s) => s.zone),
                  baselineZones,
                );
                assert.equal(variant.meters, r.meters);
                assert.equal(chosen.length === 0, type === "TRANSITION");
                assert.ok(
                  chosen.reduce((n, set) => n + set.total!, 0) <=
                    variant.meters!,
                );
                assert.equal(proposal(variant).rows.length, chosen.length);
                if (!focuses.length)
                  assert.deepEqual(chosen, seriesAdvice(r).sets);
              }
              const trace: Attempt[] = [];
              const result = seriesAdvice(r, trace);
              assert.deepEqual(result, seriesAdvice(r));
              const { sets } = result;
              if (sets.length) assert.deepEqual(trace.at(-1)?.sets, sets);
              sets.sort((a, b) => Number(!!b.sprint) - Number(!!a.sprint));
              const pdf = proposal(r);
              const key = [
                trainingStage,
                type,
                i + 1,
                count,
                poolMeters,
                minutes,
              ].join("/");
              assert.deepEqual(pdf, proposal(r), key);
              assert.equal(pdf.rows.length, sets.length, key);
              assert.ok(
                sets.length <= (minutes < 45 ? 1 : minutes < 75 ? 2 : 3),
                key,
              );
              assert.equal(sets.length === 0, type === "TRANSITION", key);
              if (sets.some((s) => s.sprint))
                assert.match(pdf.rows[0].detail, /BZ 8$/, key);
              if (
                type === "INTRODUCTION" ||
                (type === "BASE" && count > 1 && i === count - 1)
              )
                assert.ok(
                  sets.every((s) => s.zone <= 3 || s.zone === 8),
                  key,
                );
              let sum = 0;
              for (const [j, s] of sets.entries()) {
                const bounds = zones[trainingStage][s.zone]!;
                const work = s.sprint?.fast ?? s.length!;
                assert.ok(s.reps! <= 5 || s.reps! % 2 === 0, key);
                assert.ok(
                  work >= bounds.distance[0] && work <= bounds.distance[1],
                  key,
                );
                assert.equal(s.length! % poolMeters, 0, key);
                assert.equal(s.total, s.length! * s.reps!, key);
                assert.ok(s.total! <= (s.cap ?? Infinity), key);
                assert.ok(pdf.rows[j].detail.endsWith("BZ " + s.zone), key);
                if (s.reps === 1) {
                  assert.ok(s.zone <= 2, key);
                  assert.doesNotMatch(pdf.rows[j].detail, /P\./, key);
                }
                if (s.zone === 5) assert.ok(s.total! >= 200, key);
                sum += s.total!;
              }
              assert.ok(sum <= r.meters!, key);
              if (output) results.push({ key, label: r.label, ...pdf });
            }
  if (output) writeFileSync(output + ".json", JSON.stringify(results));
});
test("weekly PDFs for every stage and phase", async () => {
  for (const trainingStage of stages)
    for (const type of phases) {
      const p = profile(type, 0, 4, {
        trainingStage,
        distanceProfile: "SPRINT",
      });
      const slots = [45, 60, 90, 75, 120, 44].map((minutes, i) => ({
        ...slot,
        id: String(i),
        date: "2027-01-" + (11 + i),
        minutes,
        objective: [
          undefined,
          "Schnelligkeit",
          undefined,
          "Technik",
          undefined,
          undefined,
        ][i],
      }));
      const w = distribute(p, slots, [], {
        distanceMeters: rates[stages.indexOf(trainingStage)],
        durationMinutes: 60,
      });
      const bytes = await weekPdf(trainingStage, monday, w, false);
      assert.equal(Buffer.from(bytes.slice(0, 5)).toString(), "%PDF-");
      if (output)
        writeFileSync(
          output + "-" + trainingStage + "-" + type + ".pdf",
          bytes,
        );
    }
});
test("race protection, manual targets and coaching cues across stages", () => {
  for (const trainingStage of stages)
    for (const type of phases)
      for (const index of [0, 1, 2, 3])
        for (const offset of [-1, 0, 1, 2, 4]) {
          const p = profile(type, index, 4, {
            trainingStage,
            distanceProfile: "SPRINT",
          });
          const date = new Date(Date.parse(monday) + offset * 86400000)
            .toISOString()
            .slice(0, 10);
          const race = { kind: "B" as const, date, title: "Test" };
          const r = distribute(p, [{ ...slot, goalMeters: 1500 }], [race])
            .sessions[0];
          assert.equal(r.meters, 1500);
          const { sets } = seriesAdvice(r);
          assert.ok(sets.length <= 1);
          for (const s of sets) {
            assert.ok(
              s.zone <= 5 || (s.zone === 8 && offset >= 2 && s.reps! <= 4),
            );
            if (offset < 2) assert.ok(s.zone <= 3);
          }
          const tech = distribute(
            p,
            [
              {
                ...slot,
                objective: "Technik locker SA Sprint",
                goalMeters: 1500,
              },
            ],
            [],
          ).sessions[0];
          assert.deepEqual(
            seriesAdvice(tech),
            seriesAdvice(
              distribute(p, [{ ...slot, goalMeters: 1500 }], []).sessions[0],
            ),
          );
        }
});

test("weekly moves never increase fast metres across pool lengths and stage limits", () => {
  const moved = new Set<number>();
  for (const trainingStage of stages)
    for (const index of [0, 2])
      for (const poolMeters of [25, 50])
        for (const otherPool of [25, 50])
          for (const minutes of [45, 60, 74]) {
            const p = profile("BASE", index, 4, {
              trainingStage,
              distanceProfile: "SPRINT",
            });
            const run = (focuses: WaterSlot["focuses"]) =>
              distribute(
                p,
                [
                  { ...slot, poolMeters, minutes, focuses },
                  {
                    ...slot,
                    id: "b",
                    date: "2027-01-15",
                    poolMeters: otherPool,
                    minutes: 90,
                  },
                ],
                [],
                {
                  distanceMeters: rates[stages.indexOf(trainingStage)],
                  durationMinutes: 60,
                },
              ).sessions;
            const before = run([]);
            const after = run([index === 0 ? "S" : "SA"]);
            const sets = (sessions: typeof before) =>
              sessions.flatMap((r) => seriesAdvice(r).sets);
            for (const zone of [7, 8]) {
              const fast = (sessions: typeof before) =>
                sets(sessions)
                  .filter((s) => s.zone === zone)
                  .map((s) => s.fastMeters);
              assert.equal(fast(before).length, fast(after).length);
              assert.ok((fast(after)[0] ?? 0) <= (fast(before)[0] ?? 0));
            }
            assert.deepEqual(
              after.map((r) => r.meters),
              before.map((r) => r.meters),
            );
            for (const r of after) {
              if (r.shift?.incoming) moved.add(r.shift.incoming);
              const proposals = seriesAdvice(r).sets;
              assert.ok(
                proposals.reduce((n, s) => n + s.total!, 0) <= r.meters!,
              );
              assert.ok(
                proposals.every((s) => s.length! % r.slot.poolMeters! === 0),
              );
            }
          }
  assert.deepEqual([...moved].sort(), [7, 8]);
});

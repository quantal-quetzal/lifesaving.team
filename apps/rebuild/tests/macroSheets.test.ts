import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { macroSheets } from "../src/features/training/load/macroSheets";
import { appendMacroSheets } from "../src/features/training/load/macroPdf";
import type { PlanNode } from "../src/features/training/planningModel";
import type { Slot } from "../src/features/training/weekModel";
import { offsetDate } from "../src/features/training/weekModel";
const date = (i: number) => offsetDate("2027-01-04", i * 7);
const season = {
  id: "season",
  kind: "SEASON",
  trainingStage: "ABT",
  distanceProfile: "SPRINT",
  startDate: date(0),
  endDate: offsetDate(date(10), -1),
  events: [
    {
      kind: "camp",
      date: date(2),
      endDate: offsetDate(date(3), 3),
      title: "Trainingslager",
    },
    {
      kind: "holidays",
      date: date(8),
      endDate: offsetDate(date(9), 6),
      title: "Ferien",
    },
  ],
  highlights: [{ date: offsetDate(date(9), 5), title: "Landesmeisterschaft" }],
} as PlanNode;
const macro = {
  ...season,
  id: "macro",
  parentId: season.id,
  kind: "MACRO",
} as PlanNode;
const nodes = [
  season,
  macro,
  ...(["INTRODUCTION", "BASE", "PREPARATION", "COMPETITION"] as const).map(
    (mesocycleType, i) =>
      ({
        id: String(i),
        parentId: macro.id,
        kind: "MESO",
        mesocycleType,
        startDate: date([0, 2, 6, 9][i]),
        endDate: offsetDate(date([2, 6, 9, 10][i]), -1),
      }) as PlanNode,
  ),
];
const slots = [45, 60, 90].map(
  (minutes, i) =>
    ({
      minutes,
      weekday: [3, 5, 6][i],
      activity: "Wasser",
      location: "Bad",
      time: "18:00",
      id: String(i),
      poolMeters: 25,
      focuses: i === 1 ? ["S"] : i === 2 ? ["A", "KA"] : [],
    }) as Slot,
);
const template = {
  slots,
  referenceVolume: { distanceMeters: 1900, durationMinutes: 60 },
};
test("macro worksheet includes every week, normal slots, phase changes and race taper", async () => {
  const sheets = macroSheets(season, nodes, macro, {
    ...template,
    weeks: {
      [date(0)]: slots.map((s, i) => ({
        ...s,
        date: offsetDate(date(0), s.weekday - 1),
        hasPlan: i === 1,
      })),
    },
  });
  assert.equal(sheets.length, 1);
  const [sheet] = sheets;
  assert.equal(sheet.weeks.length, 10);
  assert.equal(sheet.weeks[2].p?.type, "BASE");
  assert.equal(sheet.weeks[0].sessions.length, 3);
  assert.equal(sheet.weeks[9].sessions[0].params.sprint?.reps, 4);
  assert.equal(sheet.weeks[9].sessions[1].params.pattern, "recovery");
  const pdf = await PDFDocument.create();
  await appendMacroSheets(pdf, "Beispielgruppe", sheets);
  const bytes = await pdf.save();
  if (process.env.MACRO_PDF) writeFileSync(process.env.MACRO_PDF, bytes);
  assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
});
test("fit six mixed sessions per page, split at phase boundaries and keep blocked weeks", () => {
  const extended = { ...macro, endDate: offsetDate(date(12), -1) };
  const sheets = macroSheets(
    {
      ...season,
      events: [
        {
          kind: "break",
          title: "",
          date: date(1),
          endDate: offsetDate(date(1), 6),
          availability: "none",
        },
      ],
    },
    nodes,
    extended,
    {
      slots: slots.concat(
        slots.map((s) => ({ ...s, time: "15:00", id: "x" + s.id })),
      ),
    },
  );
  assert.deepEqual(
    sheets.map((s) => [s.weeks.length, s.offset]),
    [
      [6, 0],
      [6, 0],
    ],
  );
  assert.equal(sheets[0].times.length, 6);
  assert.equal(sheets[0].weeks[1].sessions.length, 0);
  assert.equal(sheets[1].weeks[0].date, date(6));
});
test("fixed weekday rows survive a closure and an alternate week without reference", async () => {
  const [sheet] = macroSheets(
    {
      ...season,
      events: [
        {
          kind: "pool",
          title: "",
          date: offsetDate(date(0), 2),
          availability: "none",
        },
        {
          kind: "camp",
          date: date(1),
          endDate: offsetDate(date(1), 6),
          title: "",
          week: [{ ...slots[0], weekday: 2 }],
        },
      ],
    },
    nodes,
    macro,
    { slots },
  );
  assert.deepEqual(sheet.times, ["1 18:00", "2 18:00", "4 18:00", "5 18:00"]);
  assert.equal(sheet.weeks[0].byTime.has("2 18:00"), false);
  assert.equal(sheet.weeks[0].byTime.get("4 18:00")?.slot.minutes, 60);
  assert.equal(sheet.weeks[1].sessions.length, 1);
  assert.equal(sheet.weeks[1].sessions[0].meters, undefined);
  const doc = await PDFDocument.create();
  await appendMacroSheets(doc, "Beispielgruppe", [sheet]);
  assert.equal(doc.getPageCount(), 1);
});
test("five weeks with seven long sessions fit on one page", async () => {
  const packed = macroSheets(
    season,
    nodes,
    { ...macro, endDate: offsetDate(date(5), -1) },
    {
      ...template,
      slots: Array.from({ length: 7 }, (_, i) => ({
        ...slots[2],
        id: String(i),
        weekday: i + 1,
      })),
    },
  );
  assert.deepEqual(
    packed.map((s) => s.times.length),
    [7],
  );
  assert.equal(new Set(packed.flatMap((s) => s.times)).size, 7);
  const doc = await PDFDocument.create();
  await appendMacroSheets(doc, "Beispielgruppe", packed);
  if (process.env.MACRO_SHORT_PDF)
    writeFileSync(process.env.MACRO_SHORT_PDF, await doc.save());
  assert.equal(doc.getPageCount(), 1);
});

test("individual weeks including an empty week take precedence over normal sessions in the printout", () => {
  const date0 = date(0);
  const [sheet] = macroSheets(season, nodes, macro, {
    ...template,
    weeks: {
      [date0]: [
        { ...slots[1], date: date0, goalMeters: 1400, focuses: ["A", "KA"] },
      ],
      [date(1)]: [],
    },
  });
  assert.equal(sheet.weeks[0].sessions.length, 1);
  assert.equal(sheet.weeks[0].sessions[0].meters, 1400);
  assert.deepEqual(sheet.weeks[0].sessions[0].slot.focuses, ["A", "KA"]);
  assert.equal(sheet.weeks[1].sessions.length, 0);
  assert.equal(sheet.weeks[2].sessions.length, 3);
});

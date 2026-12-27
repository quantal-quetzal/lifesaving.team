import { z } from "zod";
import { keys, objectives, contents, methods, materials } from "../catalog";
const label = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\r\n]+$/);
const seconds = z.int().min(0).max(3600);
const occupancy = z.enum(["LOW", "MEDIUM", "HIGH"]);
const pool = z.literal([25, 50]);
const unique = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .min(1)
    .refine((xs) => new Set(xs).size === xs.length, "Duplicate value");

export const SwimSet = z
  .strictObject({
    task: label,
    repetitions: z.int().min(1).max(200),
    meters: z.number().positive().max(10000).multipleOf(0.5),
    equipment: z.union([
      z.tuple([]),
      unique(z.enum(keys(materials))),
      z.literal("unknown"),
    ]),
    objectives: unique(z.enum(keys(objectives))).optional(),
    contents: unique(z.enum(keys(contents))).optional(),
    methods: unique(z.enum(keys(methods))).optional(),
    zone: z.int().min(1).max(8).optional(),
    restSeconds: seconds.optional(),
    sendoffSeconds: seconds.min(1).optional(),
    swimSeconds: seconds.min(1).optional(),
    setupSeconds: seconds.optional(),
    requires: z
      .strictObject({
        poolMeters: unique(pool).optional(),
        occupancy: unique(occupancy).optional(),
      })
      .optional(),
    parts: z
      .array(
        z.strictObject({
          meters: z.number().positive().multipleOf(0.5),
          task: label,
        }),
      )
      .min(2)
      .optional(),
  })
  .superRefine((s, ctx) => {
    const fail = (field: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [field], message });
    if (s.restSeconds !== undefined && s.sendoffSeconds !== undefined)
      fail("sendoffSeconds", "Choose rest or send-off");
    if (
      s.repetitions === 1 &&
      (s.restSeconds !== undefined || s.sendoffSeconds !== undefined)
    )
      fail("repetitions", "Intervals require at least two repetitions");
    if (
      s.sendoffSeconds !== undefined &&
      s.swimSeconds !== undefined &&
      s.swimSeconds > s.sendoffSeconds
    )
      fail("swimSeconds", "Swim exceeds send-off");
    if (s.parts && s.parts.reduce((n, p) => n + p.meters, 0) !== s.meters)
      fail("parts", "Parts must sum to one repetition");
  });

export const SessionImport = z
  .strictObject({
    version: z.literal(2),
    id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/),
    title: label.optional(),
    context: z
      .strictObject({
        durationMinutes: z.int().min(1).max(1440).optional(),
        poolMeters: pool.optional(),
        occupancy: occupancy.optional(),
        lanes: z.int().positive().optional(),
        participants: z.int().positive().optional(),
        ageMin: z.int().nonnegative().optional(),
        ageMax: z.int().nonnegative().optional(),
        level: z
          .enum([
            "beginner",
            "intermediate",
            "advanced",
            "competitive",
            "elite",
          ])
          .optional(),
        sport: z.enum(["swimming", "lifesaving", "mixed"]).optional(),
      })
      .refine(
        (c) =>
          c.ageMin === undefined ||
          c.ageMax === undefined ||
          c.ageMin <= c.ageMax,
        "Invalid age range",
      )
      .optional(),
    sections: z
      .array(
        z.strictObject({
          name: label,
          rounds: z.int().min(1).max(30).optional(),
          sets: z.array(SwimSet).min(1),
        }),
      )
      .min(1),
    declaredMeters: z.number().positive().optional(),
    source: z
      .strictObject({
        reference: label.optional(),
        date: z.iso.date().optional(),
        originalText: z.string().optional(),
      })
      .optional(),
  })
  .superRefine((s, ctx) => {
    if (s.declaredMeters !== undefined && s.declaredMeters !== totalMeters(s))
      ctx.addIssue({
        code: "custom",
        path: ["declaredMeters"],
        message: "Declared distance differs from sets",
      });
  });

export type ImportedSession = z.infer<typeof SessionImport>;
export function totalMeters(s: {
  sections: {
    rounds?: number;
    sets: { meters: number; repetitions: number }[];
  }[];
}) {
  return s.sections.reduce(
    (sum, section) =>
      sum +
      (section.rounds ?? 1) *
        section.sets.reduce((n, set) => n + set.repetitions * set.meters, 0),
    0,
  );
}
export const archiveBytes = 4 * 1024 * 1024;
const encoder = new TextEncoder();
export function checkSize(bytes: number, count: number) {
  if (bytes > archiveBytes || count > 2000)
    throw Error("Maximal 2.000 Einheiten und 4 MiB pro Archiv.");
}
export function parseJsonl(input: string): ImportedSession[] {
  const rows = input.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (rows.at(-1) === "") rows.pop();
  if (!rows.length) throw Error("Die Datei ist leer.");
  checkSize(encoder.encode(input).length, rows.length);
  const seen = new Set<string>();
  return rows.map((line, i) => {
    const fail = (reason: string): never => {
      throw Error("Zeile " + (i + 1) + " · " + reason);
    };
    if (encoder.encode(line).length > 131072)
      fail("Einheit größer als 128 KiB.");
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      return fail("Ungültiges JSON. Eine Einheit pro Zeile.");
    }
    const result = SessionImport.safeParse(value);
    if (!result.success) {
      const issue = result.error.issues[0];
      if (issue.path[0] === "version")
        return fail("Bitte das JSONL-Format v2 verwenden.");
      if (issue.path[0] === "declaredMeters")
        return fail("Gesamtstrecke stimmt nicht mit den Serien überein.");
      return fail(
        (issue.path.join(".") || "Einheit") + " fehlt oder ist ungültig.",
      );
    }
    const s = result.data;
    if (seen.has(s.id)) return fail("Doppelte ID " + s.id);
    seen.add(s.id);
    return s;
  });
}

export function previewImport(
  existing: { externalId: string; json: string }[],
  sessions: ImportedSession[],
) {
  const stored = new Map(existing.map((row) => [row.externalId, row.json]));
  const rows = sessions.map((session) => {
    const json = JSON.stringify(session);
    const previous = stored.get(session.id);
    const status =
      previous === undefined ? "new" : previous === json ? "same" : "changed";
    return { session, json, status, previous };
  });
  return {
    rows,
    added: rows.filter((r) => r.status === "new").length,
    changed: rows.filter((r) => r.status === "changed").length,
    same: rows.filter((r) => r.status === "same").length,
  };
}

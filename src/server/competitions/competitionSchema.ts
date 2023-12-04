import { z } from "zod";

const teilnahmegebuehrFlatrateSchema = z.object({
  typ: z.literal("pauschalgebuehr"),
  pauschalgebuehr: z.number(),
});

const teilnahmegebuehrPerTeilnehmerSchema = z.object({
  typ: z.literal("gebuehrProTeilnehmer"),
  grundentgelt: z.number().optional(),
  gebuehrProTeilnehmer: z.number(),
  maxTeilnahmegebuehr: z.number().optional(),
});

const teilnahmegebuehrPerStartSchema = z.object({
  typ: z.literal("gebuehrProStart"),
  grundentgelt: z.number().optional(),
  gebuehrProStart: z.number(),
  maxTeilnahmegebuehr: z.number().optional(),
});

const teilnahmegebuehrSchema = z.union([
  teilnahmegebuehrFlatrateSchema,
  teilnahmegebuehrPerTeilnehmerSchema,
  teilnahmegebuehrPerStartSchema,
]);

const disziplinSchema = z.object({
  id: z.number(), // Assuming each discipline has a unique ID
  strecke: z.string(),
  name: z.string(),
  beschreibung: z.string().optional(),
});

const disziplinReferenzSchema = z.object({
  disziplinId: z.number(), // Reference to the discipline by ID
  pflichtzeitMs: z.number().optional(), // Mandatory time for the discipline reference
});

const wertungsklasseSchema = z.object({
  id: z.number(),
  name: z.string(),
  geschlechtergetrennt: z.enum(["m/w", "mixed", "nicht getrennt"]),
  minAnzahlStarts: z.number(),
  maxAnzahlStarts: z.number(),
  disziplinen: z.array(disziplinReferenzSchema), // Array of discipline references
});

const abschnittSchema = z.object({
  datum: z.date(),
  einlass: z.string(),
  kampfrichterbesprechung: z.string(),
  mannschaftsführerbesprechung: z.string(),
  beginn: z.string(),
});

const wettkampfSchema = z.object({
  uuid: z.string(),
  name: z.string(),
  ausrichter: z.string(),
  ort: z.string(),
  startDatum: z.date(),
  endeDatum: z.date(),
  meldeschluss: z.date(),
  wertungsklassen: z.array(wertungsklasseSchema),
  disziplinen: z.array(disziplinSchema), // All available disciplines
  abschnitte: z.array(abschnittSchema),
  teilnahmegebuehr: teilnahmegebuehrSchema.optional(),
});

export type Wettkampf = z.infer<typeof wettkampfSchema>;

const validateDisziplinReferences = (wettkampf: Wettkampf): boolean => {
  const disziplinIds = new Set(wettkampf.disziplinen.map((d) => d.id));

  return wettkampf.wertungsklassen.every((wertungsklasse) =>
    wertungsklasse.disziplinen.every((dRef) =>
      disziplinIds.has(dRef.disziplinId)
    )
  );
};

export const parseWettkampfData = (data: unknown): Wettkampf => {
  const parsedWettkampf = wettkampfSchema.parse(data);
  if (!validateDisziplinReferences(parsedWettkampf)) {
    throw new Error(
      "Referenced discipline IDs do not match any existing disciplines."
    );
  }
  return parsedWettkampf;
};

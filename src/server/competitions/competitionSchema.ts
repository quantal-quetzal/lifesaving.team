import { z } from "zod";

const bankverbindungSchema = z.object({
  kontoinhaber: z.string(),
  iban: z.string(),
});

const teilnahmegebuehrPauschalSchema = z.object({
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
  teilnahmegebuehrPauschalSchema,
  teilnahmegebuehrPerTeilnehmerSchema,
  teilnahmegebuehrPerStartSchema,
]);

const kampfrichterAnzahlSchema = z.object({
  helfer: z.number().optional(),
  f1: z.number().optional(),
  e1: z.number().optional(),
  d1: z.number().optional(),
  e3: z.number().optional(),
  d3: z.number().optional(),
  e4: z.number().optional(),
  d4: z.number().optional(),
  e5: z.number().optional(),
  d5: z.number().optional(),
});

const kampfrichterPauschalSchema = z.object({
  typ: z.literal("pauschal"),
  anzahl: kampfrichterAnzahlSchema,
});

const kampfrichterProTeilnehmerSchema = z.object({
  typ: z.literal("proTeilnehmer"),
  pro: z.number(),
  anzahl: kampfrichterAnzahlSchema,
});

const kampfrichterSchema = z.array(
  kampfrichterPauschalSchema.or(kampfrichterProTeilnehmerSchema),
);

const disziplinSchema = z.object({
  id: z.string(), // Assuming each discipline has a unique ID
  strecke: z.string(),
  name: z.string(),
  beschreibung: z.string().optional(),
});

const disziplinReferenzSchema = z.object({
  disziplinId: z.string(), // Reference to the discipline by ID
  pflichtzeitMs: z.number().optional(), // Mandatory time for the discipline reference
});

const wertungsklasseSchema = z.object({
  id: z.string(),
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

const ausrichterSchema = z.object({
  name: z.string(),
  ansprechpartner: z.object({
    name: z.string(),
    email: z.string(),
    tel: z.string(),
  }),
});

const veranstalterSchema = z.object({
  name: z.string(),
  ansprechpartner: z.object({
    name: z.string(),
    email: z.string(),
    tel: z.string(),
  }),
});

const veranstaltungsortSchema = z.object({
  name: z.string(),
  adressZeile1: z.string().optional(),
  adressZeile2: z.string().optional(),
  plz: z.string().optional(),
  ort: z.string().optional(),
});

const meldungSchema = z.object({
  meldeschluss: z.date(),
  email: z.string(),
});

const pflichtzeitenSchema = z.object({
  nachweisVon: z.date(),
  nachweisBis: z.date().optional(),
  bahnlänge: z.enum(["Freiwasser", "25m", "50m"]).optional(),
});

const wettkampfSchema = z.object({
  uuid: z.string(),
  name: z.string(),
  website: z.string().optional(),
  meldung: meldungSchema,
  ausrichter: ausrichterSchema.optional(),
  veranstalter: veranstalterSchema,
  veranstaltungsort: veranstaltungsortSchema.optional(),
  startDatum: z.date(),
  endeDatum: z.date().optional(),
  bahnlaenge: z.enum(["Freiwasser", "16.66m", "20m", "25m", "33.33m", "50m"]),
  zeitmessung: z.enum(["Handzeit", "Automatisch", "Halbautomatisch"]),
  pflichtzeiten: pflichtzeitenSchema.optional(),
  wertungsklassen: z.array(wertungsklasseSchema),
  disziplinen: z.array(disziplinSchema), // All available disciplines
  abschnitte: z.array(abschnittSchema),
  teilnahmegebuehr: teilnahmegebuehrSchema.optional(),
  bankverbindung: bankverbindungSchema.optional(),
  kampfrichter: kampfrichterSchema.optional(),
});

export type Wettkampf = z.infer<typeof wettkampfSchema>;

const validateDisziplinReferences = (wettkampf: Wettkampf): boolean => {
  const disziplinIds = new Set(wettkampf.disziplinen.map((d) => d.id));

  return wettkampf.wertungsklassen.every((wertungsklasse) =>
    wertungsklasse.disziplinen.every((dRef) =>
      disziplinIds.has(dRef.disziplinId),
    ),
  );
};

export const parseWettkampfData = (data: unknown): Wettkampf => {
  const parsedWettkampf = wettkampfSchema.parse(data);
  if (!validateDisziplinReferences(parsedWettkampf)) {
    throw new Error(
      "Referenced discipline IDs do not match any existing disciplines.",
    );
  }
  return parsedWettkampf;
};

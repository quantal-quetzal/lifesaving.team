import { z } from "zod";

const bankverbindungSchema = z.object({
  info: z.string().nullish(),
  kontoinhaber: z.string(),
  iban: z.string(),
});

const teilnahmegebuehrSchema = z.object({
  info: z.string().nullish(),
  typ: z.enum(["gebuehrProTeilnehmer", "gebuehrProStart"]),
  grundgebuehr: z.number().nullish(),
  gebuehr: z.number(),
  maxTeilnahmegebuehr: z.number().nullish(),
});

export const volunteerAnzahlSchema = z.object({
  qualifikation: z.enum([
    "helfer",
    "kampfrichter_beliebig",
    "kampfrichter_f1",
    "kampfrichter_e1",
    "kampfrichter_d1",
    "kampfrichter_e3",
    "kampfrichter_d3",
  ]),
  min: z.number().nullish(),
  grundanzahl_pauschal: z.number(),
  zusaetzlichJeAnzahlTeilnehmer: z.number(),
});

const volunteerSchema = z.object({
  info: z.string().nullish(),
  anzahl: z.array(volunteerAnzahlSchema),
});

export const abfrageSchema = z.object({
  id: z.string(),
  abfrage: z.string(),
  info: z.string(),
  type: z.enum(["text", "number", "boolean"]),
});

const abfragenSchema = z.object({
  abfragen: z.array(abfrageSchema),
});

export const disziplinSchema = z.object({
  id: z.string(), // Assuming each discipline has a unique ID
  strecke: z.string().nullish(),
  name: z.string(),
  beschreibung: z.string().nullish(),
});

const disziplinReferenzSchema = z.object({
  disziplinId: z.string(), // Reference to the discipline by ID
  pflichtzeitMs: z.number().nullish(), // Mandatory time for the discipline reference
});

export const wertungsklasseSchema = z.object({
  id: z.string(),
  name: z.string(),
  geschlechtergetrennt: z.enum(["m/w", "mixed", "nicht getrennt"]),
  anzahlStarts: z
    .object({
      min: z.number().positive(),
      max: z.number().positive(),
    })
    .nullish(),
  form: z.enum(["Mehrkampf", "Disziplinenwertung", "andere"]),
  anzahlGewerteteStartsImMehrkampf: z.number().nullish(),
  disziplinen: z.array(disziplinReferenzSchema), // Array of discipline references
  juensterGeburtsjahrgang: z.number().nullish(),
  aeltesterGeburtsjahrgang: z.number().nullish(),
});

export const wertungsklassenSchema = z.object({
  info: z.string().nullish(),
  wertungsklassen: z.array(wertungsklasseSchema).nullish(),
});

export const abschnittSchema = z.object({
  datum: z.coerce.date().nullish(),
  // Local time in military format (e.g., 900 for 9:00 AM, 1330 for 1:30 PM)
  einlass: z.number().nullish(),
  // Local time in military format (e.g., 900 for 9:00 AM, 1330 for 1:30 PM)
  kampfrichterbesprechung: z.number().nullish(),
  // Local time in military format (e.g., 900 for 9:00 AM, 1330 for 1:30 PM)
  teammanagerbesprechung: z.number().nullish(),
  // Local time in military format (e.g., 900 for 9:00 AM, 1330 for 1:30 PM)
  beginn: z.number().nullish(),
});

export const abschnitteSchema = z.object({
  info: z.string().nullish(),
  abschnitte: z.array(abschnittSchema).nullish(),
});

const ausrichterSchema = z.object({
  info: z.string().nullish(),
  name: z.string(),
  ansprechpartner: z.object({
    name: z.string(),
    email: z.string(),
    tel: z.string(),
  }),
});

const veranstalterSchema = z.object({
  info: z.string().nullish(),
  name: z.string(),
  ansprechpartner: z.object({
    name: z.string(),
    email: z.string(),
    tel: z.string(),
  }),
});

const veranstaltungsortSchema = z.object({
  info: z.string().nullish(),
  name: z.string(),
  adressZeile1: z.string().nullish(),
  adressZeile2: z.string().nullish(),
  plz: z.string().nullish(),
  ort: z.string().nullish(),
});

const meldungSchema = z.object({
  info: z.string().nullish(),
  meldeschluss: z.coerce.date(),
  email: z.string(),
});

const pflichtzeitenSchema = z.object({
  info: z.string().nullish(),
  nachweisVon: z.coerce.date(),
  nachweisBis: z.coerce.date().nullish(),
  bahnlänge: z.enum(["Freiwasser", "25m", "50m"]).nullish(),
});

const metaSchema = z.object({
  schema: z.literal("lifesaving-meet"),
  schemaVersion: z.literal("1"),
  software: z.string().nullish(),
  createdAt: z.coerce.date().nullish(),
  updatedAt: z.coerce.date().nullish(),
  authorName: z.string().nullish(),
  authorEmail: z.string().nullish(),
});

export const wettkampfSchema = z.object({
  uid: z.string(),
  version: z.string(),
  name: z.string(),
  info: z.string().nullish(),
  website: z.string().nullish(),
  meldung: meldungSchema.nullish(),
  ausrichter: ausrichterSchema.nullish(),
  veranstalter: veranstalterSchema.nullish(),
  veranstaltungsort: veranstaltungsortSchema.nullish(),
  startDatum: z.coerce.date(),
  endeDatum: z.coerce.date().nullish(),
  bahnlaenge: z
    .enum(["Freiwasser", "16.66m", "20m", "25m", "33.33m", "50m", "andere"])
    .nullish(),
  zeitmessung: z.enum(["Handzeit", "Automatisch", "Halbautomatisch"]).nullish(),
  typ: z.enum(["Einzel", "Staffel", "sonstiger"]).nullish(),
  pflichtzeiten: pflichtzeitenSchema.nullish(),
  wertungsklassen: wertungsklassenSchema.nullish(),
  disziplinen: z.array(disziplinSchema).nullish(), // All available disciplines
  abschnitte: abschnitteSchema.nullish(),
  teilnahmegebuehr: teilnahmegebuehrSchema.nullish(),
  bankverbindung: bankverbindungSchema.nullish(),
  volunteers: volunteerSchema.nullish(),
  abfragen: abfragenSchema.nullish(),
  meta: metaSchema.nullish(),
});

export type Wettkampf = z.infer<typeof wettkampfSchema>;

const validateDisziplinReferences = (wettkampf: Wettkampf): boolean => {
  if (!wettkampf.wertungsklassen) return true;

  const disziplinIds = new Set(wettkampf.disziplinen?.map((d) => d.id));

  return (
    wettkampf.wertungsklassen.wertungsklassen?.every((wertungsklasse) =>
      wertungsklasse.disziplinen.every((dRef) =>
        disziplinIds.has(dRef.disziplinId),
      ),
    ) ?? false
  );
};

export const validateWettkampfData = (wettkampf: Wettkampf): boolean => {
  const validDisziplinReferences = validateDisziplinReferences(wettkampf);

  return validDisziplinReferences;
};

export const parseWettkampfData = (data: unknown): Wettkampf => {
  const parsedWettkampf = wettkampfSchema.parse(data);
  if (!validateWettkampfData(parsedWettkampf)) {
    throw new Error(
      "Referenced discipline IDs do not match any existing disciplines.",
    );
  }
  return parsedWettkampf;
};

export const requiredVolunteersCount = ({
  volunteers,
  anzahlTeilnehmer,
}: {
  volunteers: Wettkampf["volunteers"];
  anzahlTeilnehmer: number;
}) => {
  const response: {
    qualification: z.infer<typeof volunteerAnzahlSchema>["qualifikation"];
    requiredVolunteersCount: number;
  }[] = [];

  for (const req of volunteers?.anzahl ?? []) {
    const calc =
      req.grundanzahl_pauschal +
      (!!req.zusaetzlichJeAnzahlTeilnehmer
        ? Math.ceil(anzahlTeilnehmer / req.zusaetzlichJeAnzahlTeilnehmer)
        : 0);
    response.push({
      qualification: req.qualifikation,
      requiredVolunteersCount: Math.max(
        calc,
        req.min ?? Number.MIN_SAFE_INTEGER,
      ),
    });
  }

  return response;
};

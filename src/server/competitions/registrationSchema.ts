import { z } from "zod";

const disziplinRegistrierungSchema = z.object({
  disziplinId: z
    .string({ message: "Disziplin muss angegeben werden." })
    .min(1, "Disziplin muss angegeben werden."),
  disziplinName: z.string().optional(), // Optional and only for better readability
  meldezeitMs: z.number().optional(),
});

const personSchema = z.object({
  vorname: z
    .string({ message: "Vorname muss angegeben werden." })
    .min(1, "Vorname muss angegeben werden."),
  nachname: z
    .string({ message: "Nachname muss angegeben werden." })
    .min(1, "Nachname muss angegeben werden."),
  geburtsjahrgang: z
    .number()
    .min(1900, "Ungültiges Geburtsjahr.")
    .max(2100, "Ungültiges Geburtsjahr."),
  geschlecht: z.enum(["weiblich", "männlich", "divers"], {
    errorMap: () => ({ message: "Ungültiges Geschlecht." }),
  }),
});

const starterSchema = z.object({
  person: personSchema,
  wertungsklasseId: z
    .string({ message: "Altersklasse muss angegeben werden." })
    .min(1, "Altersklasse muss angegeben werden."),
  disziplinen: z.array(disziplinRegistrierungSchema),
  mehrkampfMeldepunkte: z.number().optional(),
});

const staffelSchema = z.object({
  name: z
    .string({ message: "Staffelname muss angegeben werden." })
    .min(1, "Staffelname muss angegeben werden."),
  personen: z.array(personSchema),
  wertungsklasseId: z
    .string({ message: "Altersklasse muss angegeben werden." })
    .min(1, "Altersklasse muss angegeben werden."),
  disziplinen: z.array(disziplinRegistrierungSchema),
  geschlecht: z.enum(["weiblich", "männlich", "mixed"], {
    errorMap: () => ({ message: "Ungültiges Geschlecht." }),
  }),
  mehrkampfMeldepunkte: z.number().optional(),
});

const teilnehmerSchema = z.object({
  starter: z.array(starterSchema).nullish(),
  staffeln: z.array(staffelSchema).nullish(),
});

export const volunteerSchema = z.object({
  vorname: z
    .string({ message: "Vorname muss angegeben werden." })
    .min(1, "Vorname muss angegeben werden."),
  nachname: z
    .string({ message: "Nachname muss angegeben werden." })
    .min(1, "Nachname muss angegeben werden."),
  qualifikation: z.enum(
    [
      "helfer",
      "kampfrichter_f1",
      "kampfrichter_e1",
      "kampfrichter_d1",
      "kampfrichter_e3",
      "kampfrichter_d3",
    ],
    {
      errorMap: () => ({ message: "Ungültige Qualifikation." }),
    },
  ),
});

const volunteersSchema = z.object({
  volunteers: z.array(volunteerSchema).nullish(),
});

export const gebuehrenSchema = z.object({
  iban: z
    .string({ message: "IBAN muss angegeben werden." })
    .min(1, "IBAN muss angegeben werden."),
  kontoinhaber: z
    .string({ message: "Kontoinhaber muss angegeben werden." })
    .min(1, "Kontoinhaber muss angegeben werden."),
});

export const abfrageAntwortSchema = z.object({
  id: z
    .string({ message: "Antwort-ID muss angegeben werden." })
    .min(1, "Antwort-ID muss angegeben werden."),
  abfrage: z.string().nullish(), // Optional and only for better readability
  antwort: z.union([
    z.string().default(""),
    z.number().default(0),
    z.boolean().default(false),
  ]),
});

export const abfragenAntwortSchema = z.object({
  abfrageAntworten: z.array(abfrageAntwortSchema).nullish(),
});

export const registrierungSchema = z.object({
  wettkampfUid: z
    .string({ message: "Wettkampf-UID muss angegeben werden." })
    .min(1, "Wettkampf-UID muss angegeben werden."),
  email: z
    .string({ message: "E-Mail muss angegeben werden." })
    .min(1, "E-Mail muss angegeben werden."),
  gliederung: z
    .string({ message: "Gliederung muss angegeben werden." })
    .min(1, "Gliederung muss angegeben werden."),
  ansprechpartner: z.object({
    name: z
      .string({ message: "Ansprechpartnername muss angegeben werden." })
      .min(1, "Ansprechpartnername muss angegeben werden."),
    telefon: z
      .string({ message: "Telefonnummer muss angegeben werden." })
      .min(1, "Telefonnummer muss angegeben werden."),
  }),
  gebuehren: gebuehrenSchema.nullish(),
  teilnehmer: teilnehmerSchema,
  volunteers: volunteersSchema.nullish(),
  abfragenAntworten: abfragenAntwortSchema.nullish(),
});

export const parseRegistrierung = (data: unknown): Registrierung => {
  const parsedRegistrierung = registrierungSchema.parse(data);
  return parsedRegistrierung;
};

export type Registrierung = z.infer<typeof registrierungSchema>;

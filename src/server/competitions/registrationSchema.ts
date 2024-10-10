import { z } from "zod";

const disziplinRegistrierungSchema = z.object({
  disziplinId: z.string(),
  disziplinName: z.string().optional(), // Optional and only for better readability
  meldezeitMs: z.number().optional(),
});

const personSchema = z.object({
  vorname: z.string(),
  nachname: z.string(),
  geburtsjahrgang: z.number().min(1900).max(2100),
  geschlecht: z.enum(["weiblich", "männlich", "divers"]),
});

const starterSchema = z.object({
  person: personSchema,
  wertungsklasseId: z.string(),
  disziplinen: z.array(disziplinRegistrierungSchema),
  mehrkampfMeldepunkte: z.number().optional(),
});

const staffelSchema = z.object({
  name: z.string(),
  personen: z.array(personSchema),
  wertungsklasseId: z.string(),
  disziplinen: z.array(disziplinRegistrierungSchema),
  geschlecht: z.enum(["weiblich", "männlich", "mixed"]),
  mehrkampfMeldepunkte: z.number().optional(),
});

const teilnehmerSchema = z.object({
  starter: z.array(starterSchema).nullish(),
  staffeln: z.array(staffelSchema).nullish(),
});

export const gebuehrenSchema = z.object({
  iban: z.string(),
  kontoinhaber: z.string(),
});

export const abfrageAntwortSchema = z.object({
  id: z.string(),
  abfrage: z.string().nullish(), // Optional and only for better readability
  antwort: z.string().or(z.number()).or(z.boolean()),
});

export const abfragenAntwortSchema = z.object({
  abfrageAntworten: z.array(abfrageAntwortSchema).nullish(),
});

export const registrierungSchema = z.object({
  wettkampfUid: z.string(),
  email: z.string(),
  gliederung: z.string(),
  ansprechpartner: z.object({
    name: z.string(),
    telefon: z.string(),
  }),
  gebuehren: gebuehrenSchema.nullish(),
  teilnehmer: teilnehmerSchema,
  abfragenAntworten: abfragenAntwortSchema.nullish(),
});

export type Registrierung = z.infer<typeof registrierungSchema>;

import { z } from "zod";

const disziplinAnmeldungSchema = z.object({
  disziplinId: z.string(),
  disziplinName: z.string().optional(), // Optional and only for better readability
  meldezeitMs: z.number().optional(),
});

const teilnehmerSchema = z.object({
  name: z.string(),
  wertungsklasseId: z.string(),
  geschlecht: z.enum(["weiblich", "männlich", "divers", "mixed"]),
  disziplinen: z.array(disziplinAnmeldungSchema),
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

export const anmeldungSchema = z.object({
  wettkampfUuid: z.string(),
  email: z.string().email(),
  gliederung: z.string(),
  ansprechpartner: z.object({
    name: z.string(),
    telefon: z.string(),
  }),
  gebuehren: gebuehrenSchema.optional(),
  teilnehmer: z.array(teilnehmerSchema),
  abfragenAntworten: abfragenAntwortSchema.nullish(),
});

export type Anmeldung = z.infer<typeof anmeldungSchema>;

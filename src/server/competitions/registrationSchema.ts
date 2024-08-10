import { z } from "zod";

const disziplinAnmeldungSchema = z.object({
  disziplinid: z.string(),
  disziplinName: z.string().optional(), // Optional and only for better readability
  meldezeitMs: z.number().optional(),
});

const teilnehmerSchema = z.object({
  name: z.string(),
  wertungsklasseid: z.string(),
  geschlecht: z.enum(["weiblich", "männlich", "divers", "mixed"]),
  disziplinen: z.array(disziplinAnmeldungSchema),
});

export const gebuehrenSchema = z.object({
  iban: z.string(),
  kontoinhaber: z.string(),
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
});

export type Anmeldung = z.infer<typeof anmeldungSchema>;

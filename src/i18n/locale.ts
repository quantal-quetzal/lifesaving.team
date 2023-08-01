import { z } from "zod";

const allLocales = ["en", "de"] as const;
export const localeSchema = z.enum(allLocales);
export type LocaleString = z.infer<typeof localeSchema>;
export const DEFAULT_LOCALE: LocaleString = "de";

export const LOCALE_HEADER_NAME = "accept-language";

export const allLocaleDefinitions = [
  {
    localeString: "en",
    nativeName: "English",
    // flagEmoji: '🇺🇸',
    abbreviationLabel: "EN",
    actionLabel: "Change language to English",
  },
  {
    localeString: "de",
    nativeName: "Deutsch",
    // flagEmoji: '🇩🇪',
    abbreviationLabel: "DE",
    actionLabel: "Sprache zu Deutsch wechseln",
  },
];

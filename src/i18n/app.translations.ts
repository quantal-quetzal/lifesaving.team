import { tDeApp } from "./de";
import { tEnApp } from "./en";
import { type LocaleString } from "./locale";
import { useLocale } from "./useLocale";

export type tApp = typeof tEnApp;

export const getAppTranslations = (locale: LocaleString): tApp => {
  switch (locale) {
    case "en":
      return tEnApp;
    case "de":
      return tDeApp;
    default:
      throw new Error(`Unknown locale ${locale}`);
  }
};

export const useAppTranslations = () => {
  const locale = useLocale();
  return getAppTranslations(locale);
};

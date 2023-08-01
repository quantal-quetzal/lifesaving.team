import { atomWithLocalStorage } from "@/client/utils/localStorage.state";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useState } from "react";
import { DEFAULT_LOCALE, localeSchema, type LocaleString } from "./locale";

const LOCAL_STORAGE_KEY = "locale";

export const localeAtom = atomWithLocalStorage<LocaleString | null>(
  LOCAL_STORAGE_KEY,
  null
);

const getLocaleWithFallback = (locale: string | null): LocaleString => {
  const parsedLocale = localeSchema.safeParse(locale);
  if (parsedLocale.success) return parsedLocale.data;

  // Try auto-detecting locale
  // https://teampilot.ai/team/sodefa/chat/clitzs7w10001l708kma0htw1
  if (typeof navigator !== "undefined") {
    const language = navigator.language;
    if (language && language.startsWith("de")) return "de";
  }

  return DEFAULT_LOCALE;
};

export const getLocaleDirectlyFromLocalStorage = () => {
  if (typeof window === "undefined") return DEFAULT_LOCALE;

  try {
    const localStorageValue = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_KEY) ?? "null"
    );
    const locale = getLocaleWithFallback(localStorageValue);
    return locale;
  } catch (error) {
    console.error(error);
    return DEFAULT_LOCALE;
  }
};

export const useLocaleLoaded = () => {
  const [localeLoaded, setLocaleLoaded] = useState(false);
  useEffect(() => {
    setLocaleLoaded(true);
  }, []);
  return localeLoaded;
};

export const useLocale = () => {
  const atomValue = useAtomValue(localeAtom);
  const localeString = getLocaleWithFallback(atomValue);
  const loaded = useLocaleLoaded();

  return loaded ? localeString : DEFAULT_LOCALE;
};

export const useSetLocale = () => {
  return useSetAtom(localeAtom);
};

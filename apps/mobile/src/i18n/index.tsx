import { getLocales } from "expo-localization";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { storage } from "@/lib/storage";
import { en, type MessageKey, pt } from "./messages";

export type { MessageKey } from "./messages";

export type Locale = "pt" | "en";

const LOCALE_KEY = "pww.locale";
const dictionaries = { pt, en } as const;

export type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;

type I18nValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translate;
};

const I18nContext = createContext<I18nValue | null>(null);

/** Idioma do dispositivo; português é a base e o fallback. */
function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  return code === "en" ? "en" : "pt";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(deviceLocale);

  useEffect(() => {
    let alive = true;
    void storage.get(LOCALE_KEY).then((saved) => {
      if (alive && (saved === "pt" || saved === "en")) setLocaleState(saved);
    });
    return () => {
      alive = false;
    };
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    void storage.set(LOCALE_KEY, next);
  }, []);

  const value = useMemo<I18nValue>(() => {
    const t: Translate = (key, vars) => {
      let text: string = dictionaries[locale][key] ?? pt[key];
      if (vars) {
        for (const [name, replacement] of Object.entries(vars)) {
          text = text.replaceAll(`{${name}}`, String(replacement));
        }
      }
      return text;
    };
    return { locale, setLocale, t };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n deve ser usado dentro de I18nProvider");
  return value;
}

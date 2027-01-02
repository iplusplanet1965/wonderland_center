"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Locale = "zh-TW" | "en";

interface LocaleContextValue {
  locale: Locale;
  isEn: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "zh-TW",
  isEn: false,
  setLocale: () => {},
  toggleLocale: () => {},
});

const STORAGE_KEY = "wonderland_locale";
const COOKIE_NAME = "wonderland_locale";

function persistLocale(next: Locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  try {
    document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // Ignore cookie errors
  }
  document.documentElement.lang = next === "en" ? "en" : "zh-Hant-TW";
}

export function LocaleProvider({
  initialLocale = "zh-TW",
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang")?.toLowerCase();
    if (paramLang === "en") {
      setLocaleState("en");
      persistLocale("en");
      return;
    }
    if (paramLang === "zh" || paramLang === "zh-tw") {
      setLocaleState("zh-TW");
      persistLocale("zh-TW");
      return;
    }

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "zh-TW") {
        setLocaleState(saved);
        persistLocale(saved);
        return;
      }
    } catch {
      // Ignore storage read errors
    }

    document.documentElement.lang = initialLocale === "en" ? "en" : "zh-Hant-TW";
  }, [initialLocale]);

  useEffect(() => {
    if (window.location.pathname !== "/") return;
    document.title =
      locale === "en"
        ? "Haven of Hope · wonderland.ngo | Global NGO Alliance & AI Anti-Fraud Platform"
        : "水月道場・希望之園（Haven of Hope）｜國際 NGO 聯盟與 AI 防詐平台";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === "zh-TW" ? "en" : "zh-TW";
      persistLocale(next);
      return next;
    });
  }, []);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        isEn: locale === "en",
        setLocale,
        toggleLocale,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

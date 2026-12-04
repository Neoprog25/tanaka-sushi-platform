"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "uz" | "ru";

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Pick a string by language: t("uz", "ru"). */
  t: (uz: string, ru: string) => string;
  /** Pick the localized name of a record with nameUz / nameRu. */
  tn: (item: { nameUz: string; nameRu?: string | null } | null | undefined) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  // Start "uz" so the server render and first client render match; the stored
  // language is applied after mount to avoid a hydration mismatch.
  const [lang, setLangState] = useState<Lang>("uz");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "ru" || saved === "uz") setLangState(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("lang", l);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback((uz: string, ru: string) => (lang === "ru" ? ru : uz), [lang]);

  const tn = useCallback(
    (item: { nameUz: string; nameRu?: string | null } | null | undefined) => {
      if (!item) return "";
      return lang === "ru" ? item.nameRu || item.nameUz : item.nameUz;
    },
    [lang]
  );

  return (
    <LangContext.Provider value={{ lang, setLang, t, tn }}>{children}</LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within a LangProvider");
  return ctx;
}

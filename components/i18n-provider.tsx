"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  LANG_COOKIE,
  translate,
  translateError,
  type Locale,
  type TranslationKey,
  type Vars,
} from "@/lib/i18n";
import { ONE_YEAR_SECONDS } from "@/lib/limits";

interface I18nState {
  locale: Locale;
  t: (key: TranslationKey, vars?: Vars) => string;
  /** Resolves an API error body ({ error, code }) into the active language. */
  tError: (
    payload: { error?: string; code?: string } | null | undefined,
    fallback: TranslationKey,
  ) => string;
  /** Updates the UI immediately; persisting to the account is the caller's job. */
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nState>({
  locale: DEFAULT_LOCALE,
  t: (key) => translate(DEFAULT_LOCALE, key),
  tError: (payload, fallback) => translateError(DEFAULT_LOCALE, payload, fallback),
  setLocale: () => {},
});

/**
 * `initial` comes from the language cookie, read on the server, so the first
 * paint already matches the account's language — no flash, no hydration gap.
 */
export function I18nProvider({
  initial,
  children,
}: {
  initial: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initial);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    // Mirror into the cookie so the next server render agrees.
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
  }, []);

  const value = useMemo<I18nState>(
    () => ({
      locale,
      t: (key, vars) => translate(locale, key, vars),
      tError: (payload, fallback) => translateError(locale, payload, fallback),
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

/** Shorthand for components that only need the translate function. */
export function useT() {
  return useI18n().t;
}

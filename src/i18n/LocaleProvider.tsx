"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type Locale } from "./locales";

interface LocaleState {
  /** The page's language, as its URL segment. */
  locale: string;
  /** Every enabled language, from the server (the test locale's switch is server only). */
  locales: Locale[];
  /**
   * Whether the page exists in every language. False on the Legal centre, which is English only:
   * no switcher there.
   */
  localized: boolean;
}

const LocaleContext = createContext<LocaleState>({
  locale: DEFAULT_LOCALE,
  locales: [],
  localized: false,
});

/** Set by each root layout: app/[lang]/layout.tsx and app/(legal)/layout.tsx. */
export default function LocaleProvider({
  children,
  ...value
}: LocaleState & { children: React.ReactNode }) {
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleState {
  return useContext(LocaleContext);
}

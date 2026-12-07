import "server-only";
import en from "./en";
import { DEFAULT_LOCALE, TEST_LOCALE_SEGMENT } from "@/i18n/locales";
import type { Dictionary } from "./types";

export type { Dictionary };

/**
 * A language's text, from its folder: src/content/<segment>/index.ts. Adding a language is a
 * folder there plus its entry in src/i18n/locales.ts; nothing here changes. The test-only
 * language reads the English text (src/i18n/locales.ts). Server only: the root layouts hand the
 * page's dictionary to client components through DictionaryProvider.
 */
export async function getDictionary(segment: string): Promise<Dictionary> {
  if (segment === DEFAULT_LOCALE || segment === TEST_LOCALE_SEGMENT) return en;
  const loaded: { default: Dictionary } = await import(`./${segment}/index`);
  return loaded.default;
}

/** The English text, for what is English only (the Legal centre, the 404) and for the e-mail. */
export const english: Dictionary = en;

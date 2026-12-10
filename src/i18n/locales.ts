/**
 * The site's languages: the one list that routing (next.config.ts), the static params
 * (app/[lang]/layout.tsx), links (`localizedHref`), the language switcher and the tests read
 * (docs/features/site.md, "Languages"). Adding a language is one entry here plus its content.
 *
 * Plain TypeScript with no imports, because next.config.ts imports it too.
 *
 * URLs: the default language has none of its own - `/pricing` is English - and every other
 * language is a prefix, `/<segment>/pricing`. `/en/...` redirects to the un-prefixed address. The
 * URL is the only source of the language: nothing is read from the browser's language, the IP or a
 * cookie, and nothing is stored.
 */

export interface Locale {
  /** The URL segment, lowercase: `zh-hk`. */
  segment: string;
  /** BCP 47, for `<html lang>`, `hreflang` and JSON-LD `inLanguage`: `zh-HK`. */
  lang: string;
  /** Open Graph's form: `zh_HK`. */
  ogLocale: string;
  /** The language's name in itself, for the switcher's list: `繁體中文`. */
  name: string;
  /** Its short name in itself, on the switcher's button: `繁中`. */
  short: string;
  /** Built, linked and in the sitemap only when true. */
  enabled: boolean;
}

export const DEFAULT_LOCALE = "en";

/**
 * Switches on the test-only locale (below). Server only; never set on Vercel - next.config.ts
 * refuses to build there with it on. Read on the server only: a client component that called
 * `enabledLocales()` would never see it, so client code gets the list from LocaleProvider.
 */
export const TEST_LOCALE_VARIABLE = "ENABLE_TEST_LOCALE";

/**
 * A second language for exercising the prefixed URLs before any translation exists. Its content
 * is the English content, so it must never be published: off unless ENABLE_TEST_LOCALE=1 (local
 * work and the e2e run, playwright.config.ts).
 */
export const TEST_LOCALE_SEGMENT = "test";

const TEST_LOCALE: Locale = {
  segment: TEST_LOCALE_SEGMENT,
  lang: "en-x-test",
  ogLocale: "en_US",
  name: "Test",
  short: "TEST",
  enabled: false,
};

const locales: Locale[] = [
  {
    segment: DEFAULT_LOCALE,
    lang: "en",
    ogLocale: "en_US",
    name: "English",
    short: "EN",
    enabled: true,
  },
  // Hong Kong, Traditional Chinese (src/content/zh-hk, from the translation workbook).
  // Named 繁體中文 in the switcher (owner, 2026-12-10; the draft's 繁體中文（香港） asked the
  // reviewer which to use, and no reviewer chose).
  {
    segment: "zh-hk",
    lang: "zh-HK",
    ogLocale: "zh_HK",
    name: "繁體中文",
    short: "繁中",
    enabled: true,
  },
];

export function testLocaleOn(): boolean {
  return process.env[TEST_LOCALE_VARIABLE] === "1";
}

/** Every language that is built and linked, the default first. Server only (see above). */
export function enabledLocales(): Locale[] {
  const list = locales.filter((l) => l.enabled);
  return testLocaleOn() ? [...list, { ...TEST_LOCALE, enabled: true }] : list;
}

/**
 * The languages search engines are told about: hreflang, the sitemap, og:locale:alternate. Never
 * the test-only language, which is English under another name.
 */
export function publishedLocales(): Locale[] {
  return enabledLocales().filter((l) => l.segment !== TEST_LOCALE_SEGMENT);
}

/** An enabled language by its URL segment; English when the segment is not one. Server only. */
export function localeBySegment(segment: string): Locale {
  const list = enabledLocales();
  return list.find((l) => l.segment === segment) ?? list[0];
}

/** The leading segment of a path, if it names a language in `list`. */
function localeOfPath(path: string, list: Locale[]): Locale | undefined {
  const first = path.split("/")[1] ?? "";
  return list.find((l) => l.segment === first);
}

/** A path without its language prefix: `/test/pricing` -> `/pricing`, `/test` -> `/`. */
export function stripLocale(path: string, list: Locale[]): string {
  const locale = localeOfPath(path, list);
  if (!locale) return path;
  return path.slice(locale.segment.length + 1) || "/";
}

/** Paths that exist only in English, at one address: the Legal centre (minty-web links to it). */
function isEnglishOnly(path: string): boolean {
  return path === "/legal" || path.startsWith("/legal/") || path.startsWith("/legal#");
}

/**
 * The address of `path` in the language `segment`. The ONE place a language prefix is written;
 * components link through `LocaleLink`, which calls this. Left as they are: anything that is not
 * a site path (`#top`, `mailto:`, `https://...`), the Legal centre, and the default language.
 */
export function localizedHref(path: string, segment: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (segment === DEFAULT_LOCALE || isEnglishOnly(path)) return path;
  return path === "/" ? `/${segment}` : `/${segment}${path}`;
}

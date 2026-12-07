import { siteConfig } from "@/config/site";
import { DEFAULT_LOCALE, localizedHref, publishedLocales } from "./locales";

/**
 * The full address of a page in a language: https://www.dailyminty.com/zh-hk/pricing. `www`,
 * never the apex (src/config/site.ts). No server-only imports: sitemap.ts uses it, and the e2e
 * specs import sitemap.ts.
 */
export function localeUrl(path: string, segment: string): string {
  const href = localizedHref(path, segment);
  return href === "/" ? siteConfig.url : `${siteConfig.url}${href}`;
}

/**
 * hreflang for a page that exists in every language (docs/features/site.md, "Languages"): each
 * published language's address under its BCP 47 code, and x-default at the English one. The same
 * set on every language's copy of the page.
 */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(publishedLocales().map((l) => [l.lang, localeUrl(path, l.segment)])),
    "x-default": localeUrl(path, DEFAULT_LOCALE),
  };
}

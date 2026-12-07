import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { DEFAULT_LOCALE, localeBySegment, publishedLocales, type Locale } from "@/i18n/locales";
import { languageAlternates, localeUrl } from "@/i18n/alternates";
import { english } from "@/content";
import type { Dictionary } from "@/content/types";

/**
 * One page's metadata: its own title, description, canonical and social card. Next replaces a
 * parent's `openGraph` / `twitter` objects rather than merging them, so each page gets the whole
 * card here instead of only the fields that differ - and its canonical and og:url point at
 * ITSELF, in its own language, never the homepage (which is what the root layouts' defaults,
 * RootDocument's rootMetadata, would say) and never another language's copy.
 *
 * A page in every language also lists them all (hreflang, plus x-default at English) and the
 * other languages' og:locale; an English-only page (the Legal centre) lists none.
 */
export function pageMetadata({
  title,
  description,
  path,
  t,
  locale,
  localized = true,
}: {
  /** The page's own name; the layout's template adds " | Daily Minty". */
  title: string;
  description: string;
  /** '/' or '/pricing' - no trailing slash, no language prefix. */
  path: string;
  /** The page's text (for the tagline in the homepage's social title). */
  t: Dictionary;
  /** The page's language. */
  locale: Locale;
  /** False for a page in English only: no other languages to point at. */
  localized?: boolean;
}): Metadata {
  const url = localeUrl(path, locale.segment);
  const socialTitle =
    path === "/"
      ? `${siteConfig.name} — ${t.shared.site.tagline}`
      : `${title} | ${siteConfig.name}`;
  const images = [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }];
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: localized
      ? { canonical: url, languages: languageAlternates(path) }
      : { canonical: url },
    openGraph: {
      type: "website",
      locale: locale.ogLocale,
      alternateLocale: localized
        ? publishedLocales()
            .filter((l) => l.segment !== locale.segment)
            .map((l) => l.ogLocale)
        : undefined,
      siteName: siteConfig.name,
      url,
      title: socialTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [siteConfig.ogImage],
      creator: siteConfig.social.twitter,
    },
  };
}

/** pageMetadata for a page that exists in English only: the Legal centre. */
export function englishPageMetadata(page: { title: string; description: string; path: string }) {
  return pageMetadata({
    ...page,
    t: english,
    locale: localeBySegment(DEFAULT_LOCALE),
    localized: false,
  });
}

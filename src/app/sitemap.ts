import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { LEGAL_CENTRE, getPublishedLegalDocuments } from "@/config/legal";
import { DEFAULT_LOCALE, publishedLocales } from "@/i18n/locales";
import { languageAlternates, localeUrl } from "@/i18n/alternates";

// The marketing pages, each in every published language (2026-12-07, docs/features/site.md
// "Languages"): one entry per page per language, each listing all of them as alternates, so a
// search engine finds every language's copy and knows they are the same page.
const PAGES: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.9 },
  { path: "/resources/learning", changeFrequency: "monthly", priority: 0.8 },
  { path: "/resources/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/resources/xero-integration", changeFrequency: "monthly", priority: 0.6 },
  { path: "/resources/contact", changeFrequency: "monthly", priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...PAGES.flatMap(({ path, changeFrequency, priority }) =>
      publishedLocales().map((locale) => ({
        // The English homepage keeps its trailing slash, as it always had (/zh-hk/ would redirect).
        url:
          path === "/" && locale.segment === DEFAULT_LOCALE
            ? `${localeUrl(path, locale.segment)}/`
            : localeUrl(path, locale.segment),
        lastModified: now,
        changeFrequency,
        priority,
        alternates: { languages: languageAlternates(path) },
      })),
    ),
    // The Legal centre and its documents (2026-12-01): text read from minty-web, shown here.
    // English only, once each, with no alternates.
    ...[LEGAL_CENTRE.path, ...getPublishedLegalDocuments().map((d) => d.path)].map((path) => ({
      url: `${siteConfig.url}${path}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}

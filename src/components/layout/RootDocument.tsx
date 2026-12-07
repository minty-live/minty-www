import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { CURRENCY, PLANS } from "@/config/pricing";
import ConsentProvider from "@/components/consent/ConsentProvider";
import LocaleProvider from "@/i18n/LocaleProvider";
import DictionaryProvider from "@/i18n/DictionaryProvider";
import { enabledLocales, type Locale } from "@/i18n/locales";
import type { Dictionary } from "@/content/types";
import "@/app/globals.css";

/**
 * The document both root layouts render (2026-12-03): app/[lang]/layout.tsx for the marketing
 * pages in every language, and app/(legal)/layout.tsx for the English-only Legal centre - and the
 * 404, app/global-not-found.tsx, which skips layouts and renders this itself. Two root
 * layouts because the Legal centre has no language segment; moving between them reloads the page,
 * which is accepted. Everything they share lives here - font, global CSS, metadata defaults,
 * JSON-LD, cookie consent - so they cannot drift apart.
 */

// Plus Jakarta Sans, self-hosted through next/font as the three app frontends host Inter
// (2026-10-12). This replaced a Google Fonts <link>: next/font also generates a metric-matched
// fallback @font-face (src: local(Arial) with size-adjust / ascent-override), so the site no
// longer reflows when the webfont lands.
//
// The FACE is this site's documented exception to "Jakarta is for the Minty name only": the mark
// here is an image (layout/Navbar.tsx, layout/Footer.tsx, get-started/Hero-Section.tsx) and the
// whole page is brand surface, so Jakarta is the body face throughout. Only the MECHANISM is
// unified. No `weight` array, so this is the variable font - the site genuinely uses
// 400/500/600/700/800, and one variable file beats five static ones.
// The stacks that consume --font-jakarta live in globals.css's @theme; change the two together.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

/** The metadata every page starts from, in the page's language (pages override most of it). */
export function rootMetadata(t: Dictionary, locale: Locale): Metadata {
  const { tagline, description, keywords } = t.shared.site;
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name}`, //  — ${siteConfig.tagline}
      template: `%s | ${siteConfig.name}`,
    },
    description,
    keywords: [...keywords],
    authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
    creator: siteConfig.author.name,
    publisher: siteConfig.author.name,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: locale.ogLocale,
      url: siteConfig.url,
      siteName: siteConfig.name,
      title: `${siteConfig.name} — ${tagline}`,
      description,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} — ${tagline}`,
      description,
      images: [siteConfig.ogImage],
      creator: siteConfig.social.twitter,
    },
    icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
    // No default canonical: each page names its own through lib/metadata.ts's pageMetadata. A
    // site-wide canonical here told search engines every page was a copy of the homepage.
    category: "business",
  };
}

export const rootViewport: Viewport = {
  // The browser chrome tint on phones: Minty's brand colour (never a button fill, but this is not one).
  width: "device-width",
  initialScale: 1,
  themeColor: "#54D3DA",
  // Light only (owner, 2026-12-04): the apps follow a dark device, the marketing site keeps its
  // own warm palette - "only light" also stops browsers that darken sites on their own.
  colorScheme: "only light",
};

export default function RootDocument({
  lang,
  locale,
  localized,
  dictionary,
  children,
}: {
  /** BCP 47, for <html lang>. */
  lang: string;
  /** The URL segment of the page's language. */
  locale: string;
  /** False on English-only pages (the Legal centre). */
  localized: boolean;
  /** The page's text: client components read it through useDict(). */
  dictionary: Dictionary;
  children: React.ReactNode;
}) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    description: dictionary.shared.site.description,
    inLanguage: lang,
    url: siteConfig.url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: String(PLANS.pettyCash.monthly), priceCurrency: CURRENCY },
    publisher: {
      "@type": "Organization",
      name: siteConfig.author.name,
      url: siteConfig.author.url,
    },
  };

  return (
    <html lang={lang} className={`${jakarta.variable} scroll-smooth`}>
      {/* This IS the root layouts' document, shared from here; the rule only recognises app/layout.tsx. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <LocaleProvider locale={locale} locales={enabledLocales()} localized={localized}>
          {/* Only the text every page shares; each page adds its own sections. */}
          <DictionaryProvider value={{ shared: dictionary.shared }}>
            {/* The cookie choice (src/lib/consent.ts): banner, Manage cookies, gated embeds. One
                cookie on Path=/, so a choice made on either layout's pages holds on the other's. */}
            <ConsentProvider>{children}</ConsentProvider>
          </DictionaryProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}

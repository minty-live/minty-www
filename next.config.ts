import type { NextConfig } from "next";
import {
  DEFAULT_LOCALE,
  TEST_LOCALE_VARIABLE,
  enabledLocales,
  testLocaleOn,
} from "./src/i18n/locales";

// The test-only locale is English text under another language's name: it must never be published
// (src/i18n/locales.ts). Vercel sets VERCEL=1 on every build it runs.
if (testLocaleOn() && process.env.VERCEL) {
  throw new Error(
    `${TEST_LOCALE_VARIABLE} is set on a Vercel build. It is for local work and the e2e run only; unset it.`,
  );
}

// Every language except the default has its own prefix; those addresses are left alone.
const prefixed = enabledLocales()
  .map((l) => l.segment)
  .filter((segment) => segment !== DEFAULT_LOCALE);
const notPrefixed = prefixed.length ? `(?!(?:${prefixed.join("|")})(?:/|$))` : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // @minty/shared ships .ts source (the FAQ, src/config/faq.ts), so Next compiles it.
  transpilePackages: ["@minty/shared"],
  // HUB_URL (the Minty app, my.dailyminty.com) carries no NEXT_PUBLIC_ prefix but is read in
  // client components (navLinks, landingContent, the pricing cards), so Next only inlines it into
  // the browser bundle because it is listed here. Remove this and every Log In / Sign up href
  // silently falls back to the default in src/config/site.ts. (It replaced WAITLIST_URL,
  // 2026-12-10, so an old value left on Vercel cannot point Log In at the beta app.)
  env: {
    HUB_URL: process.env.HUB_URL,
  },
  images: { formats: ["image/avif", "image/webp"] },
  compress: true,
  poweredByHeader: false,
  experimental: {
    // `next upgrade --agent` reads this: security releases only (2026-11-23, 16.4.3 -> 16.4.6).
    agentUpgrade: "security",
    // EXPERIMENTAL in 16.4.6 (owner's go-ahead, 2026-12-03): app/global-not-found.tsx, the 404
    // for every unmatched address. Without it the root layout under app/[lang] makes the 404 an
    // empty document filled in by JavaScript. On a Next.js upgrade, check the flag still exists
    // and that /no-such-page still returns 404 with the page in its HTML (e2e/locale.spec.ts).
    globalNotFound: true,
  },

  // Languages (2026-12-03, docs/features/site.md "Languages"). English has no prefix of its own:
  // /en/... is a permanent redirect to the same address without it, so there is never a second
  // copy of an English page. Nothing redirects by browser language, IP or cookie.
  async redirects() {
    return [
      { source: `/${DEFAULT_LOCALE}`, destination: "/", permanent: true },
      { source: `/${DEFAULT_LOCALE}/:path*`, destination: "/:path*", permanent: true },
    ];
  },

  // Un-prefixed addresses are served by the English pages, app/[lang] with lang "en". afterFiles:
  // these run only once nothing on disk answered, so /legal/*, /api/*, /_next/*, sitemap.xml,
  // robots.txt and every file in public/ are never rewritten, and before dynamic routes, so /pricing
  // is not taken for a language called "pricing". An address that names no language - /xx/pricing
  // - becomes /en/xx/pricing, which no route answers: app/global-not-found.tsx. The rewrite is
  // internal and redirects are not run again on it, so it cannot loop with the /en redirect.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/", destination: `/${DEFAULT_LOCALE}` },
        { source: `/:path(${notPrefixed}.*)`, destination: `/${DEFAULT_LOCALE}/:path` },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;

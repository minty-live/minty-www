export const siteConfig = {
  name: "Daily Minty",
  shortName: "Minty",
  tagline: "Daily closing, finally calm.",
  description:
    "Daily Minty helps small businesses close the day with confidence. Petty cash and payment requests, synced to Xero, in one calm dashboard.",
  // This site's own address: the canonical tag, og:url, robots.txt's sitemap line and every
  // sitemap.xml entry. www, not the apex - dailyminty.com is attached to the same Vercel
  // project as a redirect to www.dailyminty.com, so the apex would make all of the above point
  // at a redirect. Read server-side only (components/layout/RootDocument.tsx, robots.ts, sitemap.ts), so it needs no
  // NEXT_PUBLIC_ prefix.
  url: process.env.WWW_URL || "https://www.dailyminty.com",
  // Read in client components, so next.config.ts's `env` inlines it - without that entry an
  // unprefixed variable compiles to nothing in the browser bundle and every Log In button
  // silently falls back to the default below.
  loginUrl: process.env.WAITLIST_URL || "https://www.minty.oliveandvinehk.com/",
  waitlistUrl:
    process.env.NEXT_PUBLIC_WAITLIST_FORM_URL ||
    "https://forms.clickup.com/9008167462/f/8ceveh6-19038/4A7KI514BG030HAP22",
  // The Terms and Conditions, Privacy Policy and Cookie Policy are this site's pages (2026-12-01),
  // open to anyone. Their TEXT stays the hub's (minty-web owns the documents, their versions and
  // fingerprints, which sign-up and the acceptance panel record against): these pages read it
  // from `legalSourceUrl` (src/lib/legal.ts), so there is one copy. They sit in the Legal centre
  // (/legal, src/config/legal.ts) and nowhere else: no redirects from /terms, /privacy, /cookies
  // (the user, 2026-12-01). my.dailyminty.com and the old live sign-in page link here directly.
  legalUrl: "/legal",
  termsUrl: "/legal/terms",
  privacyUrl: "/legal/privacy",
  cookieUrl: "/legal/cookies",
  // Where the documents are read from: minty-web's `/api/legal/<kind>/current`. Server only.
  legalSourceUrl: process.env.LEGAL_SOURCE_URL || "https://my.dailyminty.com",
  // The one reply-time promise the site makes (the contact page and the support cards).
  replyPromise: "We reply within one business day.",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@dailyminty.com",
  // The social preview card (og:image / twitter:image): a true 1200x630 PNG, the size the card
  // is declared as and the one every platform renders (some refuse webp). Cropped from the hero
  // art (public/landing/hero-cat-laptop-phone.webp) on 2026-10-26; replace the file to change it.
  ogImage: "/og-image.png",
  keywords: [
    "daily cash close",
    "petty cash app",
    "bill payment app",
    "Xero integration",
    "POS reconciliation",
    "small business accounting",
    "Minty",
    "Daily Minty",
  ],
  // The operator (since 2026-11-09): the footer's copyright, the page metadata (authors, creator,
  // publisher) and the JSON-LD publisher all read it.
  author: { name: "Daily Minty Limited", url: "https://www.dailyminty.com" },
  social: { twitter: "@dailyminty" },
} as const;

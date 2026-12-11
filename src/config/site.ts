export const siteConfig = {
  name: "Daily Minty",
  shortName: "Minty",
  // This site's own address: the canonical tag, og:url, robots.txt's sitemap line and every
  // sitemap.xml entry. www, not the apex - dailyminty.com is attached to the same Vercel
  // project as a redirect to www.dailyminty.com, so the apex would make all of the above point
  // at a redirect. Read server-side only (components/layout/RootDocument.tsx, robots.ts, sitemap.ts), so it needs no
  // NEXT_PUBLIC_ prefix.
  url: process.env.WWW_URL || "https://www.dailyminty.com",
  // The Minty app (the hub, minty-web): Log In goes to its sign-in page, every Sign up and Try
  // for free to its sign-up page (owner, 2026-12-10, prepared on development for the launch).
  // Until then Log In went to the beta app at www.minty.oliveandvinehk.com (read from
  // WAITLIST_URL) and the sign-up buttons said Join Waitlist and opened a ClickUp form; both are
  // gone. HUB_URL is read in client components, so next.config.ts's `env` inlines it - without
  // that entry an unprefixed variable compiles to nothing in the browser bundle.
  loginUrl: `${process.env.HUB_URL || "https://my.dailyminty.com"}/login`,
  signupUrl: `${process.env.HUB_URL || "https://my.dailyminty.com"}/signup`,
  // The Terms and Conditions, Privacy Policy and Cookie Policy are this site's pages (2026-12-01),
  // open to anyone. Their TEXT is @minty/shared/legal's (v0.57; the documents, their versions and
  // fingerprints, which sign-up and the acceptance panel record against): these pages read it
  // from the package (src/lib/legal.ts), so there is one copy. They sit in the Legal centre
  // (/legal, src/config/legal.ts) and nowhere else: no redirects from /terms, /privacy, /cookies
  // (the user, 2026-12-01). my.dailyminty.com and the old live sign-in page link here directly.
  legalUrl: "/legal",
  termsUrl: "/legal/terms",
  privacyUrl: "/legal/privacy",
  cookieUrl: "/legal/cookies",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@dailyminty.com",
  // The public Microsoft Bookings page (a shared booking page, "Anyone can book"): the Contact
  // page's "Book a call" card links here (owner, 2026-12-11). The page lives on the
  // oliveandvinehk.com Microsoft 365 mailbox, so that domain shows in this one address. Set it
  // empty to hide the card: it is not shown while the address is empty.
  bookingUrl:
    process.env.NEXT_PUBLIC_BOOKING_URL ??
    "https://bookings.cloud.microsoft/book/DailyMintyLimited@oliveandvinehk.com/",
  // The social preview card (og:image / twitter:image): a true 1200x630 PNG, the size the card
  // is declared as and the one every platform renders (some refuse webp). Cropped from the hero
  // art (public/landing/hero-cat-laptop-phone.webp) on 2026-10-26; replace the file to change it.
  ogImage: "/og-image.png",
  // The operator (since 2026-11-09): the footer's copyright, the page metadata (authors, creator,
  // publisher) and the JSON-LD publisher all read it.
  author: { name: "Daily Minty Limited", url: "https://www.dailyminty.com" },
  social: { twitter: "@dailyminty" },
} as const;

# The marketing site

## Stack

Next.js 16 (App Router), React 19, TypeScript ~6.0, Tailwind 4: the app frontends' versions
since 2026-10-26, when the owner lifted the 2026-10-12 hold on Next 14 / Tailwind 3. The v3→v4
move was checked by diffing every element's computed style on all six pages, before and after.
Two v4 behaviour changes needed compat rules, both in `src/app/globals.css`'s base layer and
`md:leading-*` classes:

- buttons get the pointer cursor back;
- an explicit `leading-*` now beats the line-height that comes with a `md:text-*` size, so four
  blocks carry `md:leading-*`.

Tokens (colours, the two font stacks, shadows, gradients, animations) live in the `@theme`
block of `globals.css`. There is no `tailwind.config.ts`. Plus Jakarta Sans is the body face
here, the site's documented exception, self-hosted through `next/font` (`src/app/layout.tsx`).

## Pages and metadata

Every route is a server component that exports its own metadata through
`src/lib/metadata.ts`'s `pageMetadata`: its own title, description, canonical, and a full
Open Graph / Twitter card whose URL is the page itself. Next replaces a parent's `openGraph`
rather than merging it, which is why the helper writes the whole card. The layout sets no
canonical. Until 2026-10-26, four client-component pages (pricing, learning, FAQ, contact)
inherited the layout's, which told search engines they were copies of the homepage.
`e2e/metadata.spec.ts` holds this.

Interactive parts are client components below the page. The FAQ reads `?faqId=<question>`
itself (`FaqCategories`, inside a Suspense boundary).

The social card is `public/og-image.png`, a true 1200×630 PNG cropped from the hero art.

## Links

All in `src/config/site.ts`:

| What                                                  | Where it goes                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| Join Waitlist (every primary CTA)                     | the ClickUp form, `NEXT_PUBLIC_WAITLIST_FORM_URL`                       |
| Log In (navbar, phone menu, learning hero)            | `WAITLIST_URL` - **held on the old app address until November** (below) |
| Legal, Terms, Privacy, Cookies (footer, contact form) | the Legal centre, `/legal` and `/legal/*` (since 2026-12-01; below)     |
| Contact                                               | `mailto:hello@dailyminty.com`, WhatsApp, the contact page               |

The operator is **Daily Minty Limited** (`siteConfig.author`, since 2026-12-01; it was "Olive & Vine
HK"): the footer's copyright, the page metadata (`authors`, `creator`, `publisher`) and the JSON-LD
publisher all read it. `e2e/metadata.spec.ts` holds it, with the footer's four legal links.

### The Legal centre (2026-12-01)

Modelled on xero.com/legal. `/legal` is the hub: a title, one line, and a card per published document
(title, one sentence, "Last updated" read from the document, a link). Each document has its own page:
`/legal/terms`, `/legal/privacy`, `/legal/cookies` (`/legal/beta-transition` once the Beta Transition
Terms are published). A page shows breadcrumbs back to the Legal centre, "Last updated ... · Version
...", a contents list of its sections (folded on a phone, a sticky side list from `lg`), the text with an
anchor on every section (`/legal/terms#7-fees-payment-and-taxes`), "Back to top" and the fingerprint.
No PDF and no archived versions yet (decided 2026-12-01). `src/config/legal.ts` is the one list of
documents (hub, pages, footer, sitemap); `enabled: false` keeps an unpublished one off the site.

The **text is minty-web's**: minty-web owns the documents, versions and fingerprints, because sign-up and
the acceptance panel record which version a person agreed to. `src/lib/legal.ts` reads
`<LEGAL_SOURCE_URL>/api/legal/<kind>/current` (default `https://my.dailyminty.com`) at build time and at
most once an hour after, and adds only an `id` to each section heading (`withAnchors`); an answer that is
not a document fails the build, and a failed hourly refresh keeps the last good page. So a new document
version is released in minty-web first; this site picks it up within the hour.

The documents live only at `/legal/*`: `/terms`, `/privacy` and `/cookies` are 404, with **no
redirects** (the user, 2026-12-01). my.dailyminty.com and the old live sign-in page link to
`/legal/*` directly. The footer links Legal, Terms, Privacy and Cookies. Tests:
`e2e/legal.spec.ts` (the hub, each page, the old addresses 404, the contents and deep links on
desktop and a phone; run with `LEGAL_SOURCE_URL` at a
minty-web that serves the 2026-11-28 versions) and `e2e/metadata.spec.ts` (the footer's four links).

### Held until November (owner, 2026-10-26)

Log In keeps pointing at `https://www.minty.oliveandvinehk.com/`, and the CTAs stay "Join
Waitlist", until the full November launch. At the cutover (`minty-infra/CUTOVER.md` §7, step 4):

- point Log In at `https://my.dailyminty.com/login`;
- rename `WAITLIST_URL` (which is the Log In address, despite its name) to `HUB_URL` in
  `site.ts`, `next.config.mjs`'s `env` and `.env.example`;
- set it in Vercel's production env.

## Pricing and money

`src/config/pricing.ts` mirrors the subscription catalogue (`Minty/docs/schema/seed_catalogue.sql`):

- Petty Cash and Payment Request at HKD 280 a month each;
- Super Minty (both) at HKD 400;
- a 30-day trial.

The pricing cards, the page description and the JSON-LD offer all read it. A price, name or
trial change goes in the database, that file and this one.

Amounts go through `src/lib/money.ts`'s `formatPrice`: `HKD 280`, with the ISO code, a
non-breaking space and no trailing `.00`. That is `@minty/shared/money`'s output, copied
because this site does not depend on the package. `e2e/pricing.spec.ts` holds the names and the
format, and refuses `$`/`HK$`.

## Design rules applied

- **Primary CTA:** Minty Action `bg-cta` (`#3CBCC3`), hover `cta-hover`, pressed `cta-pressed`,
  with a white label at least 14px SemiBold (`components/ui/Button.tsx`'s `primary`/`waitlist`,
  the navbar, the contact and support buttons). Brand `#54D3DA` is only the browser theme colour.
- **Buttons** have radius 12 (`rounded-xl`) and are never pills. Round icon-only buttons and the
  small eyebrow chips stay round.
- **Text** is at least 12px. **Tap targets** are at least 44×44 at phone width.
- **Contrast:** `teal-deep` (`#0b7a6e`) and `ink-muted` (`#5a6d75`) were darkened 2026-10-26 to
  pass WCAG AA for small text. Greys are `gray-600`/`500`, never `400`, for text. The owner's
  three brand-colour calls (2026-10-26):
  - headline accents ("Minty.", "clear again.") use `accent-heading` (`#0f9682`), on large
    text only, at 3.17:1 or better on every background they sit on;
  - the word "Xero" and Xero's side of the mapping use `xero` (`#0078c8`, 4.65:1), through
    `ui/XeroText.tsx`'s `highlightXero`, which keeps the spaces around the word;
  - the selected Super Minty card keeps its bright `#01d0c1` fill with dark ink text (6.2:1).
- **Keyboard focus** is visible everywhere (a base `:focus-visible` outline); the form fields
  draw their own teal ring.
- **Icons** are Material Symbols Rounded, weight 400, inlined as path data by `ui/Icon.tsx`
  from `ui/iconPaths.ts`, which `npm run icons` regenerates from `@material-symbols/svg-400`.
  The 3.96 MB icon font is never loaded. lucide-react was removed 2026-10-26.
- **Headings:** one h1 a page, no skipped levels.

## Tests

`npm run test:e2e` (Playwright, 3002) covers:

- `pages`: every page renders.
- `links`: every internal link resolves.
- `assets`: every image is served.
- `learning`: the guide curriculum.
- `faq`: the tabs and the deep link.
- `contact`: see the contact doc.
- `metadata`.
- `pricing`.
- `responsive`: at 360, 768 and 1440, no sideways scroll and no text under 12px; at 360, every
  tap target is at least 44×44.

There are no unit tests. CI runs type-check, lint, `format:check` (Prettier, the app frontends'
settings), a production build and the e2e specs through the shared `next-web.yml@v1`.

## Open items

- **The FAQ follows the product** (rewritten 2026-10-26 against minty-petty-cash-api, -web and
  Minty's docs). It describes the code where the docs disagree: Xero is connected by Accountant
  and Admin, and publishing an edited day again can add new entries in Xero. Change an answer
  when the product changes; `src/config/faq.ts` holds the one roles table.
- **The mapping's other chips** on /resources/xero-integration (Minty teal `#3FCFC0`, red
  `#F0857C`, green `#8DC63F`) still carry white 12px text under AA.
- **The hero art's app screenshot** shows amounts as `HK$ 1,500.00`, the old symbol format. It
  is part of the image, so it needs a new export.

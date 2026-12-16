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
here, the site's documented exception, self-hosted through `next/font`
(`src/components/layout/RootDocument.tsx`).

## Pages and metadata

Every route is a server component that exports its own metadata through
`src/lib/metadata.ts`'s `pageMetadata`: its own title, description, canonical, and a full
Open Graph / Twitter card whose URL is the page itself. Next replaces a parent's `openGraph`
rather than merging it, which is why the helper writes the whole card. The layout sets no
canonical. Until 2026-10-26, four client-component pages (pricing, learning, FAQ, contact)
inherited the layout's, which told search engines they were copies of the homepage.
`e2e/metadata.spec.ts` holds this.

Interactive parts are client components below the page.

**Where the FAQ lives** (user, 2026-12-08; zh-hk 2026-12-09): the questions and answers, in English
AND Traditional Chinese (Hong Kong), are `@minty/shared/faq` (minty-shared-ts `src/faq/index.ts`
and `zh-hk.ts`), the same list the Minty apps' "Talk to Minty" FAQ shows, so the site and the apps
never differ. `faqItems(faqLanguage(segment, isEnglish))` in `src/config/faq.ts` reads the page's
language; the page builds the list on the server and hands it to `FaqCategories`. The page's own
words (title, tabs, tab intros, the table's headers) stay in `src/content/<lang>/`. To change a
question or answer, change it in the package (its test fails if an English question has no
Chinese), release it and bump this site's `@minty/shared` pin; app copy rules apply (no "daily
closing" in English, money as `HKD 1,234.50`). A new language needs its FAQ text there first.

**The FAQ deep link** (2026-12-03): `/resources/faq?faqId=<id>` (the item's `id` in
`@minty/shared/faq`, for example `one-closing-a-day`) opens that question's tab with it expanded.
The English question, URL-encoded, still matches, so links made before then keep working; it is
compared, letters and digits only, against the **English** questions whatever language the page is
in. A value that matches nothing (a translated question reduces to nothing) opens the first tab with
nothing expanded. The query is read by a small component in its own Suspense boundary, after the
first render, so the rest of the list stays in the static HTML (`FaqCategories`).

**The FAQ's structured data** (2026-12-03): `/resources/faq` carries `FAQPage` JSON-LD, rendered by
the server from the same `landingFaq` (`src/lib/faqJsonLd.ts`). Answers are plain text; the roles
table is one sentence a row, `<permission>: <roles, comma-separated>.` It is for AI readers. Google
has shown FAQ rich results only for government and health sites since 2023, so expect no change
in search results from it.

The social card is `public/og-image.png`, a true 1200×630 PNG cropped from the hero art.

### Languages (2026-12-03)

English and, since 2026-12-07, Traditional Chinese for Hong Kong (`zh-hk`).

**What search engines are told** (2026-12-07, `src/lib/metadata.ts`, `src/i18n/alternates.ts`,
`src/app/sitemap.ts`). Every marketing page, in every language, has:

- its own canonical, in its own language (`https://www.dailyminty.com/zh-hk/pricing`);
- `hreflang` for every published language plus `x-default` at the English address: the same
  set on each language's copy;
- `og:locale` (its own) and `og:locale:alternate` (the others);
- `<html lang>` and JSON-LD `inLanguage` (`SoftwareApplication`, and `FAQPage` on the FAQ) with
  its language code;
- its title and description in its language.

The sitemap lists each page once per language, each with all languages as alternates. The Legal
centre is English only: one entry each, no `hreflang`. "Published" languages are the enabled
ones minus the test-only language, which is never in `hreflang` or the sitemap
(`publishedLocales()`). `robots.txt` is unchanged.

**The list.** `src/i18n/locales.ts` is the one list of languages. Routing (`next.config.ts`), the
static params (`app/[lang]/layout.tsx`), links, the switcher and the tests all read it. Each entry
has a URL segment (`zh-hk`), a BCP 47 code (`zh-HK`, for `<html lang>`), an Open Graph code
(`zh_HK`), its name in its own language, and `enabled`. A disabled language is not built, linked
or listed. To add one: an entry there plus its content. No other code changes.

**Addresses.**

| Address                     | What answers                                                    |
| --------------------------- | --------------------------------------------------------------- |
| `/pricing` (no prefix)      | English: `next.config.ts` rewrites it to `app/[lang]` with `en` |
| `/<segment>/pricing`        | that language                                                   |
| `/en`, `/en/...`            | 308 to the same address without `/en`, so English has one copy  |
| `/xx/...`, any unknown path | 404, with the site's not-found page                             |
| `/legal`, `/legal/*`        | English only, one address each (minty-web links to them)        |
| `/<segment>/legal/...`      | 404: the Legal centre is not built per language                 |

The rewrite is an `afterFiles` rewrite. It runs only when nothing on disk answered, so `/legal`,
`/api`, `/_next`, `sitemap.xml`, `robots.txt` and `public/` are never rewritten. It also runs before
dynamic routes, so `/pricing` is not taken for a language called "pricing". Nothing redirects by
browser language, IP or cookie, and no language is stored (it would be a Functional technology,
and the cookie dialog says the site uses none). The URL is the only source.

**Two root layouts.** `app/[lang]/layout.tsx` (marketing pages, every language) and
`app/(legal)/layout.tsx` (the Legal centre). Both render `components/layout/RootDocument.tsx`:
font, global CSS, metadata defaults, the `SoftwareApplication` JSON-LD and `ConsentProvider`.
The two cannot drift. Moving between a marketing page and a legal page reloads the whole page
(accepted). The consent cookie is on `Path=/`, so a choice holds on both.

**Links.** Every internal link is `@/i18n/LocaleLink`, which applies `localizedHref`. ESLint
refuses `next/link` anywhere else (`eslint.config.mjs`). No component writes a `/${lang}/...`
address. `localizedHref` leaves alone: external addresses, `#` and `mailto:`, the Legal centre,
and English. Log In and Sign up are external (the Minty app) and never localized.

**The switcher** (`components/layout/LanguageSwitcher.tsx`; redesigned 2026-12-10, owner).
Hong Kong visitors move between English and Chinese, so it stays in the header, as a secondary
control:

- **navbar (from md):** just before the Sign up / Log In buttons, set apart from the menu,
  smaller and greyer than it. It shows the current language's short name (`EN`, `繁中`;
  `short` in the language list) and no globe (owner, 2026-12-10). The list opens on hover and on
  keyboard focus, like Resources.
- **phone menu:** at its foot, below the buttons, with a globe (the row has no `EN` to say what
  it is).
- **not in the footer** (owner, 2026-12-10): the navbar and the phone menu are enough.

Every language is named in itself (English, 繁體中文 - `name` in the list), so someone on a page
they cannot read still finds their own. The current one is bold text, not a link. The others are
plain `<a hreflang>` links to the same page, always in the HTML, so crawlers follow them.
It is hidden while only one language is enabled, and always on the Legal centre.

**The test-only language.** `ENABLE_TEST_LOCALE=1` adds `test` (`/test/...`,
`<html lang="en-x-test">`). Its text is English, so it exists only to exercise the prefixes before
a translation does.

- It is server only.
- `playwright.config.ts` sets it for the dev server the e2e run starts.
- `next.config.ts` refuses to build on Vercel with it on.
- Never set it in production.
- A build without it has no `/test` page (check the `next build` route list).

**The 404** is `app/global-not-found.tsx`, for every address no route answers:

- an unknown path (`/no-such-page`, rewritten to `/en/no-such-page`);
- an unknown language (`/xx/pricing`);
- `/<segment>/legal/...`.

It returns HTTP 404 with the whole page in the server's HTML. It skips every layout, so it renders
`RootDocument` itself: same font, CSS, metadata defaults and cookie consent as every other page.

> **Experimental flag on: `experimental.globalNotFound` (`next.config.ts`, owner, 2026-12-03).**
> Next 16.4.6 still marks `global-not-found.js` experimental. It is on because, with the root
> layout under a dynamic segment (`app/[lang]`), a plain `not-found.tsx` reached the browser as an
> empty `<html id="__next_error__">` that JavaScript filled in: blank without it. That was a step
> back from a single root layout.
>
> **On every Next.js upgrade, check that:**
>
> - the flag still exists, or has become a stable convention, and the docs in
>   `node_modules/next/dist/docs` still describe it;
> - `/no-such-page` and `/xx/pricing` return 404 with "Return to Home" in the raw HTML.
>
> `e2e/locale.spec.ts` asserts both.

`next.config.mjs` became `next.config.ts` on 2026-12-03, so it can import the language list.

### The words of each language (2026-12-07)

**What is translated and what is shared.**

- `src/content/<lang>/` holds every visible word, alt text, aria label and page title: `shared`
  (navbar, footer, 404, cookie consent, video players), `home`, `pricing`, `learning`, `xero`,
  `faq`, `contact`.
- `src/content/en/` is the source. Its shape is the type every language must have
  (`src/content/types.ts`). A missing or extra key fails `type-check` and `build`. There is no
  runtime fallback to English.
- `src/config/` keeps what every language shares, once:
  - prices, plan names, the trial length;
  - URLs, e-mail addresses, images, video addresses and durations;
  - FAQ ids, tabs and layout, and the roles table's ticks;
  - guide codes, topic codes, `enabled` flags.

  The `src/config/*` builders (`landingContent(t)`, `getStartedContent(t)`, `faqItems(t)`, ...)
  join those with a language's words.

- Kept in English inside the translated sentence: Minty, Daily Minty, Daily Minty Limited, Xero,
  YouTube, Petty Cash, Payment Request, Super Minty, and the app's own button and role names
  (Save & Exit, Publish, CASHIER ...). The Legal centre and its documents are not translated.

**Marks in the text** (`src/i18n/format.ts`, `withLink.tsx`):

- `{name}` is a value the site fills in. Prices, days and plan names come from
  `src/config/pricing.ts`, so every language shows the same numbers.
- `[words]` is the words that become a link.
- `"\n"` is a line break.
- A `{ one, other }` pair is picked with `Intl.PluralRules`.

**The browser gets one language and only the sections it uses.** The root layouts provide
`shared`; a page adds its own (`<DictionaryProvider value={{ faq: t.faq }}>`). Client components
read the result with `useDict()`, which throws if a section was not provided. The whole dictionary
on every page would add about 11 kB (gzip).

**Translations come from a workbook.** `npm run i18n:import -- <workbook.xlsx> <segment>`
(`scripts/import-translations.mjs`, no dependency) writes `src/content/<segment>/index.ts`.

- **Which wording.** It uses the reviewer's wording where there is some, else the draft.
- **How a row finds its place.** Each English string, with sample values in its marks, is matched
  to the row whose English column says the same. Prices and names in the translation are turned
  back into marks.
- **What stops it.** It writes nothing if:
  - an English string has no row;
  - one English string has two different translations;
  - a translation uses a mark the page does not fill in;
  - a cookie category drops the Cookie Policy's name;
  - a highlighted word is not in its heading.
- **What it lists for a look:** rows it did not use, a dropped mark or number, and a protected
  word that was not kept in English.
- **Never edit the generated file.** Change the workbook, or the English, and run it again. When
  the English changes, the workbook's English column must change with it, or the import stops.

**Native-speaker review checklist** (a language is `enabled` only when its row is complete).

| Language | Workbook                                                          | Reviewed by native speaker               | Cookie consent text (owner)    |
| -------- | ----------------------------------------------------------------- | ---------------------------------------- | ------------------------------ |
| `zh-hk`  | `Minty_website_Cantonese_product_aware_review.xlsx`, 3 Dec 2026   | yes (owner, 2026-12-07)                  | open: see the work order's §12 |
| `zh-hk`  | `Minty_website_zh-hk_review_round2 (1).xlsx`, 8 Dec 2026, round 2 | yes: 19 rows changed (owner, 2026-12-08) | still open                     |

Round 2 (2026-12-08). The review workbook is generated from the text on the site, so column B is
what is live. The reviewer wrote the new wording in column D and left column C equal to B, so the
import used column D (owner). The 19 changes move spoken Cantonese towards written Chinese
(唔使 → 不用, 點樣 → 怎樣, 對唔上 → 對不上), in HM-011, HM-022, HM-043, HM-044, HM-046, HM-054,
HM-071, PR-041, PR-042, PR-071, LN-080, LN-082, FQ-011, FQ-108, FQ-110, FQ-111, FQ-118, FQ-119 and
FQ-400. They were taken as written, at the owner's word, including three that look like slips:

- FQ-400: "遠有問題？", probably for 還有問題？;
- PR-041: 排程 (scheduling) became 程序 (procedure);
- PR-042: 名錄 (directory) became 名稱 (names).

The round 1 notes below still apply to every other row.

Notes on `zh-hk`:

- **Style.** The draft is Hong Kong written Chinese (書面語). The reviewer's wording mixes in
  spoken Cantonese (點樣, 幫到你). It was kept as the file has it (owner, 2026-12-07).
- **Where the meaning differs from the English** (as the reviewed file has it):
  - `learning.groups.GS-07.subtitle` drops "cancel it when it's wrong";
  - `pricing.grid.note` drops "add the second for just HKD 120 more";
  - `learning.groups.GS-01.subtitle` drops "make Minty look like yours";
  - `faq.items.not-finished.question` asks "can I leave it for tomorrow?";
  - the FAQ questions are wrapped in 「」;
  - `home.how.steps.2.body` says payments are recorded, where the English says "pay".
- **Fonts.** Plus Jakarta Sans has no Chinese glyphs, so Chinese shows in the system's Chinese
  font (`next/font` loads the `latin` subset only).
- **Legal links.** In `zh-hk` the footer's legal labels say 英文版 themselves. Every link to the
  Legal centre from another language carries `hreflang="en"` and the "available in English only"
  sentence as its title.

**The contact form** sends topic codes and the page's language; the API answers with codes
(docs/contact-form-implementation.md).

### What a crawler reads (2026-12-03)

Search engines and AI crawlers that run no JavaScript (GPTBot, OAI-SearchBot, ClaudeBot,
PerplexityBot) read only the HTML the server sends. `npm run crawl:check`
(`scripts/crawl-check.mjs`) fetches every sitemap page from a **production** build with a plain
HTTP request and checks, for every page in every published language (since 2026-12-07):

- one `<h1>` per page;
- `<html lang>` is the page's language;
- exactly one canonical, the page's own address;
- `hreflang` for every published language plus `x-default`, the same on each copy (none on the
  Legal centre);
- on `/resources/faq`, every FAQ question and its whole answer (each paragraph, list item and
  roles-table row), in that language;
- on `/resources/xero-integration`, the Xero FAQ's questions and answers and every guide step body,
  in that language;
- on a non-English FAQ, none of three English answers (no English left behind).

The expected words are read from `src/content/<lang>` through the `src/config/*.ts` builders, the
same the pages render from.
`<script>` is removed first (the RSC payload and JSON-LD carry the same words, but they are not
page text). Run `npm run build` first: the script starts `next start` itself on 3100, or reads
`CRAWL_BASE_URL` if a server is already up. It is not a Playwright spec, because `next dev`
renders every request and hides the static-build problem. CI runs it in its own workflow,
`.github/workflows/crawl-check.yml` (never `ci.yml`, see `preview.yml`).

Baseline on 2026-12-03: FAQ questions 5/22, FAQ answers 0/22, Xero guide steps 0/8. The FAQ page's
static HTML held only a Suspense fallback, and closed accordion rows were not rendered at all.

Since 2026-12-03 every accordion renders every row, open or not: the FAQ page (all three tabs),
the Xero guide and the Xero FAQ. What the visitor does not see is `hidden` (the other tabs' rows,
closed answers), never left out. The learning videos (`Guide-Section.tsx`) still render their
player only on click, so no YouTube frame loads until asked.

**Known and accepted:** `AnimatedContent` and `FadeContent` (`src/animations/landing/`) start
every section with inline `visibility: hidden` until GSAP runs. The words are in the HTML, so
crawlers read them, but a visitor without JavaScript sees blank sections. Left as it is (no
redesign); the crawler check reads text whatever its visibility.

## Links

All in `src/config/site.ts`:

| What                                                                           | Where it goes                                                       |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Sign up (navbar, learning hero), Try it for free (pricing cards)               | `<HUB_URL>/signup` - `https://my.dailyminty.com/signup`             |
| Log In (navbar, phone menu, learning hero), Get started (home hero and banner) | `<HUB_URL>/login` - `https://my.dailyminty.com/login`               |
| Legal, Privacy (footer); privacy policy (contact form)                         | the Legal centre, `/legal` and `/legal/*` (since 2026-12-01; below) |
| Contact                                                                        | `mailto:hello@dailyminty.com`, WhatsApp, the contact page           |

The operator is **Daily Minty Limited** (`siteConfig.author`, since 2026-12-01; it was "Olive & Vine
HK"): the footer's copyright, the page metadata (`authors`, `creator`, `publisher`) and the JSON-LD
publisher all read it. `e2e/metadata.spec.ts` holds it, with the footer's legal links.

### The Legal centre (2026-12-01)

Modelled on xero.com/legal. `/legal` is the hub: a title, one line, and a card per published document
(title, one sentence, "Last updated" read from the document, a link). Each document has its own page:
`/legal/terms`, `/legal/privacy`, `/legal/cookies` (`/legal/beta-transition` once the Beta Transition
Terms are published). A page shows breadcrumbs back to the Legal centre, "Last updated ... · Version
...", a contents list of its sections (folded on a phone, a sticky side list from `lg`), the text with an
anchor on every section (`/legal/terms#7-fees-payment-and-taxes`), "Back to top" and the fingerprint.
No PDF and no archived versions yet (decided 2026-12-01). Every document - the Terms and Conditions, the Privacy Policy and the Cookie Policy - is set **justified** (paragraphs and list items; the user, 2026-12-09; `LegalDocumentPage`). `src/config/legal.ts` is the one list of
documents (hub, pages, footer, sitemap); `enabled: false` keeps an unpublished one off the site.

The **text is `@minty/shared/legal`'s** (v0.57, the user 2026-12-09; minty-web's until then): the
package holds the documents, versions and fingerprints, because minty-web's sign-up and acceptance
panel record which version a person agreed to. `src/lib/legal.ts` reads the current version from
`@minty/shared/legal/server` (no request to minty-web, no `LEGAL_SOURCE_URL`) and adds only an `id` to
each section heading (`withAnchors`); a kind with no current version fails the build. So a new document
version is a package release, and reaches this site when its `@minty/shared` pin moves.

The documents live only at `/legal/*`: `/terms`, `/privacy` and `/cookies` are 404, with **no
redirects** (the user, 2026-12-01). my.dailyminty.com and the old live sign-in page link to
`/legal/*` directly.

**The footer links Legal and Privacy only** (owner, 2026-12-09, on legal advice). "Privacy" stays
on its own: California's CalOPPA wants a homepage link containing the word "privacy" once the site
collects personal data from California residents (the US is planned), and Korea expects the
privacy policy to be easy to find. Terms and Cookies are reached through Legal (`enabled: false`
in `src/config/footer.ts`). Tests:
`e2e/legal.spec.ts` (the hub, each page, the old addresses 404, the contents and deep links on
desktop and a phone) and `e2e/metadata.spec.ts` (the footer's two legal links, and no Terms,
Cookies or Manage cookies there).

### Cookies and consent (owner, 2026-12-02)

The site puts the Cookie Policy into practice, starting here before the apps.

- **The choice:** one first-party cookie, `minty_consent` (`src/lib/consent.ts`), for 12 months,
  `SameSite=Lax`, and `Secure` on https. Its value is `{v, at, functional, analytics, marketing}`.
  `v` is the policy version (`POLICY_VERSION`, the policy's "Last updated" date, now
  `2026-11-28`).
  - Move `POLICY_VERSION` when minty-web publishes a new Cookie Policy. Everyone is asked again.
  - A cookie that cannot be read, or one for an older version, counts as "not decided". It is
    never taken as consent.
- **The categories** are the policy's own (§5).
  - **Necessary** is always on and is never stored: the contact form's send limit
    (`minty:contact:submissions` in localStorage).
  - **Functional** and **Analytics** are offered but unused today.
  - **Marketing** covers YouTube (owner's choice).
- **The banner** (`components/consent/CookieBanner.tsx`) shows until the visitor chooses.
  - Its buttons, Accept all, Reject optional and Manage, carry equal weight.
  - It spans the bottom of the screen on a phone and is a corner card from `md`.
  - It may cover the footer: the page ends at the footer, with nothing added below it (owner,
    2026-12-03). The banner has its own Manage button.
- **Manage cookies** (`CookiePreferencesDialog.tsx`) opens from the banner and from the **Manage
  cookies** button at the end of the Cookie Policy page (`/legal/cookies`). Until 2026-12-09 that
  button was in every page's footer. It moved on legal advice: Hong Kong has no cookie-specific
  rule, YouTube is the only optional technology, and the Cookie Policy is reachable from Legal on
  every page. **Serving EU visitors would need it on every page again.** The dialog's own sentence
  says where it is. Its zh-hk wording is the owner's (2026-12-09): 你可以隨時透過網站底部「法律文件」
  下的「Cookie 政策」頁面末尾的「管理 Cookie」更改你的選擇 - with "Cookie 政策" kept as the link.
  The next review workbook must carry it, or the import puts the old sentence back.
  - It is an in-page modal: Escape closes it, Tab stays inside, and focus returns to whatever
    opened it.
- **YouTube is gated** (§6). While Marketing is off, nothing from YouTube loads. The landing demo
  does not auto-play on scroll, and `DemoSection`, `VideoPlayer` and `VideoModal` show
  `YouTubeGate` in place of the iframe.
  - **Play this video** loads that one video this once.
  - **Always allow YouTube** turns Marketing on.
  - Posters still come from `img.youtube.com`, which is an image request.
- The state lives in `ConsentProvider` (in `RootDocument`, so in both root layouts), read through
  `useSyncExternalStore`. The server renders "not known yet", so there is no hydration mismatch and
  no banner flash for someone who has already chosen.
- **A new optional technology** (analytics, a tag) must load only when its category is on
  (`useConsent()`), and the dialog's wording must change with it.

### Ready for the launch (owner, 2026-12-10)

Prepared on `development` before the launch; production follows with the next merge to `main`.
Until then (held since 2026-10-26) Log In went to the beta app at `www.minty.oliveandvinehk.com`
and every sign-up button said "Join Waitlist" and opened a ClickUp form.

- **Log In** goes to `https://my.dailyminty.com/login`, and so does **Get started** (the home
  hero and the bottom banner; the user, 2026-12-16 - it went to sign-up).
- Every sign-up button goes to `https://my.dailyminty.com/signup`, worded by place:
  - **Sign up**: the navbar and the learning hero's first button;
  - (Get started - the home hero's big button and the bottom banner - went here until
    2026-12-16; it now goes to sign-in, above. Under the hero's buttons, two ticks:
    "{days}-day free trial" and "Syncs with Xero".)
  - **Try it for free**: the three pricing cards (they said "Try for free" until mid-July).
- **The address is one setting.** `HUB_URL`, default `https://my.dailyminty.com`, set in
  `site.ts`, `next.config.ts`'s `env` and `.env.example`. It replaced `WAITLIST_URL`, so an old
  value left on Vercel cannot point Log In at the beta app. Delete `WAITLIST_URL` and
  `NEXT_PUBLIC_WAITLIST_FORM_URL` from Vercel; nothing reads them now.
- **The pricing cards** show the price itself (HKD 280/mo, HKD 400/mo). Until now it was struck
  through beside "Free". The free-trial line under it is unchanged.
- **The selected Super Minty card**: its two small lines are full dark ink, not 80% (4.1:1, under
  AA for small text, now 6.2:1). The teal fill stays (owner, 2026-10-26).
- **The home banner** reads "Ready to start? / {days}-day free trial" (the pricing page's own
  "{days}-day free trial") with a Get started button. It said "Interested? / Keep me updated
  / Join the Waitlist" since it was added on 2026-07-29.
- **zh-hk wording is a draft awaiting review:**
  - 註冊 (Sign up);
  - 立即開始 (Get started, the hero and the banner);
  - 免費試用 (Try it for free);
  - {days} 日免費試用 / 同步至 Xero (the hero's two ticks);
  - 準備好開始了嗎？ / {days} 日免費試用 (the banner);
  - 繁體中文 / 繁中 (the language's name).

  The next review workbook must carry them, or the import stops on the changed English.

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
- `consent`: the banner, Reject/Accept, the YouTube gate on all three players, Manage cookies
  from the Cookie Policy page (focus back on Escape), the policy-version re-ask, and the fit at 360.
  `e2e/consent-cookie.ts` seeds a choice for specs that need YouTube allowed (`learning`).
- `locale`: the `/en` redirects (308) and no loop; the 404s; that `/legal`, the sitemap, robots,
  the API and `public/` answer as before; the test language's pages, links and switcher (desktop
  and phone); a cookie choice holding across the two root layouts; the zh-hk pages (language,
  canonical, links, switcher, FAQ deep link, the contact form in Chinese); the contact API's codes.
- `faq`: the tabs, the deep link by id, by English question and by an unknown value, the
  JSON-LD, and an answer from every tab in the server's HTML fetched without JavaScript.
- `contact`: see the contact doc.
- `metadata`: every page in every published language - its title and description, `<html lang>`,
  canonical, `og:locale` and the `hreflang` set; none on the Legal centre.
- `pages` and `links` run over every language's addresses (`e2e/routes.ts`), and the sitemap
  must list each page in each published language and never the test language.
- `pricing`.
- `responsive`: at 360, 768 and 1440, no sideways scroll and no text under 12px; at 360, every
  tap target is at least 44×44.

There are no unit tests. CI runs type-check, lint, `format:check` (Prettier, the app frontends'
settings), a production build and the e2e specs through the shared `next-web.yml@v1`, and
`npm run crawl:check` against a production build in `crawl-check.yml` (above).

## Open items

- **The FAQ follows the product** (rewritten 2026-10-26 against minty-petty-cash-api, -web and
  Minty's docs). It describes the code where the docs disagree: Xero is connected by Accountant
  and Admin, and publishing an edited day again can add new entries in Xero. Change an answer
  when the product changes; `src/config/faq.ts` holds the one roles table.
- **The mapping's other chips** on /resources/xero-integration (Minty teal `#3FCFC0`, red
  `#F0857C`, green `#8DC63F`) still carry white 12px text under AA.
- **The hero art's app screenshot** shows amounts as `HK$ 1,500.00`, the old symbol format. It
  is part of the image, so it needs a new export.

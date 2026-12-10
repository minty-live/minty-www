import { test, expect } from "@playwright/test";
import { siteConfig } from "../src/config/site";
import { localizedHref, publishedLocales } from "../src/i18n/locales";
import { languageAlternates, localeUrl } from "../src/i18n/alternates";

// Every page names itself to search engines: its own <title>, its own description and a
// canonical that points at ITSELF. Four pages were client components, which cannot export
// metadata, so they inherited the layout's - "Daily Minty", and a canonical pointing at the
// homepage, which tells Google they are duplicates of it.

// Since 2026-12-07 in every published language: the title and description are that language's,
// the canonical is that language's own address, og:locale is its own, and hreflang lists every
// language plus x-default - the same set on each copy (src/lib/metadata.ts).

type Dictionary = typeof import("../src/content/en").default;
type Section = "home" | "pricing" | "learning" | "faq" | "contact" | "xero";

const PAGES: { path: string; section: Section }[] = [
  { path: "/", section: "home" },
  { path: "/pricing", section: "pricing" },
  { path: "/resources/learning", section: "learning" },
  { path: "/resources/faq", section: "faq" },
  { path: "/resources/contact", section: "contact" },
  { path: "/resources/xero-integration", section: "xero" },
];

/** A language's text, by its folder: a new language needs no change here. */
async function dictionary(segment: string): Promise<Dictionary> {
  const loaded = await import(`../src/content/${segment}/index`);
  // Playwright compiles the spec to CommonJS, which can wrap the module's default once more.
  return loaded.default?.default ?? loaded.default;
}

for (const locale of publishedLocales()) {
  const descriptions = new Map<string, string>();

  for (const { path, section } of PAGES) {
    const address = localizedHref(path, locale.segment);

    test(`${address} has its own title, description, canonical and languages`, async ({ page }) => {
      const t = await dictionary(locale.segment);
      await page.goto(address);
      const meta = t[section].meta;
      // The pricing description fills in prices; the title never does.
      await expect(page).toHaveTitle(path === "/" ? meta.title : `${meta.title} | Daily Minty`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale.lang);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe(localeUrl(path, locale.segment));
      expect(await page.locator('meta[property="og:url"]').getAttribute("content")).toBe(canonical);
      expect(await page.locator('meta[property="og:locale"]').getAttribute("content")).toBe(
        locale.ogLocale,
      );

      const hreflang = await page
        .locator("link[rel=alternate][hreflang]")
        .evaluateAll((els) =>
          els.map((el) => [el.getAttribute("hreflang"), el.getAttribute("href")]),
        );
      expect(Object.fromEntries(hreflang)).toEqual(languageAlternates(path));

      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description, "a description").toBeTruthy();
      expect(description).not.toContain("{");
      for (const [other, seen] of descriptions) {
        expect(description, `same description as ${other}`).not.toBe(seen);
      }
      descriptions.set(path, description!);
    });
  }
}

test("the Legal centre is English only: no other languages listed", async ({ page }) => {
  await page.goto("/legal/terms");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("link[rel=alternate][hreflang]")).toHaveCount(0);
});

// The operator is Daily Minty Limited (since 2026-11-09): the footer's copyright, the page
// metadata and the JSON-LD publisher all name it, and nothing names the old operator. The
// footer links to the Legal centre and its three documents (2026-12-01).
test("names Daily Minty Limited as the operator and links every legal document", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Daily Minty Limited`);
  // The footer's legal links are Legal and Privacy only (owner, 2026-12-09, on legal advice:
  // CalOPPA wants a homepage link with the word "privacy"); Terms and Cookies are under Legal.
  for (const [name, href] of [
    ["Legal", siteConfig.legalUrl],
    ["Privacy", siteConfig.privacyUrl],
  ]) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  for (const name of ["Terms", "Cookies"]) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  await expect(footer.getByRole("button", { name: "Manage cookies" })).toHaveCount(0);
  // The Legal centre's pages since 2026-12-01 (their text is read from minty-web).
  expect([
    siteConfig.legalUrl,
    siteConfig.termsUrl,
    siteConfig.privacyUrl,
    siteConfig.cookieUrl,
  ]).toEqual(["/legal", "/legal/terms", "/legal/privacy", "/legal/cookies"]);

  for (const name of ["author", "creator", "publisher"]) {
    expect(await page.locator(`meta[name="${name}"]`).getAttribute("content"), name).toBe(
      "Daily Minty Limited",
    );
  }
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(JSON.parse(jsonLd!).publisher).toMatchObject({
    "@type": "Organization",
    name: "Daily Minty Limited",
  });

  // Nothing names the old operator, and since 2026-12-10 no link goes to the beta app
  // (www.minty.oliveandvinehk.com) or the ClickUp waitlist form.
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/Olive|K11/i);
  const hrefs = await page
    .locator("a[href]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs.filter((h) => /oliveandvinehk|clickup/i.test(h ?? ""))).toEqual([]);
  expect(hrefs).toContain("https://my.dailyminty.com/login");
  expect(hrefs).toContain("https://my.dailyminty.com/signup");
});

// Light only (owner, 2026-12-04): the apps follow a dark device from launch, the marketing site
// keeps its own warm palette and says so, so a browser that darkens sites on its own (Chrome's
// auto-dark, Samsung Internet) leaves it alone instead of half-inverting the art.
test("declares itself light-only to browsers that darken sites", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "only light");
});

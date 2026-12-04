import { test, expect } from "@playwright/test";
import { siteConfig } from "../src/config/site";

// Every page names itself to search engines: its own <title>, its own description and a
// canonical that points at ITSELF. Four pages were client components, which cannot export
// metadata, so they inherited the layout's - "Daily Minty", and a canonical pointing at the
// homepage, which tells Google they are duplicates of it.

const PAGES: { path: string; title: string }[] = [
  { path: "/", title: "Daily Minty" },
  { path: "/pricing", title: "Pricing | Daily Minty" },
  { path: "/resources/learning", title: "Learning | Daily Minty" },
  { path: "/resources/faq", title: "FAQ | Daily Minty" },
  { path: "/resources/contact", title: "Contact | Daily Minty" },
  { path: "/resources/xero-integration", title: "Xero Integration | Daily Minty" },
];

const descriptions = new Map<string, string>();

for (const { path, title } of PAGES) {
  test(`${path} has its own title, description and canonical`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toBe(path === "/" ? siteConfig.url : `${siteConfig.url}${path}`);
    expect(await page.locator('meta[property="og:url"]').getAttribute("content")).toBe(canonical);

    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description, "a description").toBeTruthy();
    for (const [other, seen] of descriptions) {
      expect(description, `same description as ${other}`).not.toBe(seen);
    }
    descriptions.set(path, description!);
  });
}

// The operator is Daily Minty Limited (since 2026-11-09): the footer's copyright, the page
// metadata and the JSON-LD publisher all name it, and nothing names the old operator. The
// footer links to the Legal centre and its three documents (2026-12-01).
test("names Daily Minty Limited as the operator and links every legal document", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Daily Minty Limited`);
  for (const [name, href] of [
    ["Legal", siteConfig.legalUrl],
    ["Terms", siteConfig.termsUrl],
    ["Privacy", siteConfig.privacyUrl],
    ["Cookies", siteConfig.cookieUrl],
  ]) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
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

  // Only the Log In address (a domain, held until the cutover) may still say oliveandvinehk.
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/Olive|K11/i);
});

// Light only (owner, 2026-12-04): the apps follow a dark device from launch, the marketing site
// keeps its own warm palette and says so, so a browser that darkens sites on its own (Chrome's
// auto-dark, Samsung Internet) leaves it alone instead of half-inverting the art.
test("declares itself light-only to browsers that darken sites", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "only light");
});

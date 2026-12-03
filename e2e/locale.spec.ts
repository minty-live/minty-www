import { test, expect, type Page } from "@playwright/test";
import { CONSENT_COOKIE } from "../src/lib/consent";

// Languages (2026-12-03, docs/features/site.md "Languages"). English stays at its un-prefixed
// addresses; /en/... redirects there; other languages are /<segment>/... . The dev server runs with
// ENABLE_TEST_LOCALE=1 (playwright.config.ts), so the test-only language "test" stands in for a
// real one: same text as English, html lang "en-x-test".

const banner = (page: Page) => page.getByRole("region", { name: "Cookie choices" });

test.describe("addresses", () => {
  for (const [from, to] of [
    ["/en", "/"],
    ["/en/pricing", "/pricing"],
    ["/en/resources/faq", "/resources/faq"],
    ["/en/legal/terms", "/legal/terms"],
  ]) {
    test(`${from} is a permanent redirect to ${to}`, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status()).toBe(308);
      expect(new URL(res.headers()["location"], "http://x").pathname).toBe(to);
    });
  }

  // The rewrite to /en/... is internal and the /en redirect is not run again on it: no loop.
  for (const path of ["/", "/pricing", "/en", "/en/pricing"]) {
    test(`${path} settles on one English page`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 2 });
      expect(res.status()).toBe(200);
      expect(await res.text()).toContain('<html lang="en"');
    });
  }

  for (const path of [
    "/xx/pricing",
    "/no-such-page",
    "/legal/no-such-document",
    "/test/legal/terms",
  ]) {
    test(`${path} is a 404 with the site's not-found page`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Return to Home" })).toBeVisible();
    });

    // The page is in the server's HTML, not filled in by JavaScript (app/global-not-found.tsx,
    // experimental.globalNotFound): no empty __next_error__ document.
    test(`${path} sends its 404 page whole, without JavaScript`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(404);
      const html = (await res.text()).replace(/<script[\s\S]*?<\/script>/g, "");
      expect(html).not.toContain("__next_error__");
      expect(html).toContain('<html lang="en"');
      expect(html).toContain("Return to Home");
    });
  }

  test("what is outside the languages answers as before", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("<urlset");
    // The sitemap is still English only (per-language entries come with Phase 4).
    expect(await sitemap.text()).not.toContain("/test");

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Disallow: /api/");

    expect((await request.get("/api/contact")).status()).toBe(405);

    const image = await request.get("/og-image.png");
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");

    const legal = await request.get("/legal/terms", { maxRedirects: 0 });
    expect(legal.status()).toBe(200);
  });
});

test.describe("the test language", () => {
  test("its pages carry its language and keep links in it", async ({ page }) => {
    const res = await page.goto("/test/pricing");
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-x-test");

    // Internal links stay in the language; the Legal centre is English only, at one address.
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link", { name: "Daily Minty home" })).toHaveAttribute(
      "href",
      "/test",
    );
    await expect(page.locator('footer a[href="/legal/terms"]')).toHaveCount(1);
    await expect(page.locator('a[href^="/test/legal"]')).toHaveCount(0);
  });

  test("the switcher goes to the same page in the other language", async ({ page }) => {
    await page.goto("/resources/faq");
    const toTest = page
      .getByRole("group", { name: "Language" })
      .getByRole("link", { name: "Test" });
    await expect(toTest).toHaveAttribute("href", "/test/resources/faq");
    await expect(toTest).toHaveAttribute("hreflang", "en-x-test");

    await toTest.click();
    await expect(page).toHaveURL(/\/test\/resources\/faq$/);
    const toEnglish = page
      .getByRole("group", { name: "Language" })
      .getByRole("link", { name: "English" });
    await expect(toEnglish).toHaveAttribute("href", "/resources/faq");
  });

  test("the switcher is in the phone menu too", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/pricing");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-menu").getByRole("link", { name: "Test" })).toHaveAttribute(
      "href",
      "/test/pricing",
    );
  });

  test("the Legal centre has no switcher", async ({ page }) => {
    await page.goto("/legal/terms");
    await expect(page.getByRole("group", { name: "Language" })).toHaveCount(0);
  });
});

test.describe("cookie consent across the two root layouts", () => {
  test("a choice made on a legal page holds on the marketing pages", async ({ page }) => {
    await page.goto("/legal/terms");
    await expect(banner(page)).toBeVisible();
    await banner(page).getByRole("button", { name: "Reject optional" }).click();
    await expect(banner(page)).toHaveCount(0);

    await page.goto("/pricing");
    await expect(page.locator("h1")).toBeVisible();
    await expect(banner(page)).toHaveCount(0);
    await page.goto("/test/pricing");
    await expect(page.locator("h1")).toBeVisible();
    await expect(banner(page)).toHaveCount(0);
  });

  test("a choice made on a marketing page holds on the legal pages", async ({ page }) => {
    await page.goto("/test");
    await expect(banner(page)).toBeVisible();
    await banner(page).getByRole("button", { name: "Accept all" }).click();
    await expect(banner(page)).toHaveCount(0);
    const cookie = (await page.context().cookies()).find((c) => c.name === CONSENT_COOKIE);
    expect(cookie?.path).toBe("/");

    await page.goto("/legal/privacy");
    await expect(page.locator("h1")).toBeVisible();
    await expect(banner(page)).toHaveCount(0);
  });
});

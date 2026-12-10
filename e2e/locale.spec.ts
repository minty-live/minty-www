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
    await expect(page.locator('footer a[href="/legal/privacy"]')).toHaveCount(1);
    await expect(page.locator('a[href^="/test/legal"]')).toHaveCount(0);
  });

  // The navbar's switcher (2026-12-10): a globe and the current language's short name, before
  // the buttons; its list opens on hover or focus and names every language in itself.
  test("the navbar switcher opens a list that goes to the same page", async ({ page }) => {
    await page.goto("/resources/faq");
    const nav = page.getByRole("navigation", { name: "Primary" });
    const button = nav.getByRole("button", { name: "Language: English" });
    await expect(button).toContainText("EN");
    await button.hover();
    const toTest = nav.getByRole("group", { name: "Language" }).getByRole("link", { name: "Test" });
    await expect(toTest).toBeVisible();
    await expect(toTest).toHaveAttribute("href", "/test/resources/faq");
    await expect(toTest).toHaveAttribute("hreflang", "en-x-test");
    // The current language is in the list too, as text, not a link.
    await expect(nav.locator('[aria-current="true"]', { hasText: "English" })).toHaveCount(1);

    await toTest.click();
    await expect(page).toHaveURL(/\/test\/resources\/faq$/);
    await expect(nav.getByRole("button", { name: "Language: Test" })).toContainText("TEST");
    await expect(nav.locator('a[hreflang="en"]', { hasText: "English" })).toHaveAttribute(
      "href",
      "/resources/faq",
    );
  });

  // Not in the footer (owner, 2026-12-10): the navbar and the phone menu carry it.
  test("the switcher is at the phone menu's foot, not in the footer", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/pricing");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-menu").getByRole("link", { name: "Test" })).toHaveAttribute(
      "href",
      "/test/pricing",
    );
    await expect(page.locator("footer").getByRole("link", { name: "Test" })).toHaveCount(0);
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

// Hong Kong, Traditional Chinese (2026-12-07): the first real language, from the translation
// workbook (scripts/import-translations.mjs). English stays the source of every sentence.
test.describe("Traditional Chinese (zh-hk)", () => {
  for (const path of [
    "/zh-hk",
    "/zh-hk/pricing",
    "/zh-hk/resources/learning",
    "/zh-hk/resources/faq",
    "/zh-hk/resources/xero-integration",
    "/zh-hk/resources/contact",
  ]) {
    test(`${path} is in Chinese, in its own language`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain('<html lang="zh-HK"');
      expect(html).toMatch(/<h1[^>]*>[\s\S]*?[一-鿿]/);
      // Its canonical is itself, never the English page.
      expect(html).toContain(`<link rel="canonical" href="https://www.dailyminty.com${path}"`);
    });
  }

  test("its links stay in Chinese, the Legal centre's go to the English pages", async ({
    page,
  }) => {
    await page.goto("/zh-hk/pricing");
    const nav = page.getByRole("navigation").first();
    await expect(nav.locator('a[href="/zh-hk/resources/faq"]').first()).toBeAttached();
    const privacy = page.locator('footer a[href="/legal/privacy"]');
    await expect(privacy).toHaveAttribute("hreflang", "en");
    await expect(page.locator('a[href^="/zh-hk/legal"]')).toHaveCount(0);
  });

  test("the switcher goes between English and Chinese on the same page", async ({ page }) => {
    await page.goto("/resources/faq");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await nav.getByRole("button", { name: "Language: English" }).hover();
    const toChinese = nav.getByRole("link", { name: "繁體中文" });
    await expect(toChinese).toHaveAttribute("href", "/zh-hk/resources/faq");
    await expect(toChinese).toHaveAttribute("hreflang", "zh-HK");
    await toChinese.click();
    await expect(page).toHaveURL(/\/zh-hk\/resources\/faq$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-HK");
    // On the Chinese page the button says 繁中.
    await expect(
      page
        .getByRole("navigation")
        .first()
        .getByRole("button", { name: /繁體中文/ }),
    ).toContainText("繁中");
  });

  test("an FAQ deep link by English question opens it on the Chinese page", async ({ page }) => {
    await page.goto(
      `/zh-hk/resources/faq?faqId=${encodeURIComponent("Can I do more than one closing a day?")}`,
    );
    await expect(page.locator("#faq-one-closing-a-day button[aria-expanded]")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  test("the contact form sends topic codes and shows its messages in Chinese", async ({ page }) => {
    await page.goto("/zh-hk/resources/contact");
    const topic = page.locator('form [name="topic"]');
    await expect(topic.locator("option")).toHaveCount(6);
    await expect(topic.locator('option[value="getting-started"]')).toBeAttached();
    await page.locator('form button[type="submit"]').click();
    // An empty required field says so in Chinese, not English.
    const problem = page.locator("#name-problem");
    await expect(problem).toBeVisible();
    await expect(problem).toHaveText(/[一-鿿]/);
  });
});

test.describe("the contact API answers in codes", () => {
  test("GET is refused with a code", async ({ request }) => {
    const res = await request.get("/api/contact");
    expect(res.status()).toBe(405);
    expect(await res.json()).toEqual({ error: "post_only" });
  });

  test("bad fields come back as one problem code each", async ({ request, baseURL }) => {
    // Its own X-Forwarded-For, so this POST has its own rate-limit bucket (as contact.spec.ts).
    const res = await request.post("/api/contact", {
      headers: {
        Origin: baseURL!,
        "Content-Type": "application/json",
        "X-Forwarded-For": `203.0.113.${Math.floor(Math.random() * 200) + 20}`,
      },
      data: {
        name: "",
        email: "x@",
        topic: "Getting started",
        message: "",
        renderedAt: Date.now() - 10_000,
        locale: "zh-hk",
      },
    });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.error).toBe("fix_fields");
    expect(body.fields).toEqual({
      name: { code: "empty" },
      email: { code: "emailIncomplete" },
      // The English label is no longer a topic: the form sends codes.
      topic: { code: "badTopic" },
      message: { code: "empty" },
    });
  });
});

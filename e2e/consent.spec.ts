import { test, expect, type Page } from "@playwright/test";
import { CONSENT_COOKIE, ALL_OPTIONAL, parseConsent } from "../src/lib/consent";
import { seedConsent, seedStaleConsent } from "./consent-cookie";

// The Cookie Policy in practice (2026-12-02): a first-visit banner, the Manage cookies dialog
// (banner and footer) and YouTube held back until the visitor allows Marketing or plays one video.

const banner = (page: Page) => page.getByRole("region", { name: "Cookie choices" });
const dialog = (page: Page) => page.getByRole("dialog", { name: "Manage cookies" });
const youtubeFrames = (page: Page) => page.locator('iframe[src*="youtube.com"]');

async function storedConsent(page: Page) {
  const cookie = (await page.context().cookies()).find((c) => c.name === CONSENT_COOKIE);
  return cookie ? parseConsent(cookie.value) : null;
}

async function scrollToDemo(page: Page) {
  await page.locator("#demo-title").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
}

test("the banner shows on a first visit and Reject optional keeps YouTube out", async ({
  page,
}) => {
  await page.goto("/");
  await expect(banner(page)).toBeVisible();

  await banner(page).getByRole("button", { name: "Reject optional" }).click();
  await expect(banner(page)).toHaveCount(0);
  expect(await storedConsent(page)).toEqual({
    functional: false,
    analytics: false,
    marketing: false,
  });

  await page.reload();
  await expect(page.locator("#demo-title")).toBeAttached();
  await expect(banner(page)).toHaveCount(0);

  // The demo no longer auto-loads YouTube when it scrolls into view.
  await scrollToDemo(page);
  await page.waitForTimeout(1500);
  await expect(youtubeFrames(page)).toHaveCount(0);

  // Play shows the gate; "Play this video" loads that one video and stores nothing.
  await page.getByRole("button", { name: "Play demo video" }).click();
  await expect(
    page.getByText("This video is hosted by YouTube, which may set cookies."),
  ).toBeVisible();
  await expect(youtubeFrames(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Play this video" }).click();
  await expect(youtubeFrames(page)).toHaveCount(1);
  expect((await storedConsent(page))?.marketing).toBe(false);
});

test("Accept all lets the demo load YouTube on its own", async ({ page }) => {
  await page.goto("/");
  await banner(page).getByRole("button", { name: "Accept all" }).click();
  expect(await storedConsent(page)).toEqual(ALL_OPTIONAL);

  await scrollToDemo(page);
  await expect(youtubeFrames(page)).toHaveCount(1);
});

test("Always allow YouTube on the gate turns Marketing on", async ({ page, context }) => {
  await seedConsent(context, { functional: false, analytics: false, marketing: false });
  await page.goto("/");
  await scrollToDemo(page);
  await page.getByRole("button", { name: "Play demo video" }).click();
  await page.getByRole("button", { name: "Always allow YouTube" }).click();
  await expect(youtubeFrames(page)).toHaveCount(1);
  expect((await storedConsent(page))?.marketing).toBe(true);
});

test("the guide player and the outcome modal are gated too", async ({ page, context }) => {
  await seedConsent(context, { functional: false, analytics: false, marketing: false });

  await page.goto("/resources/learning");
  const toggle = page.locator('[id^="guide-GS-"] button').first();
  await toggle.evaluate((n) => n.scrollIntoView({ block: "center" }));
  await toggle.click();
  const panel = page.locator(`#${await toggle.getAttribute("aria-controls")}`);
  await expect(panel.getByRole("button", { name: "Play this video" })).toBeVisible();
  await expect(youtubeFrames(page)).toHaveCount(0);
  await panel.getByRole("button", { name: "Play this video" }).click();
  await expect(panel.locator("iframe")).toHaveCount(1);

  await page.goto("/");
  // The cards fade in once scrolled to.
  await page.locator("#outcome-title").scrollIntoViewIfNeeded();
  await page.locator("section[aria-labelledby=outcome-title] button").first().click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByRole("button", { name: "Play this video" })).toBeVisible();
  await expect(youtubeFrames(page)).toHaveCount(0);
});

// Manage cookies is at the end of the Cookie Policy page since 2026-12-09, no longer in the footer.
test("Manage cookies on the Cookie Policy page changes the choice and gives focus back", async ({
  page,
  context,
}) => {
  await seedConsent(context, ALL_OPTIONAL);
  await page.goto("/legal/cookies");
  await expect(banner(page)).toHaveCount(0);

  const manage = page.getByRole("button", { name: "Manage cookies" });
  await manage.click();
  await expect(dialog(page)).toBeVisible();
  const marketing = dialog(page).getByRole("switch", { name: /Marketing/ });
  await expect(marketing).toBeChecked();
  await marketing.uncheck();
  await dialog(page).getByRole("button", { name: "Save choices" }).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await storedConsent(page)).toEqual({
    functional: true,
    analytics: true,
    marketing: false,
  });

  await manage.click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(manage).toBeFocused();
});

test("Manage from the banner opens the dialog with every optional category off", async ({
  page,
}) => {
  await page.goto("/");
  await banner(page).getByRole("button", { name: "Manage" }).click();
  await expect(dialog(page)).toBeVisible();
  for (const name of [/Functional/, /Analytics/, /Marketing/]) {
    await expect(dialog(page).getByRole("switch", { name })).not.toBeChecked();
  }
});

test("a choice made for an older policy version asks again", async ({ page, context }) => {
  await seedStaleConsent(context);
  await page.goto("/");
  await expect(banner(page)).toBeVisible();
});

test("while the banner shows, the page ends at the footer", async ({ page }) => {
  // The banner may cover the footer; nothing is added below it (owner, 2026-12-03).
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(banner(page)).toBeVisible();
    const gap = await page.evaluate(() => {
      const footer = document.querySelector("footer")!.getBoundingClientRect();
      return document.documentElement.scrollHeight - (footer.bottom + window.scrollY);
    });
    expect(Math.abs(gap)).toBeLessThan(1); // sub-pixel layout
  }
});

test("at 360px the banner and the dialog fit the screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(banner(page)).toBeVisible();
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits()).toBe(true);
  const box = await banner(page).boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);

  await banner(page).getByRole("button", { name: "Manage" }).click();
  await expect(dialog(page)).toBeVisible();
  const d = await dialog(page).boundingBox();
  expect(d!.x + d!.width).toBeLessThanOrEqual(360);
  expect(await fits()).toBe(true);
});

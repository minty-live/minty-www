import { test, expect } from "@playwright/test";
// /resources/faq: three tabs, and a deep link `?faqId=` that opens the tab holding that question with
// the question expanded. The value is the item's id, or (links made before 2026-12-03) the English
// question, URL-encoded. Nothing on this site builds such a link, but links from outside (mail,
// chat, the apps) may - this pins that behaviour.
//
// Every row of every tab is in the page (2026-12-03, for crawlers that run no JavaScript); the other
// tabs' rows are hidden, not absent. scripts/crawl-check.mjs checks the static HTML itself.

const PATH = "/resources/faq";
const BEGINNER = "not-finished";
const INTERMEDIATE = "one-closing-a-day";
const INTERMEDIATE_QUESTION = "Can I do more than one closing a day?";

const toggle = (page: import("@playwright/test").Page, id: string) =>
  page.locator(`#faq-${id} button[aria-expanded]`);

test("with no deep link the first tab shows, nothing expanded", async ({ page }) => {
  await page.goto(PATH);
  await expect(toggle(page, BEGINNER)).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(`#faq-${INTERMEDIATE}`)).toBeHidden();
});

test("a deep link by id opens its tab with the question expanded", async ({ page }) => {
  await page.goto(`${PATH}?faqId=${INTERMEDIATE}`);
  await expect(toggle(page, INTERMEDIATE)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`#faq-body-${INTERMEDIATE}`)).toBeVisible();
  await expect(page.locator(`#faq-${BEGINNER}`)).toBeHidden();
});

test("an old deep link by English question still opens it", async ({ page }) => {
  await page.goto(`${PATH}?faqId=${encodeURIComponent(INTERMEDIATE_QUESTION)}`);
  await expect(toggle(page, INTERMEDIATE)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`#faq-${BEGINNER}`)).toBeHidden();
});

test("a deep-linked question can be closed", async ({ page }) => {
  await page.goto(`${PATH}?faqId=${encodeURIComponent(INTERMEDIATE_QUESTION)}`);
  await expect(toggle(page, INTERMEDIATE)).toHaveAttribute("aria-expanded", "true");
  await toggle(page, INTERMEDIATE).click();
  await expect(toggle(page, INTERMEDIATE)).toHaveAttribute("aria-expanded", "false");
});

for (const value of ["No such question", "不存在的問題", "없는 질문"]) {
  test(`a deep link to no question (${value}) falls back to the first tab`, async ({ page }) => {
    await page.goto(`${PATH}?faqId=${encodeURIComponent(value)}`);
    await expect(toggle(page, BEGINNER)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("[id^='faq-body-']:visible")).toHaveCount(0);
  });
}

test("a question toggles, and switching tabs swaps the list", async ({ page }) => {
  await page.goto(PATH);
  await toggle(page, BEGINNER).click();
  await expect(toggle(page, BEGINNER)).toHaveAttribute("aria-expanded", "true");
  await toggle(page, BEGINNER).click();
  await expect(toggle(page, BEGINNER)).toHaveAttribute("aria-expanded", "false");

  await page.getByRole("button", { name: /intermediate/i }).click();
  await expect(toggle(page, INTERMEDIATE)).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(`#faq-${BEGINNER}`)).toBeHidden();
});

test("a malformed deep link does not break the page", async ({ page }) => {
  await page.goto(`${PATH}?faqId=100%`);
  await expect(toggle(page, BEGINNER)).toHaveAttribute("aria-expanded", "false");
});

test("a question keeps its spaces around the highlighted Xero", async ({ page }) => {
  await page.goto(PATH);
  await page.getByRole("button", { name: /accountant/i }).click();
  await expect(toggle(page, "export-ledger")).toContainText(
    "Q. Can I export to Xero or another accounting system?",
  );
});

test("the FAQPage JSON-LD carries every question, the roles table one sentence a row", async ({
  page,
}) => {
  await page.goto(PATH);
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const faq = blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "FAQPage");
  expect(faq).toBeTruthy();
  const names = faq.mainEntity.map((q: { name: string }) => q.name);
  expect(names).toContain(INTERMEDIATE_QUESTION);
  const roles = faq.mainEntity.find((q: { name: string }) =>
    q.name.startsWith("Why do different users see"),
  );
  expect(roles.acceptedAnswer.text).toContain("Publish to Xero: ACCOUNTANT, ADMIN.");
});

test("without JavaScript the server's HTML holds an answer from every tab", async ({ request }) => {
  // What a crawler that runs no JavaScript reads. The JSON-LD repeats every answer, so <script>
  // blocks are cut first: the answers must be in the page itself, not only in the structured data.
  // The answers come from the page's own FAQPage JSON-LD: English is @minty/shared/faq, TypeScript
  // under node_modules, which Playwright never compiles (so this spec cannot import the FAQ).
  const response = await request.get(PATH);
  expect(response.status()).toBe(200);
  const raw = await response.text();
  const ld = [...raw.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]))
    .find((d) => d["@type"] === "FAQPage");
  const answerOf = (question: string): string =>
    ld.mainEntity.find((q: { name: string }) => q.name === question).acceptedAnswer.text;
  const html = raw
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
  // one question from each tab, each answered in a single paragraph
  for (const question of [
    "Do I have to close at the same time every day?",
    INTERMEDIATE_QUESTION,
    "Does my company's currency have to match Xero's?",
  ]) {
    expect(html, question).toContain(answerOf(question));
  }
});

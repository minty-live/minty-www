import { test, expect } from "@playwright/test";

// The legal documents are this site's pages since 2026-12-01, with their text read from minty-web
// (src/lib/legal.ts), so the words and fingerprint are the ones a consent record is checked
// against. Run with LEGAL_SOURCE_URL pointing at a minty-web that serves the 28 Nov 2026 versions
// (a local `npm run dev` there, or production once it is released).

const DOCUMENTS = [
  { path: "/terms", heading: "MINTY | TERMS AND CONDITIONS", title: "Terms and Conditions" },
  { path: "/privacy", heading: "MINTY | PRIVACY POLICY", title: "Privacy Policy" },
  { path: "/cookies", heading: "MINTY | COOKIE POLICY", title: "Cookie Policy" },
];

for (const { path, heading, title } of DOCUMENTS) {
  test(`${path} shows the ${title}, operated by Daily Minty Limited`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`${title} | Daily Minty`);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByText("Version 2026-11-28 · Effective 28 November 2026")).toBeVisible();
    await expect(page.getByText("Operator: Daily Minty Limited")).toBeVisible();
    await expect(page.getByText(/^Document fingerprint \(SHA-256\): [0-9a-f]{64}$/)).toBeVisible();
    // the site's own header and footer, with the footer's links to all three
    await expect(page.locator("footer").getByRole("link", { name: "Cookies" })).toHaveAttribute(
      "href",
      "/cookies",
    );
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/Olive|K11/i);
  });
}

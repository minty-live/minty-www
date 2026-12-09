import { test, expect } from "@playwright/test";

// The Legal centre (2026-12-01, modelled on xero.com/legal): /legal lists the documents, and each
// document has its own page with breadcrumbs, a contents list and an anchor on every section.
// Their text is @minty/shared/legal's (src/lib/legal.ts), so the words and fingerprint are the
// ones a consent record is checked against. The pinned package holds the 28 Nov 2026 versions.

const DOCUMENTS = [
  { path: "/legal/terms", heading: "MINTY | TERMS AND CONDITIONS", title: "Terms and Conditions" },
  { path: "/legal/privacy", heading: "MINTY | PRIVACY POLICY", title: "Privacy Policy" },
  { path: "/legal/cookies", heading: "MINTY | COOKIE POLICY", title: "Cookie Policy" },
];

test("the Legal centre lists every document with its date and a link", async ({ page }) => {
  const response = await page.goto("/legal");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Legal centre | Daily Minty");
  await expect(page.getByRole("heading", { level: 1, name: "Legal centre" })).toBeVisible();
  const list = page.getByRole("list", { name: "Legal documents" });
  for (const { path, title } of DOCUMENTS) {
    const item = list
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name: title }) });
    await expect(item).toContainText("Last updated 28 November 2026");
    await expect(item.getByRole("link", { name: `Read the ${title}` })).toHaveAttribute(
      "href",
      path,
    );
  }
  // Not published yet: listed only once its page exists.
  await expect(list.getByText("Beta Transition Terms")).toHaveCount(0);
});

for (const { path, heading, title } of DOCUMENTS) {
  test(`${path} shows the ${title}, operated by Daily Minty Limited`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`${title} | Daily Minty`);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link", { name: "Legal centre" })).toHaveAttribute(
      "href",
      "/legal",
    );
    await expect(crumbs).toContainText(title);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(
      page.getByText("Last updated 28 November 2026 · Version 2026-11-28"),
    ).toBeVisible();
    await expect(page.getByText("Operator: Daily Minty Limited")).toBeVisible();
    await expect(page.getByText(/^Document fingerprint \(SHA-256\): [0-9a-f]{64}$/)).toBeVisible();
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/Olive|K11/i);
  });

  test(`${path}: no other address serves it (no redirects, the user 2026-12-01)`, async ({
    request,
  }) => {
    const old = path.replace("/legal", "");
    const response = await request.get(old, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
}

test("the Terms and the Privacy Policy are justified, the Cookie Policy is not (the user, 2026-12-09)", async ({
  page,
}) => {
  for (const [path, align] of [
    ["/legal/terms", "justify"],
    ["/legal/privacy", "justify"],
    ["/legal/cookies", "start"],
  ] as const) {
    await page.goto(path);
    const aligns = await page
      .locator("article p, article li")
      .evaluateAll((els) => [...new Set(els.map((el) => getComputedStyle(el).textAlign))]);
    expect(aligns, path).toEqual([align]);
  }
});

test("the contents list links to every section, and a deep link opens at it", async ({ page }) => {
  await page.goto("/legal/terms");
  // Desktop: the contents stand beside the text.
  const contents = page.getByRole("navigation", { name: "Contents" });
  await expect(contents.getByRole("link")).toHaveCount(29);
  const fees = contents.getByRole("link", { name: "7. Fees, Payment and Taxes" });
  await expect(fees).toHaveAttribute("href", "#7-fees-payment-and-taxes");
  await fees.click();
  await expect(page).toHaveURL(/#7-fees-payment-and-taxes$/);
  const heading = page.locator('[id="7-fees-payment-and-taxes"]');
  await expect(heading).toHaveText("7. Fees, Payment and Taxes");
  await expect(heading).toBeInViewport();
});

test("on a phone the contents fold away and still reach every section", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/legal/terms");
  const details = page.locator("details").filter({ hasText: "Contents" });
  await details.locator("summary").click();
  await details.getByRole("link", { name: "7. Fees, Payment and Taxes" }).click();
  await expect(page.locator('[id="7-fees-payment-and-taxes"]')).toBeInViewport();
});

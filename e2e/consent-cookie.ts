// Seeds the site's cookie choice (src/lib/consent.ts) so a spec can test what it tested before the
// banner and the YouTube gate existed, without clicking through them first.

import type { BrowserContext } from "@playwright/test";
import { BASE_URL } from "../playwright.config";
import { CONSENT_COOKIE, serializeConsent, type Consent } from "../src/lib/consent";

export async function seedConsent(context: BrowserContext, consent: Consent): Promise<void> {
  await context.addCookies([
    { name: CONSENT_COOKIE, value: serializeConsent(consent), url: BASE_URL },
  ]);
}

/** A cookie in the right shape but for an older policy version. */
export async function seedStaleConsent(context: BrowserContext): Promise<void> {
  const value = encodeURIComponent(
    JSON.stringify({
      v: "2000-01-01",
      at: "2000-01-01T00:00:00.000Z",
      functional: true,
      analytics: true,
      marketing: true,
    }),
  );
  await context.addCookies([{ name: CONSENT_COOKIE, value, url: BASE_URL }]);
}

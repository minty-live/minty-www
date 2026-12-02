/**
 * The visitor's cookie choice (2026-12-02): the Cookie Policy's "Manage cookies" control, in one
 * first-party cookie. Necessary technologies need no choice and are never stored here; the three
 * optional categories are the policy's own (§5). YouTube embeds are Marketing.
 *
 * The cookie names the policy version it answers. A newer policy (POLICY_VERSION moves with the
 * text's "Last updated" date in minty-web's lib/legal/documents/cookies/) asks again, and so does a
 * cookie that cannot be read: it is never taken as consent.
 */

export const CONSENT_COOKIE = "minty_consent";
export const POLICY_VERSION = "2026-11-28";
const MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export interface Consent {
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export const ALL_OPTIONAL: Consent = { functional: true, analytics: true, marketing: true };
export const NECESSARY_ONLY: Consent = { functional: false, analytics: false, marketing: false };

/** The raw cookie value, or "" when there is none. */
export function readConsentCookie(cookieHeader: string): string {
  for (const part of cookieHeader.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === CONSENT_COOKIE) return rest.join("=");
  }
  return "";
}

/** The stored choice, or null when none was made for this policy version. */
export function parseConsent(raw: string): Consent | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(decodeURIComponent(raw));
    if (typeof data !== "object" || data === null) return null;
    const d = data as Record<string, unknown>;
    if (d.v !== POLICY_VERSION) return null;
    if (
      typeof d.functional !== "boolean" ||
      typeof d.analytics !== "boolean" ||
      typeof d.marketing !== "boolean"
    ) {
      return null;
    }
    return { functional: d.functional, analytics: d.analytics, marketing: d.marketing };
  } catch {
    return null; // Unreadable: ask again rather than guess.
  }
}

export function serializeConsent(consent: Consent, at: Date = new Date()): string {
  return encodeURIComponent(
    JSON.stringify({ v: POLICY_VERSION, at: at.toISOString(), ...consent }),
  );
}

// A tiny external store, so React reads the cookie through useSyncExternalStore: the server
// renders "not known yet" and the browser fills in the choice without a hydration mismatch.
const listeners = new Set<() => void>();

export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function consentSnapshot(): string {
  return readConsentCookie(document.cookie);
}

export function writeConsent(consent: Consent): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${CONSENT_COOKIE}=${serializeConsent(consent)}; Path=/; Max-Age=${MAX_AGE_SECONDS}` +
    `; SameSite=Lax${secure}`;
  for (const listener of listeners) listener();
}

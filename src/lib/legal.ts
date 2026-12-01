import "server-only";

import { siteConfig } from "@/config/site";

/**
 * The legal documents this site shows at /terms, /privacy and /cookies (2026-12-01).
 *
 * The TEXT is not this site's: minty-web (my.dailyminty.com) owns the documents, their versions
 * and their fingerprints, because sign-up and the acceptance panel record which version a person
 * agreed to. This reads the live version from minty-web's `/api/legal/<kind>/current` when the
 * page is built, and again at most once an hour (`REVALIDATE_SECONDS`), so there is ONE copy of
 * every word and the fingerprint printed here is the one a consent row is checked against.
 *
 * The `html` comes from minty-web's renderer (lib/legal/render.ts there), which HTML-escapes the
 * Markdown before applying its four constructs - that is why the page may inject it.
 *
 * Fails loudly: an answer that is not a document throws. At build time that stops the build; on a
 * background refresh Next keeps serving the last good page.
 */

export const LEGAL_KINDS = ["terms", "privacy", "cookies"] as const;
export type LegalKind = (typeof LEGAL_KINDS)[number];

/** How long a page may show the text before it is read again. */
export const REVALIDATE_SECONDS = 3600;

export type LegalDocument = {
  kind: LegalKind;
  version: string;
  html: string;
  sha256: string;
  effective_date: string | null;
};

export async function fetchLegalDocument(kind: LegalKind): Promise<LegalDocument> {
  const url = `${siteConfig.legalSourceUrl}/api/legal/${kind}/current`;
  const response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
  if (!response.ok) {
    throw new Error(`Legal: ${url} answered ${response.status}`);
  }
  const body = (await response.json()) as Partial<LegalDocument>;
  if (
    body.kind !== kind ||
    typeof body.version !== "string" ||
    typeof body.html !== "string" ||
    !/^[0-9a-f]{64}$/.test(body.sha256 ?? "")
  ) {
    throw new Error(`Legal: ${url} did not answer a ${kind} document`);
  }
  return {
    kind,
    version: body.version,
    html: body.html,
    sha256: body.sha256!,
    effective_date: typeof body.effective_date === "string" ? body.effective_date : null,
  };
}

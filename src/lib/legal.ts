import "server-only";

import { siteConfig } from "@/config/site";
import type { LegalKind } from "@/config/legal";

/**
 * The legal documents this site shows in its Legal centre (/legal/*, 2026-12-01).
 *
 * The TEXT is not this site's: minty-web (my.dailyminty.com) owns the documents, their versions
 * and their fingerprints, because sign-up and the acceptance panel record which version a person
 * agreed to. This reads the live version from minty-web's `/api/legal/<kind>/current` when the
 * page is built, and again at most once an hour (`REVALIDATE_SECONDS`), so there is ONE copy of
 * every word and the fingerprint printed here is the one a consent row is checked against.
 *
 * The `html` comes from minty-web's renderer (lib/legal/render.ts there), which HTML-escapes the
 * Markdown before applying its four constructs - that is why the page may inject it. The only
 * thing added here is an `id` on each section heading (`withAnchors`), built from text that is
 * already escaped, for the contents list and deep links (/legal/terms#7-fees-payment-and-taxes).
 *
 * Fails loudly: an answer that is not a document throws. At build time that stops the build; on a
 * background refresh Next keeps serving the last good page.
 */

/** How long a page may show the text before it is read again. */
export const REVALIDATE_SECONDS = 3600;

export type LegalSection = { id: string; title: string };

export type LegalDocument = {
  kind: LegalKind;
  version: string;
  /** The document with an `id` on every section heading. */
  html: string;
  /** The section headings, in order, for the contents list. */
  sections: LegalSection[];
  sha256: string;
  effective_date: string | null;
};

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
};

/** The heading's words as plain text: tags dropped, the five escapes undone. */
function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;|&lt;|&gt;|&quot;|&#x27;/g, (e) => ENTITIES[e])
    .trim();
}

/** "7. Fees, Payment and Taxes" -> "7-fees-payment-and-taxes". */
export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

/** Give every `<h2>` an id (unique within the document) and list them. */
export function withAnchors(html: string): { html: string; sections: LegalSection[] } {
  const sections: LegalSection[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_match, inner: string) => {
    const title = plainText(inner);
    let id = slugify(title);
    for (let n = 2; used.has(id); n++) id = `${slugify(title)}-${n}`;
    used.add(id);
    sections.push({ id, title });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, sections };
}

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
  const { html, sections } = withAnchors(body.html);
  return {
    kind,
    version: body.version,
    html,
    sections,
    sha256: body.sha256!,
    effective_date: typeof body.effective_date === "string" ? body.effective_date : null,
  };
}

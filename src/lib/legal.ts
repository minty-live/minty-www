import "server-only";

import { getCurrent } from "@minty/shared/legal/server";

import type { LegalKind } from "@/config/legal";

/**
 * The legal documents this site shows in its Legal centre (/legal/*, 2026-12-01).
 *
 * The TEXT is `@minty/shared/legal`'s (v0.57, the user 2026-12-09): the package holds the
 * documents, their versions and their fingerprints, which minty-web's sign-up and acceptance
 * panel record against - so the words and the fingerprint printed here are the ones a consent row
 * is checked against, with no request to minty-web. A new version reaches this site when its pin
 * of `@minty/shared` moves.
 *
 * The `html` comes from the package's renderer, which HTML-escapes the Markdown before applying
 * its four constructs - that is why the page may inject it. The only thing added here is an `id`
 * on each section heading (`withAnchors`), built from text that is already escaped, for the
 * contents list and deep links (/legal/terms#7-fees-payment-and-taxes).
 *
 * Fails loudly: a kind the package holds no current version of throws, which stops the build.
 */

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

export function readLegalDocument(kind: LegalKind): LegalDocument {
  const body = getCurrent(kind);
  if (!body) throw new Error(`Legal: @minty/shared holds no current ${kind} document`);
  const { html, sections } = withAnchors(body.html);
  return {
    kind,
    version: body.version,
    html,
    sections,
    sha256: body.sha256,
    effective_date: body.effective_date,
  };
}

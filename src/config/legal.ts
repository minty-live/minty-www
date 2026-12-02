/**
 * The legal documents this site shows - one list for the Legal centre (/legal), each document's
 * page, the footer and the sitemap (2026-12-01, modelled on xero.com/legal).
 *
 * The TEXT is minty-web's (src/lib/legal.ts reads it); this list only names, describes and places
 * each document. A document with `enabled: false` has no page and is not listed yet.
 */

export type LegalKind = "terms" | "privacy" | "cookies" | "beta-transition";

export interface LegalDocumentEntry {
  kind: LegalKind;
  /** This site's address for it. */
  path: string;
  /** As the page, the hub and the breadcrumbs name it. */
  title: string;
  /** One sentence for the hub and the page's meta description. */
  description: string;
  enabled: boolean;
}

export const LEGAL_CENTRE = {
  path: "/legal",
  title: "Legal centre",
  intro: "The terms and policies that apply when you use Minty, operated by Daily Minty Limited.",
} as const;

export const legalDocuments: LegalDocumentEntry[] = [
  {
    kind: "terms",
    path: "/legal/terms",
    title: "Terms and Conditions",
    description:
      "The terms that govern access to and use of Minty, operated by Daily Minty Limited.",
    enabled: true,
  },
  {
    kind: "privacy",
    path: "/legal/privacy",
    title: "Privacy Policy",
    description: "How Daily Minty Limited handles personal data in connection with Minty.",
    enabled: true,
  },
  {
    kind: "cookies",
    path: "/legal/cookies",
    title: "Cookie Policy",
    description:
      "How we use cookies and similar technologies across our websites and the Minty service.",
    enabled: true,
  },
  {
    // Its text is minty-web's beta-transition/2026-11-28 (pinned 2026-12-02); listed once the owner
    // says to publish. The live system is not changed (owner, 2026-12-02).
    kind: "beta-transition",
    path: "/legal/beta-transition",
    title: "Beta Transition Terms",
    description:
      "What happens to an existing beta account and its data when it moves to the full Minty service.",
    enabled: false,
  },
];

export function getLegalDocument(kind: LegalKind): LegalDocumentEntry {
  const entry = legalDocuments.find((d) => d.kind === kind);
  if (!entry || !entry.enabled) throw new Error(`Legal: no published ${kind} document`);
  return entry;
}

export function getPublishedLegalDocuments(): LegalDocumentEntry[] {
  return legalDocuments.filter((d) => d.enabled);
}

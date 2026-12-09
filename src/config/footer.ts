import { siteConfig } from "./site";
import type { Dictionary } from "@/content/types";

/** A footer label: a key of shared.footer in the dictionary, or a name kept as it is (YouTube). */
export type FooterLabel = { key: keyof Dictionary["shared"]["footer"] } | { name: string };

export interface FooterChildLink {
  key: string;
  label: FooterLabel;
  href: string;
  external?: boolean;
  enabled: boolean;
}
export interface FooterLink {
  key: string;
  label: FooterLabel;
  /** In the Legal centre, which is English only: other languages say so beside it. */
  englishOnly?: boolean;
  href: string;
  external?: boolean;
  style: "text" | "button";
  enabled: boolean;
  children?: FooterChildLink[];
}

// The legal links are Legal and Privacy only (owner, 2026-12-09, on legal advice): "Privacy" stays
// on its own because California (CalOPPA) wants a homepage link with the word "privacy", and
// Korea expects the privacy policy to be easy to find. Terms and Cookies are reached through Legal.
export const footerLinks: FooterLink[] = [
  {
    key: "legal",
    label: { key: "legal" },
    englishOnly: true,
    href: siteConfig.legalUrl,
    style: "text",
    enabled: true,
  },
  {
    key: "terms",
    label: { key: "terms" },
    englishOnly: true,
    href: siteConfig.termsUrl,
    style: "text",
    enabled: false,
  },
  {
    key: "privacy",
    label: { key: "privacy" },
    englishOnly: true,
    href: siteConfig.privacyUrl,
    style: "text",
    enabled: true,
  },
  {
    key: "cookies",
    label: { key: "cookies" },
    englishOnly: true,
    href: siteConfig.cookieUrl,
    style: "text",
    enabled: false,
  },
  {
    key: "contact",
    label: { key: "contact" },
    href: `mailto:${siteConfig.contactEmail}`,
    style: "text",
    enabled: true,
  },
  {
    key: "youtube",
    label: { name: "YouTube" },
    href: "https://www.youtube.com/@DailyMinty",
    external: true,
    style: "text",
    enabled: true,
  },
  {
    key: "instagram",
    label: { name: "Instagram" },
    href: "https://www.instagram.com/dailymintyglobal/",
    external: true,
    style: "text",
    enabled: true,
  },
];

export function getVisibleFooterLinks(): FooterLink[] {
  return footerLinks
    .filter((l) => l.enabled)
    .map((l) => ({ ...l, children: l.children?.filter((c) => c.enabled) }));
}

/** A footer link's text in the page's language. */
export function footerLabel(label: FooterLabel, t: Dictionary): string {
  return "key" in label ? t.shared.footer[label.key] : label.name;
}

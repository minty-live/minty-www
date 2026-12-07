import RootDocument, { rootMetadata, rootViewport } from "@/components/layout/RootDocument";
import { DEFAULT_LOCALE, localeBySegment } from "@/i18n/locales";
import { english } from "@/content";

/**
 * The root layout of the Legal centre (/legal, /legal/*): English only, at one address each,
 * because minty-web links to them (its lib/legal/paths.ts). It has no language segment, so it is a
 * root layout of its own beside app/[lang]/layout.tsx; both render RootDocument, so the font, CSS,
 * metadata defaults, JSON-LD and cookie consent are the same.
 */
export const metadata = rootMetadata(english, localeBySegment(DEFAULT_LOCALE));
export const viewport = rootViewport;

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="en" locale={DEFAULT_LOCALE} localized={false} dictionary={english}>
      {children}
    </RootDocument>
  );
}

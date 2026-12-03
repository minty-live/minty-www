import RootDocument, { rootMetadata, rootViewport } from "@/components/layout/RootDocument";
import { enabledLocales } from "@/i18n/locales";

/**
 * The root layout of every marketing page, in every language (2026-12-03). English is served at
 * the un-prefixed addresses by next.config.ts's rewrite to /en/...; another language is
 * /<segment>/... . Every enabled language is built statically, and nothing else is: an address
 * that names no language never reaches here (the rewrite sends it to /en/..., which no route
 * answers, so app/global-not-found.tsx does).
 */
export const metadata = rootMetadata;
export const viewport = rootViewport;

export const dynamicParams = false;

export function generateStaticParams() {
  return enabledLocales().map((l) => ({ lang: l.segment }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = enabledLocales().find((l) => l.segment === lang)!;
  return (
    <RootDocument lang={locale.lang} locale={locale.segment} localized>
      {children}
    </RootDocument>
  );
}

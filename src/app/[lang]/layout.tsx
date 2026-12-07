import type { Metadata } from "next";
import RootDocument, { rootMetadata, rootViewport } from "@/components/layout/RootDocument";
import { enabledLocales, localeBySegment } from "@/i18n/locales";
import { getDictionary } from "@/content";

/**
 * The root layout of every marketing page, in every language (2026-12-03). English is served at
 * the un-prefixed addresses by next.config.ts's rewrite to /en/...; another language is
 * /<segment>/... . Every enabled language is built statically, and nothing else is: an address
 * that names no language never reaches here (the rewrite sends it to /en/..., which no route
 * answers, so app/global-not-found.tsx does).
 */
export const viewport = rootViewport;

export const dynamicParams = false;

export function generateStaticParams() {
  return enabledLocales().map((l) => ({ lang: l.segment }));
}

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return rootMetadata(await getDictionary(lang), localeBySegment(lang));
}

export default async function LangLayout({
  children,
  params,
}: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  const locale = localeBySegment(lang);
  return (
    <RootDocument
      lang={locale.lang}
      locale={locale.segment}
      localized
      dictionary={await getDictionary(lang)}
    >
      {children}
    </RootDocument>
  );
}

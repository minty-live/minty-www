import type { Metadata } from "next";
import RootDocument, { rootMetadata, rootViewport } from "@/components/layout/RootDocument";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { DEFAULT_LOCALE, localeBySegment } from "@/i18n/locales";
import { english } from "@/content";

/**
 * The site's one 404 (2026-12-03): every address no route answers - an unknown path, an unknown
 * language (/xx/pricing is rewritten to /en/xx/pricing and matches nothing), /<lang>/legal/... .
 *
 * Next's global-not-found.js, behind `experimental.globalNotFound` in next.config.ts. The root
 * layout sits under a dynamic segment (app/[lang]), and with that a plain not-found.tsx reached
 * the browser as an empty document filled in by JavaScript (`<html id="__next_error__">`): blank
 * without it. This one is sent whole by the server.
 *
 * It skips every layout, so it imports what it needs itself: RootDocument, which brings the font
 * (next/font), globals.css, the metadata defaults and cookie consent - the same document as the
 * two root layouts. English, as the page was before.
 */
export const metadata: Metadata = rootMetadata(english, localeBySegment(DEFAULT_LOCALE));
export const viewport = rootViewport;

export default function GlobalNotFound() {
  return (
    <RootDocument lang="en" locale={DEFAULT_LOCALE} localized={false} dictionary={english}>
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Container className="text-center">
          <h1 className="text-6xl font-extrabold text-ink mb-4">404</h1>
          <p className="text-lg text-ink-soft mb-8">{english.shared.notFound.message}</p>
          <Button href="/" variant="primary">
            {english.shared.notFound.home}
          </Button>
        </Container>
      </div>
    </RootDocument>
  );
}

import type { Metadata } from "next";
import Link from "@/i18n/LocaleLink";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import { LEGAL_CENTRE, getPublishedLegalDocuments } from "@/config/legal";
import { fetchLegalDocument } from "@/lib/legal";
import { englishPageMetadata } from "@/lib/metadata";

// Each entry's date is read from its document (src/lib/legal.ts), at most once an hour.
export const revalidate = 3600;

export const metadata: Metadata = englishPageMetadata({
  title: LEGAL_CENTRE.title,
  description: LEGAL_CENTRE.intro,
  path: LEGAL_CENTRE.path,
});

/**
 * The Legal centre (2026-12-01, modelled on xero.com/legal): a title, one line, and every
 * published document with its one-sentence description, its date and a link.
 */
export default async function LegalCentrePage() {
  const entries = getPublishedLegalDocuments();
  const documents = await Promise.all(entries.map((e) => fetchLegalDocument(e.kind)));

  return (
    <>
      <Navbar />
      <main className="bg-white">
        <section className="bg-mint-soft/60">
          <Container className="py-10 md:py-14">
            <h1 className="text-[2rem] font-bold leading-tight text-ink md:text-[2.5rem]">
              {LEGAL_CENTRE.title}
            </h1>
            <p className="mt-3 max-w-[640px] text-base leading-relaxed text-ink-soft md:text-lg">
              {LEGAL_CENTRE.intro}
            </p>
          </Container>
        </section>
        <Container className="py-10 md:py-14">
          <ul className="grid gap-4 md:grid-cols-2" aria-label="Legal documents">
            {entries.map((entry, i) => (
              <li
                key={entry.kind}
                className="flex flex-col rounded-2xl border border-line-soft bg-white p-6"
              >
                <h2 className="text-xl font-semibold text-ink">{entry.title}</h2>
                <p className="mt-2 flex-1 leading-relaxed text-ink-soft">{entry.description}</p>
                {documents[i].effective_date ? (
                  <p className="mt-3 text-sm text-ink-muted">
                    Last updated {documents[i].effective_date}
                  </p>
                ) : null}
                <Link
                  href={entry.path}
                  className="mt-4 inline-flex min-h-11 items-center font-semibold text-teal-deep underline underline-offset-2"
                >
                  Read the {entry.title}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </main>
      <Footer />
    </>
  );
}

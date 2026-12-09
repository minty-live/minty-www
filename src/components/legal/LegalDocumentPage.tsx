import Link from "@/i18n/LocaleLink";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import ManageCookiesButton from "@/components/consent/ManageCookiesButton";
import { LEGAL_CENTRE, type LegalDocumentEntry } from "@/config/legal";
import type { LegalDocument, LegalSection } from "@/lib/legal";

/**
 * One legal document as a page of the Legal centre (2026-12-01, modelled on xero.com/legal/terms):
 * breadcrumbs back to /legal, the update note, a contents list of the document's sections (a
 * collapsible list on a phone, a sticky side list from `lg`), the text with an anchor on every
 * section, and "Back to top".
 *
 * The text and fingerprint are @minty/shared/legal's (src/lib/legal.ts, v0.57); this only lays
 * them out. The fingerprint at the foot is load-bearing: it is how anyone checks a consent record's
 * `document_hash` against the words without database access. Do not remove it.
 *
 * Every document is set justified, paragraphs and list items alike (the user, 2026-12-09: the Terms,
 * the Privacy Policy and the Cookie Policy).
 */

function Contents({ sections, className }: { sections: LegalSection[]; className?: string }) {
  return (
    <ol className={className}>
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="flex min-h-11 items-center rounded-md px-2 py-1.5 text-sm leading-snug text-ink-soft hover:bg-mint-soft hover:text-teal-deep focus-visible:outline-2 focus-visible:outline-teal"
          >
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

export default function LegalDocumentPage({
  entry,
  document,
}: {
  entry: LegalDocumentEntry;
  document: LegalDocument;
}) {
  return (
    <>
      <Navbar />
      <main id="top" className="bg-white">
        <Container className="min-w-0 pt-8 pb-16 md:pt-12">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link
                  href={LEGAL_CENTRE.path}
                  className="inline-flex min-h-11 items-center text-teal-deep underline underline-offset-2"
                >
                  {LEGAL_CENTRE.title}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink">
                {entry.title}
              </li>
            </ol>
          </nav>

          <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
            <aside className="mb-6 lg:mb-0">
              {/* A phone gets the list folded; from lg it stands beside the text and stays in view. */}
              <details className="rounded-xl border border-line-soft bg-mint-soft/40 p-3 lg:hidden">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-ink">
                  Contents
                </summary>
                <Contents sections={document.sections} className="mt-2" />
              </details>
              <nav aria-label="Contents" className="hidden lg:sticky lg:top-6 lg:block">
                <p className="mb-2 px-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Contents
                </p>
                <Contents
                  sections={document.sections}
                  className="max-h-[calc(100vh-6rem)] overflow-y-auto"
                />
              </nav>
            </aside>

            <div className="min-w-0 max-w-[760px]">
              <p className="mb-6 border-b border-line-soft pb-3 text-sm text-ink-muted">
                {document.effective_date ? `Last updated ${document.effective_date} · ` : ""}
                Version <strong className="font-semibold">{document.version}</strong>
              </p>
              <article
                className="break-words text-[15px] text-ink-soft [&_h1]:mb-5 [&_h1]:text-[1.6rem] [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:text-ink md:[&_h1]:text-[1.9rem] [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:scroll-mt-6 [&_h2]:text-[1.15rem] [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mb-1.5 [&_li]:leading-relaxed [&_p]:mb-3 [&_p]:leading-[1.7] [&_strong]:font-semibold [&_ul]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc [&_li]:text-justify [&_p]:text-justify"
                // @minty/shared/legal's renderer escapes the source before applying any markup; the only
                // addition is each heading's id (src/lib/legal.ts) - the reason this is safe.
                dangerouslySetInnerHTML={{ __html: document.html }}
              />
              {/* The way back to the cookie choice (owner, 2026-12-09, on legal advice): here at the
                  end of the Cookie Policy, no longer in every page's footer. Enough under Hong Kong
                  law with YouTube the only optional technology; serving the EU would need it on
                  every page again. */}
              {entry.kind === "cookies" && (
                <div className="mt-10">
                  <ManageCookiesButton className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-white px-[18px] py-[10px] font-sans text-sm font-semibold text-ink transition-all duration-150 hover:-translate-y-px hover:border-ink-soft" />
                </div>
              )}
              <p className="mt-10">
                <a
                  href="#top"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-teal-deep underline underline-offset-2"
                >
                  Back to top
                </a>
              </p>
              <p className="mt-6 border-t border-line-soft pt-4 text-xs break-all text-ink-muted">
                Document fingerprint (SHA-256): {document.sha256}
              </p>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}

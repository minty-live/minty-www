import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import type { LegalDocument } from "@/lib/legal";

/**
 * One legal document as a page of this site, in the site's own header and footer. The text and
 * fingerprint are minty-web's (src/lib/legal.ts); this only lays them out.
 *
 * The fingerprint at the foot is load-bearing: it is how anyone checks a consent record's
 * `document_hash` against the words without database access. Do not remove it.
 */
export default function LegalDocumentPage({ document }: { document: LegalDocument }) {
  return (
    <>
      <Navbar />
      <main className="bg-white">
        <Container className="max-w-[860px] min-w-0 pt-10 pb-16 md:pt-14">
          <p className="mb-6 border-b border-black/10 pb-3 text-sm text-gray-600">
            Version <strong className="font-semibold">{document.version}</strong>
            {document.effective_date ? ` · Effective ${document.effective_date}` : ""}
          </p>
          <article
            className="break-words text-[15px] text-gray-800 [&_h1]:mb-5 [&_h1]:text-[1.6rem] [&_h1]:font-bold [&_h1]:leading-tight md:[&_h1]:text-[1.9rem] [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-[1.15rem] [&_h2]:font-semibold [&_li]:mb-1.5 [&_li]:leading-relaxed [&_p]:mb-3 [&_p]:leading-[1.7] [&_strong]:font-semibold [&_ul]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
            // minty-web's renderer escapes the source before applying any markup
            // (src/lib/legal.ts) - the reason this is safe.
            dangerouslySetInnerHTML={{ __html: document.html }}
          />
          <p className="mt-12 border-t border-black/10 pt-4 text-xs break-all text-gray-500">
            Document fingerprint (SHA-256): {document.sha256}
          </p>
        </Container>
      </main>
      <Footer />
    </>
  );
}

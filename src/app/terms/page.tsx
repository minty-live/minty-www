import type { Metadata } from "next";
import LegalDocumentPage from "@/components/legal/LegalDocumentPage";
import { fetchLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

// The text is minty-web's, read at build and at most once an hour after (src/lib/legal.ts).
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Terms and Conditions",
  description: "The terms that govern access to and use of Minty, operated by Daily Minty Limited.",
  path: "/terms",
});

export default async function TermsPage() {
  return <LegalDocumentPage document={await fetchLegalDocument("terms")} />;
}

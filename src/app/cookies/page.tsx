import type { Metadata } from "next";
import LegalDocumentPage from "@/components/legal/LegalDocumentPage";
import { fetchLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

// The text is minty-web's, read at build and at most once an hour after (src/lib/legal.ts).
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "How Daily Minty Limited uses cookies and similar technologies across its websites and the Minty service.",
  path: "/cookies",
});

export default async function CookiesPage() {
  return <LegalDocumentPage document={await fetchLegalDocument("cookies")} />;
}

import type { Metadata } from "next";
import LegalDocumentPage from "@/components/legal/LegalDocumentPage";
import { getLegalDocument } from "@/config/legal";
import { fetchLegalDocument } from "@/lib/legal";
import { englishPageMetadata } from "@/lib/metadata";

// The text is minty-web's, read at build and at most once an hour after (src/lib/legal.ts).
export const revalidate = 3600;

const entry = getLegalDocument("privacy");

export const metadata: Metadata = englishPageMetadata({
  title: entry.title,
  description: entry.description,
  path: entry.path,
});

export default async function PrivacyPage() {
  return <LegalDocumentPage entry={entry} document={await fetchLegalDocument(entry.kind)} />;
}

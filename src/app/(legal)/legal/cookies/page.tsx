import type { Metadata } from "next";
import LegalDocumentPage from "@/components/legal/LegalDocumentPage";
import { getLegalDocument } from "@/config/legal";
import { readLegalDocument } from "@/lib/legal";
import { englishPageMetadata } from "@/lib/metadata";

// The text is @minty/shared/legal's (src/lib/legal.ts): it changes only with a release of the package.

const entry = getLegalDocument("cookies");

export const metadata: Metadata = englishPageMetadata({
  title: entry.title,
  description: entry.description,
  path: entry.path,
});

export default function CookiesPage() {
  return <LegalDocumentPage entry={entry} document={readLegalDocument(entry.kind)} />;
}

import type { Metadata } from "next";
import LegalDocumentPage from "@/components/legal/LegalDocumentPage";
import { fetchLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

// The text is minty-web's, read at build and at most once an hour after (src/lib/legal.ts).
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Daily Minty Limited handles personal data in connection with Minty.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  return <LegalDocumentPage document={await fetchLegalDocument("privacy")} />;
}

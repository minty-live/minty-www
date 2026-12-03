import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FAQHero from "@/components/support/FaqHero";
import FAQCategories from "@/components/support/FaqCategories";
import FAQSupportSection from "@/components/support/FaqSupportSection";
import { pageMetadata } from "@/lib/metadata";
import { landingFaq } from "@/config/faq";
import { faqPageJsonLd, jsonLdScript } from "@/lib/faqJsonLd";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description:
    "Answers to common Daily Minty questions, from your first daily closing to running several shops and working with your accountant.",
  path: "/resources/faq",
});

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-[#F9FBFC]">
      {/* Rendered here, by the server, from the same landingFaq the list shows. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageJsonLd(landingFaq)) }}
      />
      <Navbar />
      <main>
        <FAQHero />
        {/* The whole list is in the static HTML; only the ?faqId= reader inside it waits for
            the browser (its own Suspense boundary, FaqCategories.tsx). */}
        <FAQCategories />
        <FAQSupportSection />
      </main>
      <Footer />
    </div>
  );
}

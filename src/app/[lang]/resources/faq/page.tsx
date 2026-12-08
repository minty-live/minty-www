import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FAQHero from "@/components/support/FaqHero";
import FAQCategories from "@/components/support/FaqCategories";
import FAQSupportSection from "@/components/support/FaqSupportSection";
import { pageMetadata } from "@/lib/metadata";
import { faqItems } from "@/config/faq";
import { faqPageJsonLd, jsonLdScript } from "@/lib/faqJsonLd";
import DictionaryProvider from "@/i18n/DictionaryProvider";
import { english, getDictionary } from "@/content";
import { localeBySegment } from "@/i18n/locales";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return pageMetadata({ ...t.faq.meta, path: "/resources/faq", t, locale: localeBySegment(lang) });
}

export default async function FAQPage({ params }: Props) {
  const { lang } = await params;
  const t = await getDictionary(lang);
  // English is @minty/shared/faq; another language its dictionary (src/config/faq.ts).
  const items = faqItems(t, t === english);
  // ?faqId= also takes the English question (links made before ids), in every language.
  const englishQuestions = Object.fromEntries(
    faqItems(english, true).map((item) => [item.id, item.question]),
  );
  return (
    <div className="min-h-screen bg-[#F9FBFC]">
      {/* Rendered here, by the server, from the same faqItems the list shows. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(faqPageJsonLd(items, localeBySegment(lang).lang)),
        }}
      />
      <Navbar />
      <main>
        <DictionaryProvider value={{ faq: t.faq }}>
          <FAQHero t={t.faq.hero} />
          {/* The whole list is in the static HTML; only the ?faqId= reader inside it waits for
            the browser (its own Suspense boundary, FaqCategories.tsx). */}
          <FAQCategories items={items} englishQuestions={englishQuestions} />
          <FAQSupportSection t={t.faq.support} replyPromise={t.shared.site.replyPromise} />
        </DictionaryProvider>
      </main>
      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GetStartedHeroSection from "@/components/get-started/Hero-Section";
import GuidesSection from "@/components/get-started/Guide-Section";
import SupportCardsSection from "@/components/get-started/SupportCardsSection";
import { pageMetadata } from "@/lib/metadata";
import { getStartedContent } from "@/config/get-started";
import DictionaryProvider from "@/i18n/DictionaryProvider";
import { getDictionary } from "@/content";
import { localeBySegment } from "@/i18n/locales";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return pageMetadata({
    ...t.learning.meta,
    path: "/resources/learning",
    t,
    locale: localeBySegment(lang),
  });
}

export default async function GetStartedPage({ params }: Props) {
  const { lang } = await params;
  const t = await getDictionary(lang);
  const { faqSection } = getStartedContent(t);
  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen">
        {/* The guide list reads both: the curriculum (learning) and the Xero guide's words. */}
        <DictionaryProvider value={{ learning: t.learning, xero: t.xero }}>
          <GetStartedHeroSection />
          <GuidesSection />
          <SupportCardsSection faqSection={faqSection} />
        </DictionaryProvider>
      </main>
      <Footer />
    </>
  );
}

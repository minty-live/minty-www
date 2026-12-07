import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PricingHero from "@/components/pricing/PricingHero";
import PricingGrid from "@/components/pricing/PricingGrid";
import PricingFAQSupport from "@/components/pricing/PricingFaq";
import { pageMetadata } from "@/lib/metadata";
import { PRICE_VARS } from "@/config/pricing";
import DictionaryProvider from "@/i18n/DictionaryProvider";
import { getDictionary } from "@/content";
import { localeBySegment } from "@/i18n/locales";
import { fmt } from "@/i18n/format";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return pageMetadata({
    title: t.pricing.meta.title,
    description: fmt(t.pricing.meta.description, PRICE_VARS),
    path: "/pricing",
    t,
    locale: localeBySegment(lang),
  });
}

export default async function PricingPage({ params }: Props) {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBFC]">
      <Navbar />
      <main className="grow pt-6 md:pt-10 pb-0 font-sans">
        <DictionaryProvider value={{ pricing: t.pricing }}>
          <PricingHero t={t.pricing.hero} />
          <PricingGrid />
          <PricingFAQSupport t={t.pricing.support} />
        </DictionaryProvider>
      </main>
      <Footer />
    </div>
  );
}

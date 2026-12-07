import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactHero from "@/components/contact/ContactHero";
import ContactFormSection from "@/components/contact/ContactFormSection";
import { pageMetadata } from "@/lib/metadata";
import DictionaryProvider from "@/i18n/DictionaryProvider";
import { getDictionary } from "@/content";
import { localeBySegment } from "@/i18n/locales";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return pageMetadata({
    ...t.contact.meta,
    path: "/resources/contact",
    t,
    locale: localeBySegment(lang),
  });
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return (
    <div className="min-h-screen bg-[#F9FBFC]">
      <Navbar />
      <main>
        <DictionaryProvider value={{ contact: t.contact }}>
          <ContactHero t={t.contact.hero} />
          <ContactFormSection />
        </DictionaryProvider>
      </main>
      <Footer />
    </div>
  );
}

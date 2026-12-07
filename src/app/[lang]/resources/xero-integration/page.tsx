import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import XeroMapping from "@/components/xero/XeroMapping";
import { highlightXero } from "@/components/ui/XeroText";
import XeroGuideSection from "@/components/get-started/XeroGuideSection";
import GuidesSectionFaq from "@/components/get-started/GetStartedFaq";
import AnimatedContent from "@/animations/landing/heroanim";
import FadeContent from "@/animations/landing/fadeanim";
import { xeroIntegrationContent } from "@/config/xero-integration";
import { pageMetadata } from "@/lib/metadata";
import DictionaryProvider from "@/i18n/DictionaryProvider";
import { getDictionary } from "@/content";
import { localeBySegment } from "@/i18n/locales";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return pageMetadata({
    ...t.xero.meta,
    path: "/resources/xero-integration",
    t,
    locale: localeBySegment(lang),
  });
}

export default async function XeroIntegrationPage({ params }: Props) {
  const { lang } = await params;
  const t = await getDictionary(lang);
  const { hero, mapping } = xeroIntegrationContent(t);

  return (
    <>
      <Navbar />
      <main className="bg-white">
        <DictionaryProvider value={{ learning: t.learning, xero: t.xero }}>
          {/* Entrance animations so arriving from "View details" eases in rather
            than snapping — same primitives the other pages' sections use. */}
          <AnimatedContent
            distance={60}
            direction="vertical"
            reverse={false}
            duration={0.7}
            ease="power3.out"
            initialOpacity={0}
            animateOpacity
            scale={1}
            threshold={0.1}
            delay={0}
          >
            <section className="bg-[#f3f9f7] py-12 md:py-16 text-center">
              <Container className="max-w-[1440px] px-4 md:px-6">
                <span className="inline-flex items-center gap-2 bg-[#D2EFE9] text-teal-deep text-[12px] font-bold tracking-wider uppercase px-4 py-1.5 rounded-full mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00A884]" />
                  {hero.eyebrow}
                </span>
                <h1 className="text-[32px] md:text-[44px] font-extrabold tracking-tight mb-3">
                  <span className="text-xero">{hero.titleAccent}</span>{" "}
                  <span className="text-ink-deep">{hero.titleRest}</span>
                </h1>
                <p className="text-gray-500 text-sm md:text-base">{hero.subtitle}</p>
              </Container>
            </section>
          </AnimatedContent>

          <FadeContent blur={false} duration={1000} ease="ease-out" initialOpacity={0}>
            <section className="bg-white py-10 md:py-16">
              <Container className="max-w-[1440px] px-4 md:px-6">
                <h2 className="text-ink-deep text-[22px] sm:text-[26px] md:text-[28px] font-extrabold tracking-tight mb-8 md:mb-10">
                  {highlightXero(mapping.title)}
                </h2>
                <div className="mx-auto w-full max-w-[820px]">
                  <XeroMapping
                    leftLabel={mapping.leftLabel}
                    rightLabel={mapping.rightLabel}
                    rows={mapping.rows}
                  />
                </div>
              </Container>
            </section>
          </FadeContent>

          {/* Both moved here from /resources/learning. */}
          <XeroGuideSection />
          <GuidesSectionFaq />
        </DictionaryProvider>
      </main>
      <Footer />
    </>
  );
}

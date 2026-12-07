import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/landing/HeroSection";
import ProblemSection from "@/components/landing/ProblemSection";
import OutcomeSection from "@/components/landing/OutcomeSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import HelpsYouSection from "@/components/landing/HelpsYouSection";
import DemoSection from "@/components/landing/DemoSection";
import KeepMeUpdatedSection from "@/components/landing/KeepMeUpdatedSection";
import { pageMetadata } from "@/lib/metadata";
import { getDictionary } from "@/content";
import { localeBySegment } from "@/i18n/locales";
import { landingContent } from "@/config/landing";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = await getDictionary(lang);
  return pageMetadata({ ...t.home.meta, path: "/", t, locale: localeBySegment(lang) });
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  const landing = landingContent(await getDictionary(lang));
  return (
    <>
      <Navbar />
      <main>
        <HeroSection hero={landing.hero} />
        <DemoSection demo={landing.demo} />
        <ProblemSection problem={landing.problem} />
        <OutcomeSection outcome={landing.outcome} />
        <HowItWorksSection how={landing.how} />
        <HelpsYouSection helpsYou={landing.helpsYou} />
        <KeepMeUpdatedSection keepMeUpdated={landing.keepMeUpdated} />
      </main>
      <Footer />
    </>
  );
}

import Link from "@/i18n/LocaleLink";
import FadeContent from "@/animations/landing/fadeanim";
import type { Dictionary } from "@/content/types";

export default function PricingFAQSupport({ t }: { t: Dictionary["pricing"]["support"] }) {
  return (
    <FadeContent blur={true} duration={1000} ease="ease-out" initialOpacity={0}>
      <section className="w-full">
        <div className="bg-[#f4faf8] px-4 py-8 md:p-12 shadow-[0_4px_24px_rgba(17,59,74,0.01)] text-center w-full mx-auto">
          <h2 className="text-ink-deep text-[22px] md:text-[28px] font-extrabold tracking-tight mb-3 md:mb-2">
            {t.title}
          </h2>
          <p className="text-gray-600 text-[13px] md:text-sm mb-6 md:mb-8 max-w-[420px] mx-auto leading-relaxed md:leading-5">
            {t.body}
          </p>

          <div className="flex flex-col md:flex-row flex-wrap justify-center gap-3 md:gap-4 items-center">
            <Link
              href="/resources/faq"
              className="inline-flex min-h-11 items-center justify-center bg-cta hover:bg-cta-hover active:bg-cta-pressed text-white font-semibold px-6 md:px-8 py-2.5 md:py-3 rounded-xl text-sm transition-colors duration-200 w-full md:w-auto"
            >
              {t.faq}
            </Link>
            <Link
              href="/resources/contact"
              className="inline-flex min-h-11 items-center justify-center bg-ink-deep hover:bg-[#1A4B5D] text-white font-semibold px-6 md:px-8 py-2.5 md:py-3 rounded-xl text-sm transition-colors duration-200 w-full md:w-auto"
            >
              {t.contact}
            </Link>
          </div>
        </div>
      </section>
    </FadeContent>
  );
}

import Image from "next/image";
import Link from "@/i18n/LocaleLink";
import FadeContent from "@/animations/landing/fadeanim";
import type { Dictionary } from "@/content/types";
import { fmtParts } from "@/i18n/format";

export default function FAQSupportSection({
  t,
  replyPromise,
}: {
  t: Dictionary["faq"]["support"];
  replyPromise: string;
}) {
  return (
    <FadeContent blur={true} duration={1000} ease="ease-out" initialOpacity={0}>
      <section className="bg-[#FAF6F0] py-8 md:py-12 px-4">
        <div className="bg-white rounded-[24px] md:rounded-[32px] max-w-[900px] mx-auto p-6 md:p-10 shadow-[0_2px_8px_rgba(17,59,74,0.05)] flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10 relative overflow-hidden">
          <div className="flex-1 text-center md:text-left max-w-[480px] z-10 py-4 md:py-10">
            <h2 className="text-ink-deep text-[22px] md:text-[26px] font-extrabold tracking-tight mb-2">
              {t.title}
            </h2>
            <p className="text-[#5a6d75] text-[13px] md:text-[14px] leading-normal mb-4 md:mb-5">
              {fmtParts(t.body, { replyPromise })}
            </p>
            <div className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-3">
              <Link
                href="/resources/contact"
                className="inline-flex min-h-11 items-center justify-center bg-cta hover:bg-cta-hover active:bg-cta-pressed text-white font-semibold text-sm px-5 md:px-6 py-2.5 rounded-xl transition-colors duration-150 w-full md:w-auto text-center"
              >
                {t.contact}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-11 items-center justify-center text-ink-deep border border-[#e7ddd0] rounded-xl font-semibold text-sm px-5 md:px-6 py-2.5 hover:text-teal-deep hover:border-ink-soft transition-colors duration-150 w-full md:w-auto text-center"
              >
                {t.pricing}
              </Link>
            </div>
          </div>

          <div className="hidden md:flex shrink-0 z-10 w-[200px] md:w-[260px] md:mr-4 lg:mr-6">
            <Image
              src="/support/minty-mascot-chat.webp"
              alt={t.mascotAlt}
              width={260}
              height={195}
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </section>
    </FadeContent>
  );
}

import Image from "next/image";
import AnimatedContent from "@/animations/landing/heroanim";
import type { Dictionary } from "@/content/types";

export default function ContactHero({ t }: { t: Dictionary["contact"]["hero"] }) {
  return (
    // The hero slides in sideways from 100px off; clipping here stops it widening the page
    // (a sideways scroll on phones) while it moves.
    <div className="overflow-x-clip">
      <AnimatedContent
        distance={100}
        direction="horizontal"
        reverse={false}
        duration={0.8}
        ease="power3.out"
        initialOpacity={0}
        animateOpacity
        scale={1}
        threshold={0.1}
        delay={0}
      >
        <section className="relative pt-6 md:pt-10 pb-10 md:pb-16 text-center px-4 overflow-hidden bg-[#FAF6F0]">
          <div className="inline-flex items-center gap-2 bg-mint text-teal-deep px-3 md:px-4 py-1 rounded-full text-[12px] font-bold uppercase tracking-widest mb-4 md:mb-6 border border-[#00CBB0]/10 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00CBB0]" />
            {t.eyebrow}
          </div>

          <h1 className="text-[32px] md:text-[56px] font-extrabold text-ink-deep tracking-tight mb-3 md:mb-4">
            {t.titleBefore} <span className="text-accent-heading">Minty.</span>
          </h1>

          <p className="max-w-[520px] mx-auto text-[#4A7280] leading-[1.6] md:leading-[1.7] text-[15px] md:text-[17px]">
            {t.body}
          </p>

          <div className="absolute left-[5%] top-[80px] hidden lg:block w-[320px]">
            <Image
              src="/support/contact-cat-desk.webp"
              alt={t.imageAlt}
              width={320}
              height={240}
              preload
              className="w-full h-auto"
            />
          </div>
        </section>
      </AnimatedContent>
    </div>
  );
}

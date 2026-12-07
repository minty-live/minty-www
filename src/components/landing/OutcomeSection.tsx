"use client";

import { useState } from "react";
import Image from "next/image";
import Container from "@/components/ui/Container";
import VideoModal from "@/components/ui/VideoModal";
import type { LandingContent } from "@/config/landing";
import Icon from "@/components/ui/Icon";
import FadeContent from "@/animations/landing/fadeanim";

export default function OutcomeSection({ outcome }: { outcome: LandingContent["outcome"] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<{ title: string; href: string } | null>(null);
  const cardThemeStyles = [
    {
      bgClass: "bg-[#00cbb2]",
      iconSrc: "/icons/cash.svg",
    },
    {
      bgClass: "bg-[#0f2d37]",
      iconSrc: "/icons/bill.svg",
    },
  ];

  return (
    <>
      <FadeContent blur={true} duration={1000} ease="ease-out" initialOpacity={0}>
        {/* id is the target of the hero's "See how it works" CTA. No scroll-mt —
        the navbar is `relative`, not sticky, so any offset would just leave a
        strip of the previous section visible above this one. */}
        <section
          id="solution"
          className="bg-[#dcf3ec] py-12 md:py-20"
          aria-labelledby="outcome-title"
        >
          <Container className="max-w-5xl mx-auto">
            {/* Section Header */}
            <div className="flex flex-col items-center text-center mb-12">
              <span className="bg-[#bfeae0] text-teal-deep text-xs font-bold tracking-wider px-4 py-1.5 rounded-full uppercase mb-4">
                {outcome.tag}
              </span>
              <div className="bg-white px-8 py-4 rounded-full shadow-xs max-w-xl">
                <h2
                  id="outcome-title"
                  className="text-[20px] md:text-[24px] font-extrabold text-[#1a202c] leading-tight"
                >
                  {outcome.title}{" "}
                  <span className="text-accent-heading">{outcome.titleAccent}</span>{" "}
                </h2>
              </div>
            </div>
            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
              {outcome.cards.map((card, index) => {
                const theme = cardThemeStyles[index] || cardThemeStyles[0];
                return (
                  <button
                    key={card.key}
                    onClick={() => {
                      setSelectedCard({ title: card.title, href: card.href });
                      setIsModalOpen(true);
                    }}
                    className={`${theme.bgClass} rounded-[24px] p-6 pb-0 flex flex-col justify-between shadow-md overflow-hidden aspect-4/3 cursor-pointer transition-transform duration-200 hover:scale-105 hover:shadow-lg w-full text-left`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[24px] font-bold text-white tracking-wide">
                        {card.title}
                      </h3>
                      {/* Dynamic Icon Container */}
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-xs">
                        {card.icon && (
                          <Icon name={card.icon} className={`${card.iconTextColor} w-5 h-5`} />
                        )}
                      </div>
                    </div>

                    {/* Image Placeholder */}
                    <div className="bg-white rounded-t-[16px] grow flex items-center justify-center overflow-hidden">
                      <div className="relative w-full h-full min-h-[140px] group">
                        <Image
                          src={card.image}
                          alt={card.alt}
                          fill
                          sizes="(min-width: 768px) 50vw, 100vw"
                          className="object-cover rounded-t-[16px]"
                        />
                        {/* Play Button Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-all duration-200">
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                            <Icon
                              name="play_arrow-fill"
                              className="w-8 h-8 text-[#00cbb2] ml-0.5"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Container>
        </section>
      </FadeContent>

      {selectedCard && (
        <VideoModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          videoUrl={selectedCard.href}
          title={selectedCard.title}
        />
      )}
    </>
  );
}

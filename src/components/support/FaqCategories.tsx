"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { landingFaq, type FaqItem } from "@/config/faq";
import FaqAccordion from "./FaqAccordion";
import AnimatedContent from "@/animations/landing/heroanim";

const normalize = (str: string) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "") // keep only letters, numbers, and spaces
    .replace(/\s+/g, " ")
    .trim();

/**
 * The FAQ a `?faqId=` deep link names, if any (docs/features/site.md). The item's stable `id`
 * first (`?faqId=one-closing-a-day`); then, so links made before 2026-12-03 keep working, the
 * ENGLISH question text, URL-encoded. Always the English questions, whatever language the page is
 * in: `normalize` keeps only a-z0-9, so a Chinese or Korean question would reduce to "" and match
 * nothing - the same answer in every language. An unknown value matches nothing.
 */
function faqFor(value?: string | null): FaqItem | undefined {
  if (!value) return undefined;
  // Usually already decoded by useSearchParams; a link encoded twice still matches. A stray '%'
  // makes decodeURIComponent throw, so fall back to the value as given rather than crash.
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {}
  const byId = landingFaq.find((item) => item.id === decoded.trim());
  if (byId) return byId;
  const wanted = normalize(decoded);
  if (!wanted) return undefined;
  return landingFaq.find((item) => normalize(item.question) === wanted);
}

/**
 * Reads `?faqId=` and reports it, rendering nothing. It is the only part of the FAQ that reads the
 * query, inside its own Suspense boundary: useSearchParams makes a static build leave its boundary
 * empty, and until 2026-12-03 that boundary held the whole list, so the HTML carried no FAQ at all.
 * Reported from an effect, after the first render, so the server's HTML and the first client
 * render agree (first tab, nothing open); a new value on client navigation reports again.
 */
function DeepLink({ onTarget }: { onTarget: (value: string | null) => void }) {
  const value = useSearchParams().get("faqId");
  useEffect(() => onTarget(value), [value, onTarget]);
  return null;
}

export default function FAQCategories() {
  const [activeTab, setActiveTab] = useState<FaqItem["category"]>("beginner");
  const [targetId, setTargetId] = useState<string | null>(null);

  // Held in state so its identity never changes and DeepLink's effect runs only when the query
  // does. A link to no question leaves the page as it is.
  const [onTarget] = useState(() => (value: string | null) => {
    const match = faqFor(value);
    if (match) {
      setActiveTab(match.category);
      setTargetId(match.id);
    }
  });

  return (
    <AnimatedContent
      distance={100}
      direction="vertical"
      reverse={false}
      duration={0.8}
      ease="power3.out"
      initialOpacity={0}
      animateOpacity
      scale={1}
      threshold={0.1}
      delay={0}
    >
      <section className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        {/* Tab Navigation */}
        <div className="flex flex-col items-center mb-8 md:mb-12">
          <div className="inline-flex max-w-full bg-[#edf7f5] p-1 md:p-1.5 rounded-2xl border border-[#d6eae4] shadow-inner flex-wrap justify-center gap-1 md:gap-0">
            {(["beginner", "intermediate", "accountant"] as const).map((tab) => {
              const isActive = activeTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveTab(tab);
                    setTargetId(null);
                  }}
                  className={`min-h-11 px-3 md:px-6 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all duration-200 flex items-center gap-1 md:gap-2 whitespace-nowrap ${
                    isActive
                      ? "bg-cta text-white shadow-[0_4px_12px_rgba(60,188,195,0.3)]"
                      : "text-[#1e3a47] hover:bg-white/50"
                  }`}
                >
                  {tab === "beginner" && (
                    <span className="text-sm md:text-base" aria-hidden>
                      🌱
                    </span>
                  )}
                  {tab === "intermediate" && (
                    <span className="text-sm md:text-base" aria-hidden>
                      ⚙️
                    </span>
                  )}
                  {tab === "accountant" && (
                    <span className="text-sm md:text-base" aria-hidden>
                      📊
                    </span>
                  )}

                  <span>
                    {tab === "beginner"
                      ? "Beginner"
                      : tab === "intermediate"
                        ? "Intermediate"
                        : "Accountant"}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-gray-600 text-[12px] md:text-sm mt-3 md:mt-4 text-center">
            {activeTab === "beginner" &&
              "New to Minty? Start here — the everyday basics of closing your day."}
            {activeTab === "intermediate" &&
              "Optimize operations — workflows, tracking codes, and team control options."}
            {activeTab === "accountant" &&
              "Deep dives — bookkeeper workflows, reconciliation tools, and data mapping."}
          </p>
        </div>

        <FaqAccordion items={landingFaq} category={activeTab} defaultOpenId={targetId} />
        <Suspense fallback={null}>
          <DeepLink onTarget={onTarget} />
        </Suspense>
      </section>
    </AnimatedContent>
  );
}

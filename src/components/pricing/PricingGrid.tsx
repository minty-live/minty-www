"use client";

import { useState } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { PLANS, PRICE_VARS, SECOND_MODULE_EXTRA, perMonth, price } from "@/config/pricing";
import { useDict } from "@/i18n/DictionaryProvider";
import { fmt, fmtParts } from "@/i18n/format";
import type { Dictionary } from "@/content/types";
import AnimatedContent from "@/animations/landing/heroanim";

/** Every value pricing text can fill in, "/mo" in the page's language. */
function priceVars(t: Dictionary) {
  const suffix = t.shared.price.perMonth;
  return {
    ...PRICE_VARS,
    extra: price(SECOND_MODULE_EXTRA),
    pricePerMonth: perMonth(PLANS.pettyCash.monthly, suffix),
    superPricePerMonth: perMonth(PLANS.superMinty.monthly, suffix),
  };
}

/** The three plan cards: prices and names from src/config/pricing.ts, words from the dictionary. */
function buildPlans(t: Dictionary) {
  const g = t.pricing.grid;
  const suffix = t.shared.price.perMonth;
  const vars = priceVars(t);
  const trial = (monthly: number) => fmt(g.trial, { ...vars, price: price(monthly) });
  return [
    {
      id: "petty-cash",
      title: PLANS.pettyCash.name,
      description: g.pettyCash.description,
      illustrationSrc: "/pricing/sub-petty-cash.webp",
      crossedText: perMonth(PLANS.pettyCash.monthly, suffix),
      currentPrice: g.free,
      subText: g.single.subText,
      trialText: trial(PLANS.pettyCash.monthly),
      featuresHeading: g.single.featuresHeading,
      features: g.pettyCash.features,
      isPopular: false,
      badgeText: undefined as string | undefined,
    },
    {
      id: "payment-request",
      title: PLANS.paymentRequest.name,
      description: g.paymentRequest.description,
      illustrationSrc: "/pricing/sub-bill-payment.webp",
      crossedText: perMonth(PLANS.paymentRequest.monthly, suffix),
      currentPrice: g.free,
      subText: g.single.subText,
      trialText: trial(PLANS.paymentRequest.monthly),
      featuresHeading: g.single.featuresHeading,
      features: g.paymentRequest.features,
      isPopular: false,
      badgeText: undefined as string | undefined,
    },
    {
      id: "super-minty",
      title: PLANS.superMinty.name,
      description: fmt(g.superMinty.description, vars),
      illustrationSrc: "/pricing/sub-super-minty.webp",
      crossedText: perMonth(PLANS.superMinty.monthly, suffix),
      currentPrice: g.free,
      subText: fmt(g.superMinty.subText, vars),
      trialText: trial(PLANS.superMinty.monthly),
      featuresHeading: g.superMinty.featuresHeading,
      features: [
        fmt(g.superMinty.everythingFrom, { plan: PLANS.pettyCash.name }),
        fmt(g.superMinty.everythingFrom, { plan: PLANS.paymentRequest.name }),
        ...g.superMinty.features,
      ],
      isPopular: true,
      badgeText: g.superMinty.badge as string | undefined,
    },
  ];
}

export default function PricingGrid() {
  const [selectedPlan, setSelectedPlan] = useState<string>("super-minty");
  const t = useDict();
  const g = t.pricing.grid;
  const pricingPlans = buildPlans(t);
  const vars = priceVars(t);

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
      <section className="max-w-[1400px] mx-auto px-4 mb-16">
        <div className="flex justify-center mb-12">
          <span className="bg-white border border-gray-100 text-ink-deep text-[13px] font-bold px-6 py-2.5 rounded-full shadow-md tracking-wide">
            {g.label}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 items-stretch">
          {pricingPlans.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            const isSuperMintyGreen = isSelected && plan.id === "super-minty";

            return (
              // Highlighting a card is visual only. A pointer selects it with a click, the keyboard
              // with focus (tabbing to its Join Waitlist link): the card is not a control itself,
              // because it holds one.
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                onFocus={() => setSelectedPlan(plan.id)}
                className={`border rounded-[24px] p-8 flex flex-col justify-between transition-all duration-200 cursor-pointer relative ${
                  isSuperMintyGreen
                    ? "bg-[#01d0c1] border-[#01d0c1] shadow-[0_12px_36px_rgba(1,208,193,0.2)] scale-[1.01] text-ink-deep"
                    : isSelected && (plan.id === "petty-cash" || plan.id === "payment-request")
                      ? "bg-white border-gray-300 shadow-md scale-[1.01]"
                      : "bg-[#f4f6fc] border-gray-200/70 shadow-xs hover:border-gray-300"
                }`}
              >
                <div>
                  {/* Fixed-ratio frame: the source PNGs have different intrinsic ratios, so the
                  image must fit inside the box rather than set its height — otherwise
                  each card's content starts at a different y. */}
                  <div className="relative bg-[#F5F8F9] rounded-2xl w-full aspect-[1.45/1] mb-6 overflow-hidden border border-gray-100/50">
                    <Image
                      src={plan.illustrationSrc}
                      alt={plan.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-contain"
                    />
                  </div>

                  <div className="flex gap-2 items-center mb-3">
                    <h2 className="text-2xl font-extrabold text-ink-deep">{plan.title}</h2>
                    {plan.badgeText && (
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${isSuperMintyGreen ? "bg-white/50 text-ink-deep" : "bg-[#E5ECF0] text-[#4A7280]"}`}
                      >
                        {plan.badgeText}
                      </span>
                    )}
                  </div>

                  <p
                    className={`text-xs leading-relaxed mb-8 min-h-[39px] ${isSuperMintyGreen ? "text-ink-deep/80" : "text-gray-600"}`}
                  >
                    {plan.description}
                  </p>

                  <div className="flex items-center gap-3 mb-1.5">
                    <span
                      className={`font-bold text-2xl relative ${isSuperMintyGreen ? "text-ink-deep/80" : "text-gray-500"}`}
                    >
                      <span className="sr-only">{g.usually}</span>
                      {plan.crossedText}
                      <span className="absolute left-0 top-1/2 w-full h-[2.5px] bg-[#FF5E5E] -translate-y-1/2 rounded-sm" />
                    </span>
                    <span
                      className={
                        isSuperMintyGreen
                          ? "text-ink-deep font-extrabold text-3xl"
                          : "text-teal-deep font-extrabold text-3xl"
                      }
                    >
                      <span className="sr-only">{g.now}</span>
                      {plan.currentPrice}
                    </span>
                  </div>

                  <p
                    className={`text-xs leading-[1.6] whitespace-pre-line mb-3 min-h-[38px] ${isSuperMintyGreen ? "text-ink-deep/80" : "text-gray-600"}`}
                  >
                    {plan.subText}
                  </p>

                  <p
                    className={`text-xs font-medium p-3 rounded-xl mb-6 ${isSuperMintyGreen ? "bg-white/40 text-ink-deep" : "text-ink-deep bg-[#F5F8F9]"}`}
                  >
                    {plan.trialText}
                  </p>

                  <Button
                    href={siteConfig.waitlistUrl}
                    external
                    className={`w-full py-3 font-semibold text-sm mb-8 ${isSelected ? "bg-ink-deep text-white hover:bg-[#1A4B5D]" : "bg-[#ECF2F5] text-ink-deep hover:bg-[#E1EAEB]"}`}
                  >
                    {g.joinWaitlist}
                  </Button>

                  <div
                    className={`border-t pt-6 ${isSuperMintyGreen ? "border-ink-deep/15" : "border-gray-100"}`}
                  >
                    <p className="text-xs font-bold mb-3 text-ink-deep">{plan.featuresHeading}</p>
                    <ul className={`flex flex-col gap-3.5`}>
                      {plan.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className={`flex items-start gap-1.5 text-xs ${isSuperMintyGreen ? "text-ink-deep" : "text-gray-600"}`}
                        >
                          <span
                            className={
                              isSuperMintyGreen ? "text-ink-deep font-bold" : "text-black font-bold"
                            }
                          >
                            ✓
                          </span>
                          {feature.includes("Xero") ? (
                            <>
                              {feature.substring(0, feature.indexOf("Xero")).trim()}{" "}
                              {/* The blue washes out on the teal Super Minty card, so it
                            takes the card's dark ink there. */}
                              <span
                                className={`font-bold ${isSuperMintyGreen ? "text-ink-deep" : "text-xero"}`}
                              >
                                Xero
                              </span>
                              {feature.substring(feature.indexOf("Xero") + 4).trimStart()}
                            </>
                          ) : (
                            feature
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-center text-gray-600 text-xs max-w-[800px] mx-auto mb-16 leading-normal mt-8">
          {fmtParts(g.note, vars, {
            spaceApart: ["pricePerMonth", "extra", "superPricePerMonth"],
          })}
        </p>
      </section>
    </AnimatedContent>
  );
}

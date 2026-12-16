import { siteConfig } from "./site";
import type { IconName } from "@/components/ui/Icon";
import type { Dictionary } from "@/content/types";
import { TRIAL_DAYS } from "./pricing";
import { fmt } from "@/i18n/format";

/**
 * The landing page: images, links, icons and colours here; the words from the page's dictionary
 * (src/content/<lang>/home.ts). Same shape for every language, so the sections do not care which.
 */
export function landingContent(t: Dictionary) {
  const home = t.home;
  return {
    hero: {
      title: "Daily Minty",
      titleAccent: "",
      lede: home.hero.lede,
      primaryCta: {
        label: home.hero.getStarted,
        // The app's sign-in page (the user, 2026-12-16); it went to sign-up.
        href: siteConfig.loginUrl,
        external: true,
      },
      secondaryCta: {
        label: home.hero.seeHow,
        href: "#solution",
      },
      trial: fmt(home.hero.trial, { days: TRIAL_DAYS }),
      trustText: { before: home.hero.trustBefore, highlighted: "Xero" },
      imageAlt: home.hero.imageAlt,
      image: "/landing/hero-cat-laptop-phone.webp",
    },
    how: {
      title: home.how.title,
      titleAccent: home.how.titleAccent,
      subtitle: home.how.subtitle,
      // A step's title is also its picture's alt.
      steps: [
        "/landing/step1-cat-coins.webp",
        "/shared/cash.webp",
        "/landing/box-minty.webp",
        "/landing/step3-cat-phone.webp",
      ].map((image, i) => ({
        num: i + 1,
        image,
        alt: home.how.steps[i].title,
        title: home.how.steps[i].title,
        body: home.how.steps[i].body,
      })),
    },
    problem: {
      tag: home.problem.tag,
      headline: home.problem.headline,
      highlights: home.problem.highlights,
      items: home.problem.items,
      imageAlt: home.problem.imageAlt,
      image: "/landing/problem-cat-box.webp",
    },
    outcome: {
      tag: home.outcome.tag,
      title: home.outcome.title,
      titleAccent: home.outcome.titleAccent,
      cards: [
        {
          key: "petty-cash",
          title: "Petty Cash",
          // (The file names are swapped: landing-payment.webp is the till scene, landing-petty.webp
          // the payments line. Each card shows the right picture.)
          image: "/landing/landing-payment.webp",
          alt: home.outcome.cardAlts[0],
          // Added design tokens for the first card
          icon: "account_balance_wallet" as IconName,
          bgColor: "bg-[#00cbb2]",
          iconTextColor: "text-[#00cbb2]",
          href: "https://www.youtube.com/watch?v=3_TVkcyzEQs",
        },
        {
          key: "payment-request",
          title: "Payment Request",
          image: "/landing/landing-petty.webp",
          alt: home.outcome.cardAlts[1],
          // Added design tokens for the second card
          icon: "receipt_long" as IconName,
          bgColor: "bg-[#0f2d37]",
          iconTextColor: "text-[#0f2d37]",
          href: "https://www.youtube.com/watch?v=fucuzlKQwDU",
        },
      ],
    },
    helpsYou: {
      title: home.helpsYou.title,
      cards: (["check_circle", "sync", "credit_card"] as IconName[]).map((icon, i) => ({
        icon,
        alt: home.helpsYou.cards[i].alt,
        body: home.helpsYou.cards[i].body,
      })),
    },
    demo: {
      badge: home.demo.badge,
      title: home.demo.title,
      // No line under the title today; the section still draws the (empty) paragraph.
      subtitle: "",
      play: home.demo.play,
      frameTitle: home.demo.frameTitle,
      videoUrl: "https://www.youtube.com/embed/LZVNOp6YTzE",
    },
    keepMeUpdated: {
      eyebrow: home.keepMeUpdated.eyebrow,
      title: fmt(home.keepMeUpdated.title, { days: TRIAL_DAYS }),
      buttonText: home.keepMeUpdated.button,
      note: home.keepMeUpdated.note,
      // Get started, like the hero: the app's sign-in page (the user, 2026-12-16).
      buttonHref: siteConfig.loginUrl,
      backgroundImage: "/landing/sky.webp",
      mascotImage: "/landing/super.webp",
      mascotAlt: home.keepMeUpdated.mascotAlt,
    },
  };
}

export type LandingContent = ReturnType<typeof landingContent>;

// The owner's canonical curriculum code, e.g. "GS-07-02". It is the ONLY key: React key,
// open-state key, and the DOM id (#guide-GS-07-02) that deep links and the e2e order test use.
// Because GS-xx-yy sorts lexicographically into curriculum order, "rendered order == sorted
// order" is a one-line assertion - which is what stops the list drifting out of order again.
import type { Dictionary } from "@/content/types";
import { siteConfig } from "./site";

export interface GuideItem {
  code: string;
  title: string;
  /** The question a first-timer would actually ask. Omit to render no subline. */
  question?: string;
  /** mm:ss, read from the video itself. Absent while a guide is still unfilmed. */
  duration?: string;
  /** "" = scripted but not yet filmed; renders as a non-interactive "Coming soon" row. */
  videoUrl: string;
}

export interface GuideCallout {
  title: string;
  description: string;
  buttonText: string;
  buttonHref: string;
  image: string;
  imageAlt: string;
}

export interface GuideGroup {
  /** The module code, "GS-00" ... "GS-08". */
  code: string;
  /** Anchor target for the desktop rail, e.g. "module-xero". */
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  items: GuideItem[];
  /** A full-width band rendered directly after this group. */
  callout?: GuideCallout;
  /** Tailwind background class. Only the banner group sets one; the list itself is white. */
  background?: string;
}

/** "GS-07-02" -> { module: 7, step: 2 }. Throws rather than silently mis-numbering a row. */
export function parseGuideCode(code: string): { module: number; step: number } {
  const m = /^GS-(\d{2})-(\d{2})$/.exec(code);
  if (!m) throw new Error(`Malformed guide code: "${code}" (expected GS-nn-nn)`);
  return { module: Number(m[1]), step: Number(m[2]) };
}

// What does not change with the language: codes, slugs, videos, durations, links and images. The
// words are the dictionary's, keyed by the same codes (src/content/<lang>/learning.ts and xero.ts).
//
// The guide curriculum. The order here IS the order on the page, and it is the owner's
// canonical GS-xx-yy sequence - do not reorder without moving the codes with it.
//
// Numbering is DERIVED, never typed: the step comes from the code (parseGuideCode) and
// the module number from the group's position among groups that have items. That is
// deliberate - the numbers used to live inside the title strings ("1. Daily Closing ..."),
// which is how the list silently drifted out of order. e2e/learning.spec.ts pins it now.
//
// There is no GS-06 in the owner's list. Because module numbers are positional, the gap
// is invisible to visitors and a future GS-06 renumbers everything for free.
interface GuideData {
  hero: { mascotSrc: string };
  groups: {
    code: string;
    slug: string;
    background?: string;
    items: { code: string; duration?: string; videoUrl: string }[];
    callout?: { buttonHref: string; image: string };
  }[];
  xeroGuide: {
    videoThumbnail: string;
    videoUrl: string;
    duration: string;
    videoNote: string;
    ids: string[];
  };
  faqIds: number[];
  supportCards: { type: string; icon: string; href: string }[];
}

const GUIDE_DATA: GuideData = {
  hero: {
    mascotSrc: "/guides/minty-mascot-glasses.webp",
  },
  groups: [
    {
      code: "banner-login-otp",
      slug: "login-otp",
      background: "bg-[#f3f9f7]",
      items: [],
      callout: {
        buttonHref: "/resources/xero-integration",
        image: "/guides/minty-xero.webp",
      },
    },
    {
      code: "GS-00",
      slug: "module-basics",
      items: [
        {
          code: "GS-00-01",
          duration: "0:39",
          videoUrl: "https://www.youtube.com/watch?v=muOqcQ-_pRc",
        },
        {
          code: "GS-00-02",
          duration: "1:23",
          videoUrl: "https://www.youtube.com/watch?v=8H5d3HPMVOo",
        },
      ],
    },
    {
      code: "GS-01",
      slug: "module-store",
      items: [
        {
          code: "GS-01-01",
          duration: "0:30",
          videoUrl: "https://www.youtube.com/watch?v=wVT0_64OW8I",
        },
        {
          code: "GS-01-02",
          duration: "0:39",
          videoUrl: "https://www.youtube.com/watch?v=ybS1Q_SY3gA",
        },
      ],
    },
    {
      code: "GS-02",
      slug: "module-xero",
      items: [
        {
          code: "GS-02-01",
          duration: "0:32",
          videoUrl: "https://www.youtube.com/watch?v=lPe_kCPhDpQ",
        },
        {
          code: "GS-02-02",
          duration: "1:27",
          videoUrl: "https://www.youtube.com/watch?v=7CnOOOzlSrU",
        },
        {
          code: "GS-02-03",
          duration: "0:43",
          videoUrl: "https://www.youtube.com/watch?v=owqwK3zfYho",
        },
      ],
    },
    {
      code: "GS-03",
      slug: "module-closing",
      items: [
        {
          code: "GS-03-01",
          duration: "0:30",
          videoUrl: "https://www.youtube.com/watch?v=nkjrKpBXWVo",
        },
        {
          code: "GS-03-02",
          duration: "1:00",
          videoUrl: "https://www.youtube.com/watch?v=xFKNPOxuYPo",
        },
      ],
    },
    {
      code: "GS-04",
      slug: "module-mismatches",
      items: [
        {
          code: "GS-04-01",
          duration: "0:47",
          videoUrl: "https://www.youtube.com/watch?v=lgCHne-AhZ8",
        },
        {
          code: "GS-04-02",
          duration: "0:41",
          videoUrl: "https://www.youtube.com/watch?v=1389UDsTs-Y",
        },
      ],
    },
    {
      code: "GS-05",
      slug: "module-publishing",
      items: [
        {
          code: "GS-05-01",
          duration: "0:37",
          videoUrl: "https://www.youtube.com/watch?v=l7zkPbLfjbE",
        },
        {
          code: "GS-05-02",
          duration: "0:42",
          videoUrl: "https://www.youtube.com/watch?v=osczCj2qFBk",
        },
      ],
    },
    {
      code: "GS-07",
      slug: "module-payments",
      items: [
        {
          code: "GS-07-01",
          duration: "0:44",
          videoUrl: "https://www.youtube.com/watch?v=KEhW9LWVMFg",
        },
        {
          code: "GS-07-02",
          duration: "1:34",
          videoUrl: "https://www.youtube.com/watch?v=KEGGLKFz_Pw",
        },
        {
          code: "GS-07-03",
          duration: "0:35",
          videoUrl: "https://www.youtube.com/watch?v=jjTfSYQAy0E",
        },
      ],
    },
    {
      code: "GS-08",
      slug: "module-team",
      items: [
        {
          code: "GS-08-01",
          videoUrl: "",
        },
        {
          code: "GS-08-02",
          videoUrl: "",
        },
      ],
    },
  ],
  xeroGuide: {
    videoThumbnail: "/guides/GS-02-02.webp",
    videoUrl: "https://www.youtube.com/watch?v=7CnOOOzlSrU",
    duration: "1:27",
    videoNote: "IF ANY...",
    ids: ["connect", "what-happens", "how-do-i-know", "rules", "chart-of-accounts"],
  },
  faqIds: [1, 2, 3, 4, 5],
  supportCards: [
    {
      type: "support",
      icon: "✉",
      href: "/resources/contact",
    },
    {
      type: "videos",
      icon: "▶",
      href: "#guide",
    },
  ],
};

type GroupCode = keyof Dictionary["learning"]["groups"];

/** The learning and Xero pages' content in one language: GUIDE_DATA plus that language's words. */
export function getStartedContent(t: Dictionary) {
  const l = t.learning;
  const x = t.xero;
  return {
    hero: {
      title: l.hero.title,
      description: l.hero.description,
      primaryBtn: l.hero.primaryBtn,
      // The app's sign-up page (owner, 2026-12-10); it went to /pricing.
      primaryBtnHref: siteConfig.signupUrl,
      secondaryBtn: l.hero.secondaryBtn,
      mascotSrc: GUIDE_DATA.hero.mascotSrc,
      mascotAlt: l.hero.mascotAlt,
    },
    guideGroups: GUIDE_DATA.groups.map((group): GuideGroup => {
      const words = l.groups[group.code as GroupCode];
      const items = words.items as Record<string, { title: string; question?: string }>;
      const callout = "callout" in words ? words.callout : undefined;
      return {
        code: group.code,
        slug: group.slug,
        eyebrow: words.eyebrow,
        title: words.title,
        subtitle: words.subtitle,
        background: group.background,
        items: group.items.map((item) => ({
          ...item,
          title: items[item.code].title,
          question: items[item.code].question,
        })),
        callout:
          group.callout && callout
            ? { ...callout, buttonHref: group.callout.buttonHref, image: group.callout.image }
            : undefined,
      };
    }),
    xeroGuide: {
      title: x.guide.title,
      videoThumbnail: GUIDE_DATA.xeroGuide.videoThumbnail,
      videoUrl: GUIDE_DATA.xeroGuide.videoUrl,
      duration: GUIDE_DATA.xeroGuide.duration,
      videoNote: GUIDE_DATA.xeroGuide.videoNote,
      items: GUIDE_DATA.xeroGuide.ids.map((id) => ({
        id,
        ...x.guide.items[id as keyof typeof x.guide.items],
      })),
    },
    faqSection: {
      title: x.faq.title,
      subtitle: x.faq.subtitle,
      faqBox: {
        title: x.faq.boxTitle,
        buttonText: x.faq.buttonText,
        items: GUIDE_DATA.faqIds.map((id) => ({
          id,
          ...x.faq.items[`q${id}` as keyof typeof x.faq.items],
        })),
      },
      supportCards: GUIDE_DATA.supportCards.map((card, i) => ({ ...card, ...l.supportCards[i] })),
    },
  };
}

export type GetStartedContent = ReturnType<typeof getStartedContent>;

// Fail loudly on a malformed curriculum, but only in development: this module is imported by a
// 'use client' component, so throwing in production would white-screen the page for a visitor
// over a typo. In dev it surfaces the moment you save.
if (process.env.NODE_ENV !== "production") {
  const seen = new Set<string>();
  for (const group of GUIDE_DATA.groups) {
    for (const item of group.items) {
      parseGuideCode(item.code);
      if (!item.code.startsWith(`${group.code}-`)) {
        throw new Error(`${item.code} is filed under group ${group.code}`);
      }
      if (seen.has(item.code)) throw new Error(`Duplicate guide code ${item.code}`);
      seen.add(item.code);
      if (item.videoUrl && !item.duration) {
        throw new Error(`${item.code} has a video but no duration`);
      }
      if (!item.videoUrl && item.duration) {
        throw new Error(`${item.code} has a duration but no video`);
      }
    }
  }
}

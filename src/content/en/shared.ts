// Text every page shares: the site's own description, the navbar, the footer, the 404, cookie
// consent and the video players. English defines the Dictionary type (src/content/types.ts).
//
// Marks: {name} is filled in by the site; [words] become a link (src/i18n/format.tsx).

const shared = {
  site: {
    tagline: "Daily closing, finally calm.",
    description:
      "Daily Minty helps small businesses close the day with confidence. Petty cash and payment requests, synced to Xero, in one calm dashboard.",
    keywords: [
      "daily cash close",
      "petty cash app",
      "bill payment app",
      "Xero integration",
      "POS reconciliation",
      "small business accounting",
      "Minty",
      "Daily Minty",
    ],
    // The one reply-time promise the site makes (the contact page and the support cards).
    replyPromise: "We reply within one business day.",
  },
  nav: {
    home: "Home",
    pricing: "Pricing",
    resources: "Resources",
    learning: "Learning",
    faq: "FAQ",
    contact: "Contact",
    joinWaitlist: "Join Waitlist",
    logIn: "Log In",
    primaryLabel: "Primary",
    homeLabel: "Daily Minty home",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    languageLabel: "Language",
  },
  footer: {
    heading: "Footer",
    navLabel: "Footer",
    legal: "Legal",
    terms: "Terms",
    privacy: "Privacy",
    cookies: "Cookies",
    contact: "Contact",
    // The title of the legal links on every page that is not in English: the Legal centre is
    // English only (docs/features/site.md, "Languages"). Each language marks the labels too.
    englishOnly: "This document is available in English only.",
  },
  notFound: {
    message: "Page not found. Let's get you back on track.",
    home: "Return to Home",
  },
  // Cookie consent: legally sensitive. The four category names are the Cookie Policy's own.
  consent: {
    bannerLabel: "Cookie choices",
    bannerText:
      "We use necessary cookies to run this site. With your permission we also let YouTube load its videos, which can set its own cookies. Read our [Cookie Policy].",
    acceptAll: "Accept all",
    rejectOptional: "Reject optional",
    manage: "Manage",
    manageCookies: "Manage cookies",
    close: "Close",
    dialogText:
      "Choose which optional technologies this site may use. You can change this at any time from Manage cookies at the foot of every page. Details are in our [Cookie Policy].",
    necessary: "Necessary",
    necessaryBody:
      "Run the site and keep it secure, such as limiting how often the contact form can be sent.",
    alwaysOn: "Always on",
    functional: "Functional",
    functionalBody: "Remember choices that make the site easier to use. This site uses none today.",
    analytics: "Analytics",
    analyticsBody: "Help us understand how the site is used. This site uses none today.",
    marketing: "Marketing",
    marketingBody:
      "Videos hosted by YouTube, which can set its own cookies. Off, each video asks before it loads.",
    save: "Save choices",
    gateText: "This video is hosted by YouTube, which may set cookies. [Cookie Policy]",
    playOnce: "Play this video",
    alwaysAllow: "Always allow YouTube",
  },
  video: {
    play: "Play: {title}",
    turnOnSound: "Turn on sound",
    tapForSound: "Tap for sound",
    close: "Close video",
  },
  price: {
    perMonth: "/mo",
  },
};

export default shared;

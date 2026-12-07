// /resources/learning. Codes, videos, durations, slugs and images stay in
// src/config/get-started.ts; text is keyed by the same codes.
const learning = {
  meta: {
    title: "Learning",
    description:
      "Short video guides to Daily Minty: setting up your store, connecting Xero, the daily closing, publishing it, and payment requests.",
  },
  hero: {
    title: "Get started using",
    description:
      "Support guides and tutorials for first-time users — everything you need to be up and running today.",
    primaryBtn: "Try Minty for free",
    secondaryBtn: "Log In",
    mascotAlt: "Minty Mascot",
  },
  rail: {
    label: "Guide modules",
    heading: "Modules",
  },
  comingSoon: "Coming soon",
  groups: {
    "banner-login-otp": {
      eyebrow: "",
      title: "Login to Minty with OTP",
      subtitle: "Get started instantly with a simple one-time password login.",
      items: {},
      callout: {
        title: "Xero Integration",
        description: "Create Xero organisation to be used in Minty",
        buttonText: "View details",
        imageAlt: "The Minty x Xero logo lockup",
      },
    },
    "GS-00": {
      eyebrow: "Start with",
      title: "The Basics",
      subtitle: "What Minty is, and the first thing you'll create.",
      items: {
        "GS-00-01": {
          title: "What is Minty?",
          question: '"What does Minty actually do for me?"',
        },
        "GS-00-02": {
          title: "Creating Your First Entity",
          question: '"What\'s an entity, and how do I make one?"',
        },
      },
    },
    "GS-01": {
      eyebrow: "Guides for",
      title: "Your Store Setup",
      subtitle: "One store, one entity - then make Minty look like yours.",
      items: {
        "GS-01-01": {
          title: "One Store, One Entity: Master Your Daily Closing by Store",
          question: '"I have more than one shop - how do I keep them apart?"',
        },
        "GS-01-02": {
          title: "Making Minty Look Like Your Store",
          question: '"Can I set this up the way my shop actually works?"',
        },
      },
    },
    "GS-02": {
      eyebrow: "Guides for",
      title: "Xero Settings",
      subtitle: "Why the connection matters, and how to make it.",
      items: {
        "GS-02-01": {
          title: "Why Minty Connects to Xero",
          question: '"Do I really need to connect Xero?"',
        },
        "GS-02-02": {
          title: "Connecting Minty to Xero",
          question: '"How do I connect Minty to Xero?"',
        },
        "GS-02-03": {
          title: "When Xero Comes First",
          question: '"I\'m new to Minty - where should I start?"',
        },
      },
    },
    "GS-03": {
      eyebrow: "Guides for",
      title: "Your Daily Closing",
      subtitle: "The whole flow first, then the same thing step by step.",
      items: {
        "GS-03-01": {
          title: "The Daily Closing Flow, Explained",
          question: '"What happens when I close the day?"',
        },
        "GS-03-02": {
          title: "Daily Closing: Step by Step Overview",
          question: '"How do I close the day in Minty?"',
        },
      },
    },
    "GS-04": {
      eyebrow: "Guides for",
      title: "When Things Don't Add Up",
      subtitle: "Numbers that disagree, and days that slipped past you.",
      items: {
        "GS-04-01": {
          title: "When the Numbers Don't Agree",
          question: '"My numbers don\'t match - what now?"',
        },
        "GS-04-02": {
          title: "When Yesterday Slips Past You",
          question: '"What happens if I miss a day\'s closing?"',
        },
      },
    },
    "GS-05": {
      eyebrow: "Guides for",
      title: "Publishing and Status",
      subtitle: "Send the day across, and know which status it's in.",
      items: {
        "GS-05-01": {
          title: "Publishing a Daily Closing",
          question: '"How do I publish my daily closing?"',
        },
        "GS-05-02": {
          title: "Three Words for Three Moments",
          question: '"Which status should my closing be in?"',
        },
      },
    },
    "GS-07": {
      eyebrow: "Guides for",
      title: "Payment Requests",
      subtitle: "Request it, record it, and cancel it when it's wrong.",
      items: {
        "GS-07-01": {
          title: "Request Payment and Keep It on Track",
          question: '"How do I request a payment and track it?"',
        },
        "GS-07-02": {
          title: "Record Your Payment, Full / Partial",
          question: '"They only paid half - how do I record that?"',
        },
        "GS-07-03": {
          title: "Voiding Incorrect Bills",
          question: '"I raised the wrong bill - how do I cancel it?"',
        },
      },
    },
    "GS-08": {
      eyebrow: "Coming soon:",
      title: "Your Team",
      subtitle: "Roles, and the people who help you close. Both of these are in production.",
      items: {
        "GS-08-01": {
          title: "Understanding User Roles in Minty",
          question: '"Who on my team can see and do what?"',
        },
        "GS-08-02": {
          title: "Adding the People Who Help You Close",
          question: '"How do I invite my staff?"',
        },
      },
    },
  },
  supportCards: [
    {
      title: "Contact support",
      description:
        "Contact Daily Minty for more information, personalised help, or to book an hour with a specialist.",
      linkText: "Send a message",
    },
    {
      title: "Watch video guides",
      description:
        "Follow along with a curated walkthrough covering every part of Minty — perfect for visual learners.",
      linkText: "Browse videos",
    },
  ],
};

export default learning;

// The landing page (/). Images, links and icons stay in src/config/landing.ts.

const home = {
  meta: {
    title: "Daily Minty",
    description:
      "Daily Minty makes daily cash closing simple. Petty cash, payment requests and Xero sync in one calm dashboard for small business owners.",
  },
  hero: {
    lede: "Snap the receipt, settle the numbers.",
    seeHow: "See how it works",
    // The big button: to the app's sign-up page.
    getStarted: "Get started",
    // The ticked line under the buttons: the free trial ({days}, src/config/pricing.ts), then
    // "Syncs with" + the Xero name, which stays in English.
    trial: "{days}-day free trial · no card needed",
    trustBefore: "Syncs with",
    imageAlt: "Daily Minty hero image showing a cat with a laptop and phone",
  },
  how: {
    title: "Minty helps you close the day,",
    titleAccent: "everyday.",
    subtitle: "Four methods. One go-to dashboard. Zero spreadsheet trauma.",
    // In the order of src/config/landing.ts's step images. A step's title is also its image's alt.
    steps: [
      {
        title: "Enter today's numbers",
        body: "You'll be making and entering quickly in a clean, guided interface.",
      },
      {
        title: "Check the cash",
        body: "Count your drawer + Minty does the math alongside you.",
      },
      {
        title: "Request payments",
        body: "Create, pay, and track payment requests + Minty keeps everyone aligned on what is owed.",
      },
      {
        title: "Get a clean daily report",
        body: "A clear, organised summary that's ready to review, share or export.",
      },
    ],
  },
  problem: {
    tag: "The Problem",
    // "\n" is the line break; the highlights are the words drawn in colour.
    headline: "Stuck in a messy and\ntiring routine.",
    highlights: ["messy", "tiring"],
    items: [
      "Rushed entries at closing",
      "Numbers don't match",
      "Extra time fixing mistakes",
      "Stress follows you home",
    ],
    imageAlt:
      "A sad black cat sitting in a cardboard box surrounded by receipts representing feeling overwhelmed with business closing tasks",
  },
  outcome: {
    tag: "The Solution",
    title: "Daily closing feels",
    titleAccent: "clear again.",
    // Petty Cash, then Payment Request (the card titles are product names, kept in English).
    cardAlts: [
      "Two Minty cats at a cash register, counting the till with a phone and the day’s receipt",
      "A line of Minty cats carrying boxes of cash past the owner, who checks a wallet, bills and reports",
    ],
  },
  helpsYou: {
    title: "Minty helps you to",
    cards: [
      {
        alt: "Checkmark icon",
        body: "Keep clear daily records, with less stress around the figures.",
      },
      {
        alt: "Sync circle icon",
        body: "See your daily numbers clearly and sync them directly to Xero.",
      },
      {
        alt: "Plan card icon",
        body: "Plan all your shop in one place.",
      },
    ],
  },
  demo: {
    badge: "WATCH HOW IT WORKS",
    title: "See Minty in action",
    play: "Play demo video",
    frameTitle: "Minty Demo",
  },
  keepMeUpdated: {
    // {days} is the free trial (src/config/pricing.ts).
    eyebrow: "Ready to start?",
    title: "{days}-day free trial",
    button: "Get started",
    // The small line under the button: the trial's condition, as the FAQ states it.
    note: "No card needed",
    mascotAlt: "Minty mascot superhero with red cape",
  },
};

export default home;

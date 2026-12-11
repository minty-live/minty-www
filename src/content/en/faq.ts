// /resources/faq: the page's own words. The questions and answers themselves are
// @minty/shared/faq, in English and zh-hk (src/config/faq.ts).

const faq = {
  meta: {
    title: "FAQ",
    description:
      "Answers to common Daily Minty questions, from your first daily closing to running several shops and working with your accountant.",
  },
  hero: {
    // Two lines: "\n" is the break.
    title: "Frequently\nasked questions",
    bubble: "Need help? No worries!",
    mascotAlt: "Minty Teacher Mascot",
  },
  tabs: {
    beginner: "Beginner",
    intermediate: "Intermediate",
    accountant: "Accountant",
  },
  tabIntros: {
    beginner: "New to Minty? Start here — the everyday basics of closing your day.",
    intermediate: "Optimize operations — workflows, tracking codes, and team control options.",
    accountant: "Deep dives — bookkeeper workflows, reconciliation tools, and data mapping.",
  },
  questionPrefix: "Q.",
  table: {
    permission: "PERMISSION",
    allowed: "Allowed",
    notAllowed: "Not allowed",
  },
  support: {
    title: "Still need a hand?",
    body: "Can't find the answer here? {replyPromise} We're real people, happy to help with your numbers.",
    contact: "Contact Support",
    pricing: "See pricing plans",
    mascotAlt: "Minty, the cat mascot, waving",
  },
};

export default faq;

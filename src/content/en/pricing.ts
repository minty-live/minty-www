// /pricing. Prices, plan names and the trial length are shared (src/config/pricing.ts) and filled in
// through {marks}: {pettyCash} {paymentRequest} {superMinty} (plan names), {price} (one module a
// month), {superPrice} (both a month), {extra} (what the second module adds), {days} (the trial),
// and with the language's "/mo": {pricePerMonth}, {superPricePerMonth}.

const pricing = {
  meta: {
    title: "Pricing",
    description:
      "{pettyCash} or {paymentRequest} for {price} a month per shop, or both as {superMinty} for {superPrice}. Every plan starts with a {days}-day free trial.",
  },
  hero: {
    title: "Minty Pricing Plans",
    subtitle: "One subscription. Every daily-closing tool you need.",
    imageAlt: "Minty Superhero Mascot",
  },
  grid: {
    label: "Subscription Types",
    free: "Free",
    // Screen readers only: "Usually HKD 280/mo, now Free".
    usually: "Usually ",
    now: ", now ",
    joinWaitlist: "Join Waitlist",
    // {price} is that plan's monthly price.
    trial: "Free trial for the first {days} days, then {price}/mo.",
    single: {
      // "\n" is the line break.
      subText: "per shop, billed monthly\nSingle service subscription.",
      featuresHeading: "What you get:",
    },
    pettyCash: {
      description:
        "Track every dollar in and out of the till — receipts, floats, and daily reconciliation.",
      features: [
        "Daily petty cash",
        "Cash flow & PDF report",
        "Xero sync (cash entries)",
        "Team invites & roles",
      ],
    },
    paymentRequest: {
      description: "Request supplier payments, log what you paid, and never miss a due date.",
      features: [
        "Payment scheduling & reminder",
        "Supplier & vendor directory",
        "Payment logging & proof upload",
        "Payables & PDF reports",
        "Xero sync (bills & payments)",
        "Team invites & roles",
      ],
    },
    superMinty: {
      description: "Both services, one bill — add the second for just {extra} more.",
      subText: "{pettyCash} + {paymentRequest}, billed monthly.",
      featuresHeading: "Everything in both services:",
      // {plan} is a plan name.
      everythingFrom: "Everything from {plan}",
      features: ["Xero sync (full)", "Multi-shop management", "Team invites & roles"],
      badge: "Best Value",
    },
    note: "*Prices in HKD, billed monthly per shop. Subscribe to one service for {pricePerMonth}, or add the second for just {extra} more — the {superMinty} bundle at {superPricePerMonth}.",
  },
  support: {
    title: "Still have questions?",
    body: "Check our help centre or reach out — we'll match you with the right plan.",
    faq: "Visit FAQ",
    contact: "Contact Support",
  },
};

export default pricing;

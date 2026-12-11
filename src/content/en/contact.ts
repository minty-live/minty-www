// /resources/contact. The API answers with codes (src/lib/contactRules.ts, the route); the form
// turns them into this text (docs/features/site.md, "The contact form"). {marks}: {email},
// {replyPromise}, {seconds}, {minutes}, {count}, {field}, {max}. A `{ one, other }` pair is chosen
// with Intl.PluralRules for the page's language.

const contact = {
  meta: {
    title: "Contact",
    description:
      "Talk to the Daily Minty team: send us a message, email us or chat on WhatsApp. Real people, during business hours.",
  },
  hero: {
    eyebrow: "We're here to help",
    // "Talk to" + "Minty." (the name, drawn in colour).
    titleBefore: "Talk to",
    body: "Real people, helpful answers. Whether you've hit a snag, want a hand setting up, or just have a question about your numbers — drop us a line.",
    imageAlt: "Minty, the cat mascot, at a desk wearing a headset",
  },
  form: {
    title: "Send us a message",
    labels: {
      name: "Your name",
      email: "Email",
      businessName: "Business name",
      topic: "Topic",
      message: "How can we help?",
    },
    required: " (required)",
    placeholders: {
      name: "minty",
      email: "you@business.com",
      businessName: "Optional",
      topicNone: "Pick one...",
      message: "Tell us a bit about...",
    },
    // Keyed by the topic code the form sends (TOPIC_CODES in src/lib/contactRules.ts).
    topics: {
      "getting-started": "Getting started",
      billing: "Billing & pricing",
      technical: "Technical issue",
      xero: "Xero / integrations",
      other: "Something else",
    },
    consent:
      "By submitting, you agree to our [privacy policy]. We'll only use your details to reply to you.",
    send: "Send message →",
    sending: "Sending…",
  },
  sent: {
    title: "Message sent!",
    body: "Thanks for reaching out — we've got your message and will reply to your inbox.",
    again: "Send another message →",
    againIn: "You can send another message in {seconds}s.",
  },
  // A field's problem, by code (src/lib/contactRules.ts).
  problems: {
    summary: "A few details need another look before this can send.",
    empty: {
      name: "Your name is still empty. Add your name to continue.",
      email: "The email is still empty. Add your email so we can reply.",
      businessName: "",
      topic: "No topic is picked yet. Pick the one closest to your question.",
      message: "The message is still empty. Tell us how we can help.",
    },
    tooLong: "{field} is over {max} characters. Shorten it to {max} or fewer.",
    // The {field} of tooLong.
    subjects: {
      name: "Your name",
      email: "The email",
      businessName: "The business name",
      topic: "The topic",
      message: "The message",
    },
    badTopic: "That topic is not one of ours. Pick one from the list.",
    emailIncomplete: "This email looks unfinished. Check it reads like name@business.com.",
    emailAscii: "Email can only contain English letters, numbers and symbols.",
  },
  // The API's error codes, and the form's own.
  errors: {
    offline: "We couldn't reach Daily Minty. Check your connection and send it again.",
    notSent: "Your message didn't send. Try again, or email us at {email}.",
    unreadable: "We couldn't read that message. Refresh the page and send it again.",
    tooLarge: "The message is too long to send. Shorten it and send it again.",
    fixFields: "Some details need another look. Check the highlighted fields and send it again.",
  },
  wait: {
    seconds: {
      one: "Please wait {seconds} second before sending another message.",
      other: "Please wait {seconds} seconds before sending another message.",
    },
    // The form's own limit: {count} sends in ten minutes.
    limit: {
      one: "You've sent {count} messages recently. Please wait {minutes} minute before sending another, or email us directly.",
      other:
        "You've sent {count} messages recently. Please wait {minutes} minutes before sending another, or email us directly.",
    },
    // The API's hourly limit.
    server: {
      one: "You've sent several messages recently. Please try again in about {minutes} minute, or email us directly.",
      other:
        "You've sent several messages recently. Please try again in about {minutes} minutes, or email us directly.",
    },
  },
  cards: {
    email: {
      title: "Email us directly",
      body: "Best for detailed questions. {replyPromise}",
    },
    whatsapp: {
      title: "WhatsApp us",
      body: "Chat directly with our team on WhatsApp during business hours.",
      link: "Start chat →",
    },
    // Opens the Microsoft Bookings page (siteConfig.bookingUrl) in a new tab.
    booking: {
      title: "Book a call",
      body: "Pick a time that suits you for a video call with our team.",
      link: "Book a time →",
    },
    help: {
      title: "Help centre",
      body: "Step-by-step guides, video walkthroughs, and answers to the most common questions.",
      link: "Browse articles →",
    },
  },
};

export default contact;

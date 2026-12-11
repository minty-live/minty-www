// /resources/xero-integration: the hero, the mapping, the guide and the Xero FAQ. The word "Xero"
// stays in English everywhere. Video, ids and the mapping's arrows stay in src/config.
const xero = {
  meta: {
    title: "Xero Integration",
    description:
      "How Daily Minty connects to Xero — what syncs between the two, how to set it up, and how to manage the connection.",
  },
  hero: {
    eyebrow: "How we collaborate",
    titleRest: "Integration",
    subtitle: "Want To Know More About Xero?",
  },
  mapping: {
    title: "What does Xero integration do?",
    rows: [
      {
        left: "Supplier of Petty Cash & Payment Request Module",
        right: "Contacts",
      },
      {
        left: "One Minty Entity",
        right: "One Xero Organisation",
      },
      {
        left: "Chart of Accounts",
        right: "Chart of Accounts",
      },
      {
        left: "Petty Cash Account & Deposit Bank Account",
        right: "Bank Accounts",
      },
      {
        left: "Publish On Payment Request Module",
        right: "Bills",
      },
      {
        left: "Publish On Petty Cash Module",
        right: "Spend & Receive Money",
      },
      {
        left: "Receipt Of Expense (Petty Cash)",
        right: "attachments of account transaction",
      },
      {
        left: "Invoice Of Payment Module",
        right: "attachments of bill",
      },
    ],
  },
  questionPrefix: "Q.",
  guide: {
    title: "Connecting and Managing Xero Integration in Minty",
    items: {
      connect: {
        question: "Let's connect Minty to Xero",
        answer: [
          "Ready to link Minty with Xero? Let's do it together. First, log in to Minty and either create a new entity or pick one you already have. Once your entity is ready, open the module you'd like to work with, click the three-line menu in the top-right corner, and head to Settings. From there, choose Entity & Integration and click Connect to Xero. I'll take you over to Xero, where you'll log in and choose the organization you'd like to manage right on the Allow Access screen. Give it the go-ahead, and that's it. You and Xero are linked and ready to sync.",
        ],
      },
      "what-happens": {
        question: "What happens inside of Minty when I connect?",
        answer: [
          "Curious what happens after you click Connect to Xero? Here's the honest play-by-play. Once you log in and approve access on Xero's screen, which is where you pick your organization rather than inside Minty, Xero sends me back a one-time code. I swap that code for a secure access token, along with a refresh token to keep things running, then read the connection Xero just opened and lock in the organization it points to. One small heads-up: if you approve more than one organization at once, I only keep the first, so be sure to approve just the one you want. From there, I remember that pairing on my side and quietly attach it to every request I make. Whenever my access expires, I renew it in the background so you stay connected without lifting a finger. Nothing else travels back to Xero, and your tokens and organization stay safely with me.",
        ],
      },
      "how-do-i-know": {
        question: "How do I know it's connected?",
        answer: [
          "Once we're connected, you can check things from either side with no guesswork. Over in Minty, I'll show you right away which Xero organization is linked to your entity, right there on the settings card. In Xero, you can confirm the same by opening Manage Connected Apps (just click the nine dots in the top-left corner), where you'll find \"Minty\" already listed and can disconnect anytime. One honest note: disconnecting from the Xero side will disconnect me too, though not at the exact moment you do it. I notice the change the next time I refresh a page, so it may take a little while to catch up.",
        ],
      },
      rules: {
        question: "Are there any rules I should know?",
        answer: [
          "A few firm ground rules keep the connection working and your data in sync.",
          "First, it's one organization to one entity. A Xero organization can be linked to just one Minty entity at a time, so if someone else tries to connect it, even a fellow member of that same organization, I'll turn the request down and hand the access back to Xero. Your Connected Apps page will show the refusal too. One thing to watch: if you connect an organization that's already linked to another of your own entities, I'll quietly move the link over to the new one, so double-check which entity you're connecting.",
          "Second, you'll need to use the same account. Always connect with the very same Xero account you used to sign in to Minty. If the two don't match, I'll refuse the connection, undo the access Xero just granted, and show you an error naming both addresses. This one is a firm requirement rather than a friendly suggestion.",
          "Finally, invitations are personal. Only the exact address that received a Minty invitation can accept it, so opening the link while signed in under a different email simply won't work.",
        ],
      },
      "chart-of-accounts": {
        question: "Why do only certain charts of account show up?",
        answer: [
          "Wondering why the account list looks the way it does? Most of your Xero accounts are yours to pick, and that even includes locked system accounts like Bank Revaluations, Accounts Receivable, and Accounts Payable. I work with those and send them across to Xero for you, so they stay on the list. The only accounts I leave off are the ones Xero locks against direct posting, such as Realised Currency Gains, Sales Tax, Historical Adjustment, Rounding, and Retained Earnings. Choosing one of those would only lead to an error, so I filter them out ahead of time and leave you with the accounts you can actually use.",
        ],
      },
    },
  },
  faq: {
    title: "Xero Integration FAQ",
    subtitle: "Cannot connect to Xero? I'm here to help.",
    boxTitle: "Xero Integration FAQ",
    buttonText: "Minty FAQ",
    items: {
      q1: {
        question: "How do I disconnect from Xero?",
        answer:
          "No hard feelings, disconnecting is quick and you can do it from either side. If you'd like to unlink from within Minty, just click the Disconnect button and I'll close the Xero connection at the same time. If you'd rather do it from Xero, head to Manage Connected Apps and click Disconnect there, which unlinks Minty right along with it. Either way, both sides disconnect together, so you only ever need to do it once.",
      },
      q2: {
        question: "What does the integration not cover?",
        answer:
          "Great question, and I like being upfront about where I stop. I keep connections strictly one-to-one, so a single Xero organization only ever links to one Minty entity. I also won't connect if you're signed in to Xero as a different person than the one who clicked, since the two have to match. Invitations stay personal too, so only the exact address an invite was sent to can accept it. When it comes to your data, I never delete your Xero contacts. I only add and update, so nothing goes missing by accident. In certain pickers, like expense and owner accounts, I quietly leave out the accounts Xero manages on its own. There aren't any sync settings to fiddle with either, since I handle the timing myself. If there's something specific you're wondering whether I handle, just ask and I'll always tell you straight.",
      },
      q3: {
        question: "Where do payment processing fees show up in Xero?",
        answer:
          "Whenever you publish from Minty, I send each transaction to its place in Xero for you. Publish from the petty cash module and I'll record it under Spend & Receive Money, where you can check it anytime under Cash In & Out on your Xero Home page. Every petty cash transaction shows up there, sorted by its type. Publish from the payment module and I'll post it to Bills instead, so just open the Bills page in Xero and your recorded transaction will be waiting there.",
      },
      q4: {
        question: "How do I reconcile my sales data in Xero?",
        answer:
          "Reconciling happens over in Xero, and the path depends on which module you're using. For the payment module, I keep it hands-off. I pull your bank feed and drop it straight onto your Xero bank statement, so you can head there and reconcile right away. The petty cash module takes one extra step to reach the bank statement. Once you publish from Minty, your entries land on Xero's Account Transactions page. From there, export them as a CSV, then import that CSV into your bank statement page, and now you can reconcile them in Xero just like everything else.",
      },
      q5: {
        question: "When does my data sync, and is there anything I can adjust?",
        answer:
          "Here's the honest rundown. I don't run a constant real-time stream. Instead, I move data at two natural moments. Coming in from Xero, I keep a local copy of your chart of accounts and contacts so pages load fast. I download everything when you first connect, then quietly refresh it as you visit the relevant pages, updating only what's actually changed. I never delete a contact, so I only ever add and update. Going out to Xero, your transactions are sent when you Publish a report, which I handle in the background so you're never left waiting. Behind the scenes I keep the connection alive on my own, and your access renews automatically whenever it's needed. Apart from connecting and logging in, there are no sync settings for you to manage. I take care of the timing.",
      },
    },
  },
};

export default xero;

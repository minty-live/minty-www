// The FAQ on /resources/faq. Every answer describes what Minty actually does today - checked
// against minty-petty-cash-api, minty-petty-cash-web and Minty's docs on 2026-10-26. Change an
// answer when the product changes, not before: a promise here is a promise to a customer.
//
// Since 2026-12-03 the words are the dictionary's (src/content/<lang>/faq.ts, keyed by id); this
// file holds what every language shares: the order, the tabs, the layout and the roles table's
// ticks.
//
// ENGLISH is `@minty/shared/faq` since 2026-12-08 (the user): the one FAQ the Minty apps' "Talk to
// Minty" shows too, all its questions. Change an English answer there, release the package and
// bump this site's pin. zh-hk still reads its dictionary (its 17 questions as translated) until
// its words follow the shared FAQ (known-gaps, "zh-hk later"); `en/faq.ts`'s items stay only as
// the shape zh-hk translates.
import { siteConfig } from "./site";
import { fmt } from "@/i18n/format";
import type { Dictionary } from "@/content/types";
import type { FaqTextBlock, ListItem } from "@/content/blocks";
import { FAQ as SHARED_FAQ } from "@minty/shared/faq";

export type { ListItem };

// The roles table's columns, in order: the table (FaqAccordion) and the FAQPage JSON-LD's
// one-sentence-per-row text (src/lib/faqJsonLd.ts) both read it. Role names are the app's own
// labels, shown in English in every language.
export const ROLES = ["CASHIER", "SHOP MANAGER", "ACCOUNTANT", "ADMIN"] as const;
type Role = (typeof ROLES)[number];

// One row of the roles table.
export type PermissionRow = {
  name: string;
  roles: Record<Role, boolean>;
};

// The block types FaqAccordion renders.
export type FaqBlock =
  | Exclude<FaqTextBlock, { type: "permissions-table" }>
  | { type: "permissions-table"; permissions: PermissionRow[] };

export type FaqCategory = "beginner" | "intermediate" | "accountant";

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  wide?: boolean;
  body: FaqBlock[];
}

type FaqId = keyof Dictionary["faq"]["items"];

const everyone = { CASHIER: true, "SHOP MANAGER": true, ACCOUNTANT: true, ADMIN: true };
const managersUp = { CASHIER: false, "SHOP MANAGER": true, ACCOUNTANT: true, ADMIN: true };
const accountantsUp = { CASHIER: false, "SHOP MANAGER": false, ACCOUNTANT: true, ADMIN: true };

// Matches minty-petty-cash-api/core/policy.py (2026-10-26), row by row in the order of the
// table's names in the dictionary.
const ROLES_TABLE: Record<Role, boolean>[] = [
  everyone, // Prepare and submit a daily closing
  everyone, // See every daily closing in the shop
  everyone, // Edit or delete a closing you saved
  managersUp, // Delete anyone's closing
  accountantsUp, // Sales method and expense code settings
  accountantsUp, // Publish to Xero
  accountantsUp, // Connect and disconnect Xero
];

// The FAQ in page order, with its tab and whether it spans both columns.
const FAQ_ORDER: { id: FaqId; category: FaqCategory; wide?: boolean }[] = [
  { id: "not-finished", category: "beginner" },
  { id: "closing-time", category: "beginner" },
  { id: "skip-day", category: "beginner" },
  { id: "exact-numbers", category: "beginner" },
  { id: "dont-match", category: "beginner" },
  { id: "change-numbers", category: "beginner" },
  { id: "no-receipt", category: "beginner" },
  { id: "same-day-upload", category: "beginner" },
  { id: "something-off", category: "beginner" },
  { id: "monitoring-shop", category: "beginner" },
  { id: "customer-support", category: "beginner" },
  { id: "one-closing-a-day", category: "intermediate" },
  { id: "fix-a-day", category: "intermediate" },
  { id: "share-with-accountant", category: "intermediate" },
  { id: "export-ledger", category: "accountant", wide: true },
  { id: "edit-published", category: "accountant", wide: true },
  { id: "user-permissions", category: "accountant", wide: true },
];

/**
 * The FAQ in one language: English is the shared FAQ; another language is FAQ_ORDER plus its
 * dictionary's questions and answers. Server only in practice: the page builds the list and hands
 * it to FaqCategories, since the browser gets only the dictionary's `faq` section.
 */
export function faqItems(t: Dictionary, isEnglish: boolean): FaqItem[] {
  if (isEnglish) {
    return SHARED_FAQ.map(({ id, category, wide, question, body }) => ({
      id,
      category,
      wide,
      question,
      body,
    }));
  }
  const vars = { email: siteConfig.contactEmail, replyPromise: t.shared.site.replyPromise };
  const fill = (text: string) => fmt(text, vars);
  const block = (b: FaqTextBlock): FaqBlock => {
    switch (b.type) {
      case "p":
      case "p-strong":
        return { ...b, text: fill(b.text) };
      case "ul":
        return {
          ...b,
          items: b.items.map((it) =>
            typeof it === "string" ? fill(it) : { strong: fill(it.strong), text: fill(it.text) },
          ),
        };
      case "ol":
        return { ...b, items: b.items.map(fill) };
      case "permissions-table":
        return {
          type: b.type,
          permissions: b.rows.map((name, i) => ({ name, roles: ROLES_TABLE[i] })),
        };
    }
  };
  return FAQ_ORDER.map(({ id, category, wide }) => {
    const text = t.faq.items[id];
    return { id, category, wide, question: text.question, body: text.body.map(block) };
  });
}

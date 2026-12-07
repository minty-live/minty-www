// The shape of a FAQ answer: shared by the English text (which defines it), every translation and
// the components. A translation keeps the kinds of block but writes its own words.

export type ListItem = string | { strong: string; text: string };

export type FaqTextBlock =
  | { type: "p"; text: string }
  | { type: "p-strong"; text: string }
  | { type: "ul"; items: ListItem[] }
  | { type: "ol"; items: string[] }
  // The roles table: one name a row, in src/config/faq.ts's row order (which holds the ticks).
  | { type: "permissions-table"; rows: string[] };

export interface FaqTextItem {
  question: string;
  body: FaqTextBlock[];
}

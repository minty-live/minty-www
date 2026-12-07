import { ROLES, type FaqBlock, type FaqItem } from "@/config/faq";

/**
 * The FAQPage structured data for /resources/faq (2026-12-03), built from the same `faqItems`
 * the page shows, so there is one copy of every answer. It is for AI readers: Google has shown FAQ
 * rich results only for authoritative government and health sites since 2023.
 *
 * Answers become plain text. The roles table becomes one sentence per row,
 * "<permission>: <roles that have it, comma-separated>." in the table's column order.
 */
function blockText(block: FaqBlock): string[] {
  switch (block.type) {
    case "p":
    case "p-strong":
      return [block.text];
    case "ul":
      return block.items.map((it) => (typeof it === "string" ? it : `${it.strong} ${it.text}`));
    case "ol":
      return block.items;
    case "permissions-table":
      return block.permissions.map((row) => {
        const roles = ROLES.filter((role) => row.roles[role]);
        return `${row.name}: ${roles.length ? roles.join(", ") : "none"}.`;
      });
  }
}

function answerText(item: FaqItem): string {
  return item.body.flatMap(blockText).join(" ");
}

/** `lang`: the page's BCP 47 code (zh-HK), as its <html lang>. */
export function faqPageJsonLd(items: FaqItem[], lang: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: answerText(item) },
    })),
  };
}

/** JSON for a <script type="application/ld+json">: `<` escaped so no text can close the tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

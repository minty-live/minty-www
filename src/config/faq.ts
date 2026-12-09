// The FAQ on /resources/faq is `@minty/shared/faq` (user, 2026-12-08; zh-hk 2026-12-09): the one
// FAQ the Minty apps' "Talk to Minty" shows too, in English and Traditional Chinese (Hong Kong),
// so the site and the apps never say different things. Its items carry their id, tab (`category`),
// layout (`wide`) and the roles table's ticks. Change a question or an answer there
// (minty-shared-ts src/faq/index.ts and zh-hk.ts), release the package and bump this site's pin.
// The page's own words (title, tabs, tab intros, the table's headers) stay in src/content/<lang>/.
import { faqIn, type FaqItem, type FaqLanguage } from "@minty/shared/faq";

export { ROLES } from "@minty/shared/faq";
export type { FaqBlock, FaqItem, ListItem, PermissionRow } from "@minty/shared/faq";

export type FaqCategory = FaqItem["category"];

/** The FAQ language a page's language reads: English for English (and the test locale). */
export function faqLanguage(segment: string, isEnglish: boolean): FaqLanguage {
  if (isEnglish) return "en";
  if (segment === "zh-hk") return "zh-hk";
  throw new Error(`/resources/faq: no FAQ in "${segment}" - add it to @minty/shared/faq first`);
}

/** The FAQ in one language: the same questions, order and tabs in every language. */
export function faqItems(language: FaqLanguage): FaqItem[] {
  return faqIn(language);
}

import { notFound } from "next/navigation";

/**
 * Any address under a language that is not a page: a 404 with the styled not-found page
 * (app/[lang]/not-found.tsx), inside the language's own layout. Un-prefixed addresses arrive here
 * as /en/... through next.config.ts's rewrite, and so does an unknown language (/xx/pricing becomes
 * /en/xx/pricing), so this is the site's one 404.
 *
 * `dynamicParams = true` here only: the layout's `false` would otherwise reach this segment, and
 * Next would answer 404 before rendering anything, with its unstyled default page.
 */
export const dynamicParams = true;

export default function NotFoundCatchAll() {
  notFound();
}

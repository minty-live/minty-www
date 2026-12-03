"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { localizedHref } from "./locales";
import { useLocale } from "./LocaleProvider";

/**
 * next/link with the page's language applied to the href (`localizedHref`): `/pricing` on a
 * `/test/...` page goes to `/test/pricing`. Every internal link on the site goes through this;
 * ESLint refuses `next/link` anywhere else (eslint.config.mjs), so no component builds a
 * `/${lang}/...` string itself. Server components can render it too.
 */
export default function LocaleLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { locale } = useLocale();
  return <Link href={localizedHref(href, locale)} {...props} />;
}

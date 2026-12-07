"use client";

import { usePathname } from "next/navigation";
import { localizedHref, stripLocale } from "@/i18n/locales";
import { useLocale } from "@/i18n/LocaleProvider";
import { useDict } from "@/i18n/DictionaryProvider";

/**
 * The same page in each other language, in that language's own name (2026-12-03). Plain <a>
 * links, so a crawler follows them as it would any link, and so the page loads in full in the
 * other language. Nothing is remembered: the next page's language is its URL's. Shown only when
 * more than one language is enabled, and never on the English-only Legal centre.
 */
export default function LanguageSwitcher({
  className,
  linkClassName,
  onNavigate,
}: {
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
}) {
  const { locale, locales, localized } = useLocale();
  const label = useDict().shared.nav.languageLabel;
  const path = stripLocale(usePathname() ?? "/", locales);
  const others = locales.filter((l) => l.segment !== locale);
  if (!localized || others.length === 0) return null;

  return (
    <div className={className} role="group" aria-label={label}>
      {others.map((l) => (
        <a
          key={l.segment}
          href={localizedHref(path, l.segment)}
          hrefLang={l.lang}
          lang={l.lang}
          className={linkClassName}
          onClick={onNavigate}
        >
          {l.name}
        </a>
      ))}
    </div>
  );
}

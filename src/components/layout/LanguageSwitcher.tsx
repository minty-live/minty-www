"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";
import { localizedHref, stripLocale } from "@/i18n/locales";
import { useLocale } from "@/i18n/LocaleProvider";
import { useDict } from "@/i18n/DictionaryProvider";

/**
 * The same page in another language (2026-12-03; redesigned 2026-12-10). Every language is named
 * in itself (English, 繁體中文), so someone on a page they cannot read still finds their own. The
 * links are plain <a> and always in the HTML, so a crawler follows them as it would any link.
 * Nothing is remembered: a page's language is its URL's. Shown only when more than one language
 * is enabled, and never on the English-only Legal centre.
 *
 * - `menu` (the navbar, from md): a globe, the current language's short name (EN, 繁中) and a
 *   list that opens on hover and on keyboard focus (focus-within), like Resources. A secondary
 *   control: smaller and greyer than the menu, set apart before the buttons.
 * - `list` (the phone menu's foot, the footer): a globe and every language in a row, the current
 *   one in bold and not a link.
 */
export default function LanguageSwitcher({
  variant,
  className,
  onNavigate,
}: {
  variant: "menu" | "list";
  className?: string;
  onNavigate?: () => void;
}) {
  const { locale, locales, localized } = useLocale();
  const label = useDict().shared.nav.languageLabel;
  const path = stripLocale(usePathname() ?? "/", locales);
  const current = locales.find((l) => l.segment === locale);
  if (!localized || !current || locales.length < 2) return null;

  const link = (l: (typeof locales)[number], linkClass: string) =>
    l.segment === locale ? (
      <span
        key={l.segment}
        lang={l.lang}
        aria-current="true"
        className={cn(linkClass, "font-bold text-ink")}
      >
        {l.name}
      </span>
    ) : (
      <a
        key={l.segment}
        href={localizedHref(path, l.segment)}
        hrefLang={l.lang}
        lang={l.lang}
        className={linkClass}
        onClick={onNavigate}
      >
        {l.name}
      </a>
    );

  if (variant === "list") {
    return (
      <div
        role="group"
        aria-label={label}
        className={cn("flex flex-wrap items-center gap-x-1 text-[13px] text-ink-muted", className)}
      >
        <Icon name="globe" width={18} height={18} aria-hidden="true" />
        {locales.map((l) =>
          link(
            l,
            "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 font-semibold hover:text-ink transition-colors",
          ),
        )}
      </div>
    );
  }

  return (
    <div className={cn("relative group", className)}>
      <button
        type="button"
        aria-label={`${label}: ${current.name}`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-medium text-ink-muted hover:bg-ink/6 hover:text-ink transition-colors"
      >
        <Icon name="globe" width={18} height={18} aria-hidden="true" />
        <span lang={current.lang}>{current.short}</span>
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block w-1.5 h-1.5 border-r-2 border-b-2 border-current rotate-45 -translate-y-px transition-transform group-hover:rotate-225 group-focus-within:rotate-225"
        />
      </button>
      {/* Opens on hover and on keyboard focus (focus-within), so its links are reached with Tab;
          a plain list of links, as Resources is - not role="menu". */}
      <div
        role="group"
        aria-label={label}
        className={cn(
          "absolute top-full right-0 translate-y-1.5 min-w-[160px]",
          "bg-white border border-ink/10 rounded-2xl shadow-minty-lg p-2 z-60",
          "opacity-0 invisible pointer-events-none transition-all duration-150",
          "group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0",
          "group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:translate-y-0",
          'before:content-[""] before:absolute before:-top-2 before:left-0 before:right-0 before:h-2',
        )}
      >
        {locales.map((l) =>
          link(
            l,
            "flex min-h-11 items-center px-3.5 py-2.5 rounded-[10px] text-sm text-ink hover:bg-teal/10 hover:text-teal-deep transition-colors",
          ),
        )}
      </div>
    </div>
  );
}

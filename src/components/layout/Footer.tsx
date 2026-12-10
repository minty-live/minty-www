"use client";

// A client component (2026-12-03) so it reads the page's language and text from context: it is
// on every page, the Legal centre's included, which has no language segment to read on the server.
import Link from "@/i18n/LocaleLink";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { footerLabel, getVisibleFooterLinks, type FooterLink } from "@/config/footer";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { useLocale } from "@/i18n/LocaleProvider";
import { useDict } from "@/i18n/DictionaryProvider";
import { cn } from "@/lib/utils";
import Container from "@/components/ui/Container";
import LanguageSwitcher from "./LanguageSwitcher";

function FooterAnchor({
  href,
  external,
  englishOnly,
  className,
  children,
}: {
  href: string;
  external?: boolean;
  /**
   * On a page in another language, a link to the English-only Legal centre: hreflang="en", and
   * this sentence as its title. (The visible "English" mark is in the translated label itself.)
   */
  englishOnly?: string;
  className?: string;
  children: React.ReactNode;
}) {
  // mailto:/tel: must be plain anchors — Next's <Link> routes them through the
  // client router, which swallows every click after the first (same URL, treated
  // as a no-op). No target="_blank" either, or the browser leaves a blank tab open.
  if (/^(mailto:|tel:)/i.test(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return external ? (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <Link
      href={href}
      className={className}
      hrefLang={englishOnly ? "en" : undefined}
      title={englishOnly}
    >
      {children}
    </Link>
  );
}

// At least 44px tall: these are tap targets on a phone.
const baseTextClass =
  "inline-flex min-h-11 items-center px-2 text-ink-muted no-underline text-[13px] font-semibold hover:text-ink transition-colors";

function FooterMenuItem({ link }: { link: FooterLink }) {
  const t = useDict();
  const { locale } = useLocale();
  const label = footerLabel(link.label, t);
  const hasChildren = !!link.children && link.children.length > 0;
  const buttonClass =
    "inline-flex min-h-11 items-center justify-center rounded-xl bg-ink text-white text-sm font-semibold px-[18px] py-[8px]";

  if (!hasChildren) {
    return (
      <FooterAnchor
        href={link.href}
        external={link.external}
        englishOnly={
          link.englishOnly && locale !== DEFAULT_LOCALE ? t.shared.footer.englishOnly : undefined
        }
        className={link.style === "button" ? buttonClass : baseTextClass}
      >
        {label}
      </FooterAnchor>
    );
  }

  return (
    <div className="relative group flex items-center h-full">
      <button
        type="button"
        className={cn(baseTextClass, "gap-1.5 bg-transparent border-0 cursor-pointer font-sans")}
      >
        {label}
        <span
          aria-hidden="true"
          className="inline-block w-[6px] h-[6px] border-r-2 border-b-2 border-current rotate-45 -translate-y-px transition-transform group-hover:rotate-225 group-focus-within:rotate-225"
        />
      </button>
      {/* Opens on hover and on keyboard focus (focus-within): a plain list of links, not
          role="menu", which promises arrow-key navigation this does not have. */}
      <ul
        aria-label={label}
        className={cn(
          "absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-1.5 mb-1.5",
          "min-w-[180px] list-none p-2",
          "bg-white border border-ink/10 rounded-2xl shadow-minty-lg z-60",
          "opacity-0 invisible pointer-events-none transition-all duration-150",
          "group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:-translate-y-2.5",
          "group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:-translate-y-2.5",
          'after:content-[""] after:absolute after:-bottom-2 after:left-0 after:right-0 after:h-2',
        )}
      >
        {link.children!.map((child) => (
          <li key={child.key}>
            <FooterAnchor
              href={child.href}
              external={child.external}
              className="block min-h-11 px-3.5 py-3 rounded-[10px] text-sm font-semibold text-ink bg-transparent hover:bg-teal/10 hover:text-teal-deep transition-colors"
            >
              {footerLabel(child.label, t)}
            </FooterAnchor>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  const visibleLinks = getVisibleFooterLinks();
  const t = useDict();

  return (
    <footer
      className="bg-cream py-6 md:py-9 border-t border-ink/6"
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">
        {t.shared.footer.heading}
      </h2>
      <Container className="flex flex-col md:flex-row md:justify-between items-center gap-4 md:gap-6">
        <div className="flex flex-col md:flex-row gap-[18px] items-center text-ink-muted text-[12px] md:text-[13px]">
          <Link
            href="/"
            aria-label={t.shared.nav.homeLabel}
            className="inline-flex min-h-11 items-center"
          >
            <Image
              src="/brand/minty-logo-v2.webp"
              alt=""
              width={54}
              height={40}
              className="h-[40px] w-auto block"
            />
          </Link>
          <span>
            © {year} {siteConfig.author.name}
          </span>
        </div>
        <nav
          className="flex flex-wrap justify-center gap-x-1.5 md:gap-x-2 items-center"
          aria-label={t.shared.footer.navLabel}
        >
          {visibleLinks.map((link) => (
            <FooterMenuItem key={link.key} link={link} />
          ))}
          {/* The language choice once more at the foot of the page (hidden on the Legal centre). */}
          <LanguageSwitcher variant="list" className="md:ml-2" />
        </nav>
      </Container>
    </footer>
  );
}

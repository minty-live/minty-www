"use client";

import Link from "@/i18n/LocaleLink";
import { useDict } from "@/i18n/DictionaryProvider";
import { withLink } from "@/i18n/withLink";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ALL_OPTIONAL, NECESSARY_ONLY } from "@/lib/consent";
import { useConsent } from "./ConsentProvider";

/**
 * First-visit notice: shown until the visitor makes a choice for this policy version. It does not
 * block the page. Accept and Reject carry the same weight (one is never the "easy" button).
 *
 * It may cover the footer: the page ends at the footer, with no space added below it (owner,
 * 2026-12-03 - a spacer the banner's height left a white strip under the footer). The banner has
 * its own Manage button, so a covered Manage cookies link costs nothing.
 */
export default function CookieBanner() {
  const { save, openPreferences } = useConsent();
  const t = useDict().shared.consent;

  return (
    <section
      aria-label={t.bannerLabel}
      className="fixed inset-x-0 bottom-0 z-70 border-t border-ink/10 bg-white p-4 shadow-minty-lg md:inset-x-auto md:bottom-4 md:left-4 md:max-w-[440px] md:rounded-2xl md:border"
    >
      <p className="text-sm leading-relaxed text-ink-soft">
        {withLink(t.bannerText, (words) => (
          <Link href={siteConfig.cookieUrl} className="font-semibold text-teal-deep underline">
            {words}
          </Link>
        ))}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="grow whitespace-nowrap"
          onClick={() => save(ALL_OPTIONAL)}
        >
          {t.acceptAll}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="grow whitespace-nowrap"
          onClick={() => save(NECESSARY_ONLY)}
        >
          {t.rejectOptional}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="grow whitespace-nowrap"
          onClick={openPreferences}
        >
          {t.manage}
        </Button>
      </div>
    </section>
  );
}

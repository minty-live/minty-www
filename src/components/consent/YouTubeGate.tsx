"use client";

import Link from "@/i18n/LocaleLink";
import { useDict } from "@/i18n/DictionaryProvider";
import { withLink } from "@/i18n/withLink";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { useConsent } from "./ConsentProvider";

/**
 * Stands in for a YouTube iframe while Marketing is off (Cookie Policy §6): nothing from YouTube
 * loads until the visitor plays this one video or allows YouTube for good.
 */
export default function YouTubeGate({
  onPlayOnce,
  className,
}: {
  onPlayOnce: () => void;
  className?: string;
}) {
  const { consent, save } = useConsent();
  const t = useDict().shared.consent;
  const allowYouTube = () =>
    save({ functional: false, analytics: false, ...consent, marketing: true });

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-3 bg-ink-deep p-4 text-center text-white",
        className,
      )}
    >
      <p className="max-w-[420px] text-sm leading-relaxed text-white">
        {withLink(t.gateText, (words) => (
          <Link href={siteConfig.cookieUrl} className="font-semibold underline">
            {words}
          </Link>
        ))}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onPlayOnce}
          className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold text-ink hover:bg-mint-soft"
        >
          {t.playOnce}
        </button>
        <button
          type="button"
          onClick={allowYouTube}
          className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.7)] hover:bg-white/10"
        >
          {t.alwaysAllow}
        </button>
      </div>
    </div>
  );
}

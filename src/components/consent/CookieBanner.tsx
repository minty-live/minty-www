"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/i18n/LocaleLink";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ALL_OPTIONAL, NECESSARY_ONLY } from "@/lib/consent";
import { useConsent } from "./ConsentProvider";

/**
 * First-visit notice: shown until the visitor makes a choice for this policy version. It does not
 * block the page. Accept and Reject carry the same weight (one is never the "easy" button).
 *
 * A spacer as tall as the banner ends the page, so the footer (and its Manage cookies) can still
 * be scrolled clear of it on a phone, where the banner spans the bottom of the screen.
 */
export default function CookieBanner() {
  const { save, openPreferences } = useConsent();
  const ref = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      // Height plus the gap below it (the card sits 16px up from `md`).
      setHeight(Math.ceil(window.innerHeight - el.getBoundingClientRect().top)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div aria-hidden="true" style={{ height }} />
      <section
        ref={ref}
        aria-label="Cookie choices"
        className="fixed inset-x-0 bottom-0 z-70 border-t border-ink/10 bg-white p-4 shadow-minty-lg md:inset-x-auto md:bottom-4 md:left-4 md:max-w-[440px] md:rounded-2xl md:border"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          We use necessary cookies to run this site. With your permission we also let YouTube load
          its videos, which can set its own cookies. Read our{" "}
          <Link href={siteConfig.cookieUrl} className="font-semibold text-teal-deep underline">
            Cookie Policy
          </Link>
          .
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="grow whitespace-nowrap"
            onClick={() => save(ALL_OPTIONAL)}
          >
            Accept all
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="grow whitespace-nowrap"
            onClick={() => save(NECESSARY_ONLY)}
          >
            Reject optional
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="grow whitespace-nowrap"
            onClick={openPreferences}
          >
            Manage
          </Button>
        </div>
      </section>
    </>
  );
}

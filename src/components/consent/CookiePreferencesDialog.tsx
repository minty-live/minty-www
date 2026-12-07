"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "@/i18n/LocaleLink";
import { useDict } from "@/i18n/DictionaryProvider";
import { withLink } from "@/i18n/withLink";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { siteConfig } from "@/config/site";
import { ALL_OPTIONAL, NECESSARY_ONLY, type Consent } from "@/lib/consent";
import { useConsent } from "./ConsentProvider";

// The optional categories, in the Cookie Policy's order (§5); their names and text are the
// dictionary's shared.consent (the names stay the policy's own in every language).
const CATEGORIES = ["functional", "analytics", "marketing"] as const satisfies (keyof Consent)[];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The Cookie Policy's "Manage cookies" control (§5): Necessary is always on, the rest are choices. */
export default function CookiePreferencesDialog({ onClose }: { onClose: () => void }) {
  const { consent, save } = useConsent();
  const [draft, setDraft] = useState<Consent>(consent ?? NECESSARY_ONLY);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const t = useDict().shared.consent;

  // Focus moves in on open and back to whatever opened the dialog on close; Tab stays inside.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-80 flex items-end justify-center bg-[#111313]/48 md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-minty-lg md:max-w-[520px] md:rounded-2xl md:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-xl font-extrabold text-ink-deep">
            {t.manageCookies}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-muted hover:bg-mint-soft hover:text-ink"
          >
            <Icon name="close" width={24} height={24} />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {withLink(t.dialogText, (words) => (
            <Link
              href={siteConfig.cookieUrl}
              onClick={onClose}
              className="font-semibold text-teal-deep underline"
            >
              {words}
            </Link>
          ))}
        </p>

        <ul className="mt-4 divide-y divide-line-soft border-y border-line-soft">
          <li className="flex min-h-11 items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-ink">{t.necessary}</p>
              <p className="text-sm text-ink-muted">{t.necessaryBody}</p>
            </div>
            <span className="shrink-0 pt-0.5 text-sm font-semibold text-teal-deep">
              {t.alwaysOn}
            </span>
          </li>
          {CATEGORIES.map((key) => {
            const c = { key, title: t[key], body: t[`${key}Body`] };
            const id = `${titleId}-${c.key}`;
            return (
              <li key={c.key}>
                {/* The whole row is the tap target; the input draws as a switch. */}
                <label
                  htmlFor={id}
                  className="flex min-h-11 cursor-pointer items-start justify-between gap-4 py-3"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-bold text-ink">{c.title}</span>
                    <span id={`${id}-about`} className="block text-sm text-ink-muted">
                      {c.body}
                    </span>
                  </span>
                  <input
                    id={id}
                    type="checkbox"
                    role="switch"
                    aria-describedby={`${id}-about`}
                    checked={draft[c.key]}
                    onChange={(e) => setDraft({ ...draft, [c.key]: e.target.checked })}
                    className="relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-ink/20 transition-colors before:absolute before:left-0.5 before:top-0.5 before:h-5 before:w-5 before:rounded-full before:bg-white before:shadow-minty-sm before:transition-transform before:content-[''] checked:bg-cta checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  />
                </label>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            variant="pill-dark"
            size="sm"
            className="flex-1 basis-full md:basis-0"
            onClick={() => save(draft)}
          >
            {t.save}
          </Button>
          <Button variant="ghost" size="sm" className="flex-1" onClick={() => save(ALL_OPTIONAL)}>
            {t.acceptAll}
          </Button>
          <Button variant="ghost" size="sm" className="flex-1" onClick={() => save(NECESSARY_ONLY)}>
            {t.rejectOptional}
          </Button>
        </div>
      </div>
    </div>
  );
}

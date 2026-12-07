"use client";

import { useConsent } from "./ConsentProvider";
import { useDict } from "@/i18n/DictionaryProvider";

/** The footer's way back to the cookie choice, on every page (Cookie Policy §5). */
export default function ManageCookiesButton({ className }: { className?: string }) {
  const { openPreferences } = useConsent();
  const label = useDict().shared.consent.manageCookies;
  return (
    <button type="button" onClick={openPreferences} className={className}>
      {label}
    </button>
  );
}

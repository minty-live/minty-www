"use client";

import { useConsent } from "./ConsentProvider";
import { useDict } from "@/i18n/DictionaryProvider";

/**
 * The way back to the cookie choice (Cookie Policy §5): at the end of the Cookie Policy page since
 * 2026-12-09 (it was in every page's footer). The banner has its own Manage button.
 */
export default function ManageCookiesButton({ className }: { className?: string }) {
  const { openPreferences } = useConsent();
  const label = useDict().shared.consent.manageCookies;
  return (
    <button type="button" onClick={openPreferences} className={className}>
      {label}
    </button>
  );
}

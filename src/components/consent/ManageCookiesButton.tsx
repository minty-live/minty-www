"use client";

import { useConsent } from "./ConsentProvider";

/** The footer's way back to the cookie choice, on every page (Cookie Policy §5). */
export default function ManageCookiesButton({ className }: { className?: string }) {
  const { openPreferences } = useConsent();
  return (
    <button type="button" onClick={openPreferences} className={className}>
      Manage cookies
    </button>
  );
}

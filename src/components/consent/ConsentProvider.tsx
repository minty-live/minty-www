"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  consentSnapshot,
  parseConsent,
  subscribeConsent,
  writeConsent,
  type Consent,
} from "@/lib/consent";
import CookieBanner from "./CookieBanner";
import CookiePreferencesDialog from "./CookiePreferencesDialog";

interface ConsentContextValue {
  /** False on the server and during hydration: the choice is not known yet. */
  ready: boolean;
  /** The visitor's choice for this policy version, or null when none was made. */
  consent: Consent | null;
  save: (consent: Consent) => void;
  openPreferences: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function useConsent(): ConsentContextValue {
  const value = useContext(ConsentContext);
  if (!value) throw new Error("useConsent outside ConsentProvider");
  return value;
}

/** YouTube (and any future marketing technology) may load. */
export function useMarketingAllowed(): boolean {
  return useConsent().consent?.marketing === true;
}

const serverSnapshot = () => null;

/**
 * The site's cookie choice (src/lib/consent.ts): the banner on a first visit, the Manage cookies
 * dialog (opened from the banner and the footer) and the choice every gated embed reads.
 */
export default function ConsentProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribeConsent, consentSnapshot, serverSnapshot);
  const ready = raw !== null;
  const consent = useMemo(() => (raw === null ? null : parseConsent(raw)), [raw]);
  const [dialogOpen, setDialogOpen] = useState(false);

  const save = useCallback((next: Consent) => {
    writeConsent(next);
    setDialogOpen(false);
  }, []);
  const openPreferences = useCallback(() => setDialogOpen(true), []);
  const closePreferences = useCallback(() => setDialogOpen(false), []);

  const value = useMemo(
    () => ({ ready, consent, save, openPreferences }),
    [ready, consent, save, openPreferences],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {ready && consent === null && !dialogOpen && <CookieBanner />}
      {dialogOpen && <CookiePreferencesDialog onClose={closePreferences} />}
    </ConsentContext.Provider>
  );
}

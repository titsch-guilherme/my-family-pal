// Consent state of the visit: reads the shared choice (cookie `mfp_consent`), turns GA4 on only after "Accept"
// and off (deleting its cookies) when the visitor withdraws (RF-LND-COOKIES-001..006).

import { analyticsAllowed, decide, type Analytics, type ConsentChoice, type ConsentStatus, type ConsentStore } from '@mfp/web-consent';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface ConsentState {
  /** `undefined` until the browser choice is read (the pre-rendered notice is still pending; nothing loads before it). */
  readonly choice: ConsentChoice | null | undefined;
  readonly panelOpen: boolean;
  readonly decide: (status: ConsentStatus) => void;
  readonly openPanel: () => void;
  readonly closePanel: () => void;
  /** Page view and events go to GA4 only when allowed. */
  readonly analytics: Analytics;
}

const ConsentContext = createContext<ConsentState | null>(null);

export interface ConsentProviderProps {
  readonly store: ConsentStore;
  readonly analytics: Analytics;
  readonly now?: () => Date;
  readonly children: ReactNode;
}

export function ConsentProvider({ store, analytics, now = () => new Date(), children }: ConsentProviderProps) {
  const [choice, setChoice] = useState<ConsentChoice | null | undefined>(undefined);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    const stored = store.read();
    setChoice(stored);
    if (analyticsAllowed(stored)) analytics.enable();
  }, [store, analytics]);

  const decideStatus = useCallback(
    (status: ConsentStatus) => {
      const next = decide(status, now());
      store.write(next);
      setChoice(next);
      setPanelOpen(false);
      if (status === 'accepted') analytics.enable();
      else analytics.disable();
    },
    [store, analytics, now],
  );

  const value = useMemo<ConsentState>(
    () => ({ choice, panelOpen, decide: decideStatus, openPanel: () => setPanelOpen(true), closePanel: () => setPanelOpen(false), analytics }),
    [choice, panelOpen, decideStatus, analytics],
  );
  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentState {
  const value = useContext(ConsentContext);
  if (!value) throw new Error('ConsentProvider missing');
  return value;
}

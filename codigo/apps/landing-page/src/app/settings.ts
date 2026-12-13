// Landing settings that come from the environment config (`config.json` flags), with the launch defaults:
// waitlist mode (the landing ships before the apps, RN-LND-ESPERA-001/-002) and no store listing (PQ-178).

import type { RuntimeConfig } from '@mfp/web-config';
import { createContext, useContext } from 'react';
import type { LandingMode, StoreListings } from '../modules/marketing/index.ts';

export interface LandingSettings {
  readonly mode: LandingMode;
  readonly storeListings: StoreListings;
  /** GA4 measurement id; analytics stays off without it, even after consent. */
  readonly measurementId: string | null;
  /** Every gateway fake (local only). */
  readonly fakeAdapters: boolean;
  /** Only the waitlist fake (dev: the waitlist service does not exist yet, the invite preview is real). */
  readonly fakeWaitlist: boolean;
  readonly consoleTelemetry: boolean;
}

export const DEFAULT_SETTINGS: LandingSettings = { mode: 'waitlist', storeListings: {}, measurementId: null, fakeAdapters: false, fakeWaitlist: false, consoleTelemetry: false };

const httpsUrl = (value: unknown): string | undefined => (typeof value === 'string' && /^https:\/\//.test(value) ? value : undefined);

/** Flags: `landing.mode` (`waitlist` | `launch`), `landing.store.googlePlay`, `landing.store.appStore`, `ga4.measurementId`,
 * `dev.fakeAdapters` (every gateway fake, local) and `dev.fakeWaitlist` (only the waitlist fake, dev). */
export function settingsFromConfig(config: RuntimeConfig | null): LandingSettings {
  if (!config) return DEFAULT_SETTINGS;
  const flags = config.flags;
  const googlePlay = httpsUrl(flags['landing.store.googlePlay']);
  const appStore = httpsUrl(flags['landing.store.appStore']);
  const measurementId = flags['ga4.measurementId'];
  return {
    mode: flags['landing.mode'] === 'launch' ? 'launch' : 'waitlist',
    storeListings: { ...(googlePlay ? { 'google-play': googlePlay } : {}), ...(appStore ? { 'app-store': appStore } : {}) },
    measurementId: typeof measurementId === 'string' && measurementId !== '' ? measurementId : null,
    fakeAdapters: flags['dev.fakeAdapters'] === true,
    fakeWaitlist: flags['dev.fakeAdapters'] === true || flags['dev.fakeWaitlist'] === true,
    consoleTelemetry: config.telemetry.sink === 'console',
  };
}

export const SettingsContext = createContext<LandingSettings>(DEFAULT_SETTINGS);
export const useSettings = () => useContext(SettingsContext);

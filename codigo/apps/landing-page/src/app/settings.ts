// Landing settings that come from the environment config (`config.json` flags), with the launch defaults:
// the build's mode (`build-info.ts`, waitlist unless the build says otherwise: the landing ships before the apps,
// RN-LND-ESPERA-001/-002) and no store listing (PQ-178).

import type { RuntimeConfig } from '@mfp/web-config';
import { createContext, useContext } from 'react';
import { BUILD_MODE } from './build-info.ts';
import { localAdapters } from './local-adapters.local.ts';
import type { LandingMode, StoreListings } from '../modules/marketing/index.ts';

export interface LandingSettings {
  readonly mode: LandingMode;
  readonly storeListings: StoreListings;
  /** GA4 measurement id; analytics stays off without it, even after consent. */
  readonly measurementId: string | null;
  /** Every gateway fake (local build only, ADR-0067). */
  readonly fakeAdapters: boolean;
  /** Only the waitlist fake (local build only). */
  readonly fakeWaitlist: boolean;
  readonly consoleTelemetry: boolean;
}

export const DEFAULT_SETTINGS: LandingSettings = { mode: BUILD_MODE, storeListings: {}, measurementId: null, fakeAdapters: false, fakeWaitlist: false, consoleTelemetry: false };

const httpsUrl = (value: unknown): string | undefined => (typeof value === 'string' && /^https:\/\//.test(value) ? value : undefined);

/** Flags: `landing.mode` (`waitlist` | `launch`), `landing.store.googlePlay`, `landing.store.appStore`, `ga4.measurementId`;
 * the local build also reads its dev.* switches (`local-adapters.local.ts`, ADR-0067). */
export function settingsFromConfig(config: RuntimeConfig | null): LandingSettings {
  if (!config) return DEFAULT_SETTINGS;
  const flags = config.flags;
  const googlePlay = httpsUrl(flags['landing.store.googlePlay']);
  const appStore = httpsUrl(flags['landing.store.appStore']);
  const measurementId = flags['ga4.measurementId'];
  return {
    mode: flags['landing.mode'] === 'launch' ? 'launch' : flags['landing.mode'] === 'waitlist' ? 'waitlist' : BUILD_MODE,
    storeListings: { ...(googlePlay ? { 'google-play': googlePlay } : {}), ...(appStore ? { 'app-store': appStore } : {}) },
    measurementId: typeof measurementId === 'string' && measurementId !== '' ? measurementId : null,
    ...(localAdapters?.flags(flags) ?? { fakeAdapters: false, fakeWaitlist: false }),
    consoleTelemetry: config.telemetry.sink === 'console',
  };
}

export const SettingsContext = createContext<LandingSettings>(DEFAULT_SETTINGS);
export const useSettings = () => useContext(SettingsContext);

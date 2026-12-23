// Local-only adapters of the home module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { updateMemberPreferences } from '@mfp/web-navigation';
import { createFakeHomeGateway, PROTOTYPE_BEST_STREAK, PROTOTYPE_INSTANT, PROTOTYPE_SHORTCUTS, PROTOTYPE_TIME } from '../adapters/outbound/fake-home-gateway.ts';
import type { HomeGateway } from '../domain/home-gateway.ts';

export interface LocalAdapters {
  readonly gateway: () => HomeGateway;
  /** Device clock of the prototype state: 8 December 2026 at the state's time, running from page load. */
  readonly clock: () => Date;
}

const askedState = (): string | null => {
  try {
    return new URLSearchParams(globalThis.location?.search ?? '').get('state');
  } catch {
    return null;
  }
};

const loadedAt = Date.now();
let fake: HomeGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => {
    if (fake) return fake;
    const state = askedState();
    const shortcuts = state ? PROTOTYPE_SHORTCUTS[state] : undefined;
    if (shortcuts) updateMemberPreferences({ homeShortcuts: [...shortcuts] });
    const best = state ? PROTOTYPE_BEST_STREAK[state] : undefined;
    if (best) updateMemberPreferences({ homeBestStreak: best });
    return (fake = createFakeHomeGateway(120, state));
  },
  clock: () => {
    const state = askedState() ?? '';
    const [h, m, sec = 0] = PROTOTYPE_TIME[state] ?? [19, 30];
    const start = PROTOTYPE_INSTANT[state] ? new Date(PROTOTYPE_INSTANT[state]) : new Date(2026, 11, 8, h, m, sec);
    return new Date(start.getTime() + (Date.now() - loadedAt));
  },
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

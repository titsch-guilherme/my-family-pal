// Local-only adapters of the workouts module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load
// this file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fakes and
// their fictitious household never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of
// config.json still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeHouseholdGateway, createFakeHouseholdState, type FakeHouseholdState } from '../adapters/outbound/fake-household.ts';
import { PROTO_TYPED, createFakeLibraryGateway, createFakeLibraryState, type FakeLibraryState } from '../adapters/outbound/fake-library-gateway.ts';
import { SESSION_BAR_STATES, createFakeSessionGateway, createFakeSessionState, type FakeSessionState } from '../adapters/outbound/fake-session-gateway.ts';
import { createFakeSessionDevice, type FakeSessionDevice } from '../adapters/outbound/fake-session-device.ts';
import type { WorkoutsGateways } from './workouts-dependencies.tsx';

export interface FakeWorkouts extends WorkoutsGateways {
  readonly device: FakeSessionDevice;
  readonly state: { readonly household: FakeHouseholdState; readonly library: FakeLibraryState; readonly session: FakeSessionState };
}

/** The fake of the whole module, seeded for a prototype state (`?state=`; null = the default data). */
export function createFakeWorkouts(variant: string | null = null, latencyMs = 0): FakeWorkouts {
  const state = { household: createFakeHouseholdState(), library: createFakeLibraryState(variant), session: createFakeSessionState(variant) };
  const answering = createFakeHouseholdGateway(state.household);
  // `semConexao` of TreinosPlano: nothing of the family is stored, so its read never arrives.
  const household = variant === 'semConexao' ? { ...answering, getHousehold: () => new Promise<never>(() => undefined) } : answering;
  const library = createFakeLibraryGateway(state.library, latencyMs);
  const session = createFakeSessionGateway(state.session, library, latencyMs);
  return { state, household, library, session, device: createFakeSessionDevice() };
}

export interface LocalAdapters {
  /** The fake of the page load (seeded for `?state=`), shared by the library, the plan and the session. */
  readonly gateways: () => WorkoutsGateways;
}

const askedState = (): string | null => {
  try {
    const { pathname, search } = globalThis.location;
    const state = new URLSearchParams(search).get('state');
    // On the other modules' screens `?state=` is theirs: only the states of the workout in progress count here.
    return pathname.includes('/workouts') || SESSION_BAR_STATES.includes(state ?? '') ? state : null;
  } catch {
    return null;
  }
};

let fake: FakeWorkouts | undefined;

const adapters: LocalAdapters = {
  gateways: () => (fake ??= createFakeWorkouts(askedState(), 120)),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

/** What each prototype state shows typed by the person (local build only). */
export const localProtoTyped: Readonly<Record<string, string>> | undefined = PROTO_TYPED;

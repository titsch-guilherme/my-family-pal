// Composition of the workouts module: picks the gateways (HTTP or fake, by the `dev.fakeAdapters` flag) and creates the
// use cases of the library/plan and of the guided session. Only this layer knows adapters and application together.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { createFakeHouseholdGateway, createFakeHouseholdState, type FakeHouseholdState } from '../adapters/outbound/fake-household.ts';
import { PROTO_TYPED, createFakeLibraryGateway, createFakeLibraryState, type FakeLibraryState } from '../adapters/outbound/fake-library-gateway.ts';
import { createFakeSessionGateway, createFakeSessionState, type FakeSessionState } from '../adapters/outbound/fake-session-gateway.ts';
import { createBrowserSessionDevice } from '../adapters/outbound/browser-session-device.ts';
import { createFakeSessionDevice, type FakeSessionDevice } from '../adapters/outbound/fake-session-device.ts';
import { createHttpHousehold } from '../adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../adapters/outbound/http-library-gateway.ts';
import { createHttpSessionGateway } from '../adapters/outbound/http-session-gateway.ts';
import { createLibraryUseCases, type LibraryUseCases } from '../application/library-use-cases.ts';
import { createSessionUseCases, type SessionUseCases } from '../application/session-use-cases.ts';
import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';
import type { SessionDevice } from '../domain/session-device.ts';
import type { SessionGateway } from '../domain/session-gateway.ts';

export interface WorkoutsGateways {
  readonly household: HouseholdGateway;
  readonly library: LibraryGateway;
  readonly session: SessionGateway;
  /** Notice, sound and motion preference of the device (browser when absent). */
  readonly device?: SessionDevice;
}

export interface FakeWorkouts extends WorkoutsGateways {
  readonly device: FakeSessionDevice;
  readonly state: { readonly household: FakeHouseholdState; readonly library: FakeLibraryState; readonly session: FakeSessionState };
}

/** The fake of the whole module, seeded for a prototype state (`?state=`; null = the default data). */
export function createFakeWorkouts(variant: string | null = null, latencyMs = 0): FakeWorkouts {
  const state = { household: createFakeHouseholdState(), library: createFakeLibraryState(variant), session: createFakeSessionState(variant) };
  const household = createFakeHouseholdGateway(state.household);
  const library = createFakeLibraryGateway(state.library, latencyMs);
  const session = createFakeSessionGateway(state.session, library, latencyMs);
  return { state, household, library, session, device: createFakeSessionDevice() };
}

interface WorkoutsContextValue {
  readonly library: LibraryUseCases;
  readonly session: SessionUseCases;
  /** `?state=<prototype state>` is honored (fake adapters only), so every approved state opens by URL. */
  readonly protoStates: boolean;
}

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

const askedState = (): string | null => {
  try {
    return new URLSearchParams(globalThis.location?.search ?? '').get('state');
  } catch {
    return null;
  }
};

// One fake per page load, so the library, the plan and the session share the data with `dev.fakeAdapters`.
let fake: FakeWorkouts | undefined;
const sharedFake = () => (fake ??= createFakeWorkouts(askedState(), 120));

/**
 * Provider of the module. `gateways` lets tests inject a fake (`protoStates` honors `?state=`); without it, a provider
 * nested in another one reuses the outer value.
 */
export function WorkoutsDependenciesProvider(props: { readonly gateways?: WorkoutsGateways; readonly protoStates?: boolean; readonly children?: ReactNode }) {
  const outer = useContext(WorkoutsContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateways, protoStates } = props;
  const value = useMemo<WorkoutsContextValue>(() => {
    if (!gateways && outer) return outer;
    let chosen: WorkoutsGateways;
    if (gateways) chosen = gateways;
    else if (useFake) chosen = sharedFake();
    else {
      const household = createHttpHousehold(http);
      chosen = { household, library: createHttpLibraryGateway(http, household), session: createHttpSessionGateway(http, household), device: createBrowserSessionDevice() };
    }
    return {
      library: createLibraryUseCases(chosen.library, chosen.household),
      session: createSessionUseCases(chosen.session, chosen.library, chosen.household, chosen.device ?? createBrowserSessionDevice()),
      protoStates: gateways ? (protoStates ?? false) : useFake,
    };
  }, [gateways, protoStates, outer, useFake, http]);
  return <WorkoutsContext.Provider value={value}>{props.children}</WorkoutsContext.Provider>;
}

function useWorkoutsContext(): WorkoutsContextValue {
  const value = useContext(WorkoutsContext);
  if (!value) throw new Error('WorkoutsDependenciesProvider ausente');
  return value;
}

export const useLibraryUseCases = (): LibraryUseCases => useWorkoutsContext().library;
export const useSessionUseCases = (): SessionUseCases => useWorkoutsContext().session;

/** The prototype state asked in the URL (`?state=`), honored only with fake adapters. */
export function useProtoState(): string | null {
  const [params] = useSearchParams();
  return useContext(WorkoutsContext)?.protoStates ? params.get('state') : null;
}

/** What the prototype state shows typed by the person (a name, a search), or '' (fake adapters only). */
export function useProtoTyped(): string {
  const state = useProtoState();
  return state ? (PROTO_TYPED[state] ?? '') : '';
}

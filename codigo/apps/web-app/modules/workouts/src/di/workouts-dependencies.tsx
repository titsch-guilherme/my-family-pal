// Composition of the workouts module: picks the gateways (HTTP, or the fakes of the local build with the
// `dev.fakeAdapters` flag, ADR-0067) and creates the
// use cases of the library/plan and of the guided session. Only this layer knows adapters and application together.

import { useHttpClient } from '@mfp/web-networking/react';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { warnBeforeLeavingWithChangesOnTheirWay } from '../adapters/inbound/leave-warning.ts';
import { createBrowserSessionDevice } from '../adapters/outbound/browser-session-device.ts';
import { createQueryKeptMuscles } from '../adapters/outbound/query-kept-muscles.ts';
import { createHttpHousehold } from '../adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../adapters/outbound/http-library-gateway.ts';
import { createHttpSessionGateway } from '../adapters/outbound/http-session-gateway.ts';
import { createLibraryUseCases, type LibraryUseCases } from '../application/library-use-cases.ts';
import { createSessionUseCases, forgetFamilySessions, type SessionUseCases } from '../application/session-use-cases.ts';
import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';
import type { SessionDevice } from '../domain/session-device.ts';
import type { SessionGateway } from '../domain/session-gateway.ts';
import { localProtoTyped, useLocalAdapters } from './local-adapters.local.ts';

export interface WorkoutsGateways {
  readonly household: HouseholdGateway;
  readonly library: LibraryGateway;
  readonly session: SessionGateway;
  /** Notice, sound and motion preference of the device (browser when absent). */
  readonly device?: SessionDevice;
}

interface WorkoutsContextValue {
  readonly library: LibraryUseCases;
  readonly session: SessionUseCases;
  /** `?state=<prototype state>` is honored (fake adapters only), so every approved state opens by URL. */
  readonly protoStates: boolean;
}

onFamilyForgotten(forgetFamilySessions);

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

/**
 * Provider of the module. `gateways` lets tests inject a fake (`protoStates` honors `?state=`); without it, a provider
 * nested in another one reuses the outer value.
 */
export function WorkoutsDependenciesProvider(props: { readonly gateways?: WorkoutsGateways; readonly protoStates?: boolean; readonly children?: ReactNode }) {
  // Once per page, and it stays after this provider goes away: the queue of the session does (DEC-644).
  warnBeforeLeavingWithChangesOnTheirWay();
  const outer = useContext(WorkoutsContext);
  const http = useHttpClient('api');
  const cache = useQueryClient();
  const fakes = useLocalAdapters();
  const { gateways, protoStates } = props;
  const value = useMemo<WorkoutsContextValue>(() => {
    if (!gateways && outer) return outer;
    let chosen: WorkoutsGateways;
    if (gateways) chosen = gateways;
    else if (fakes) chosen = fakes.gateways();
    else {
      const household = createHttpHousehold(http);
      const library = createHttpLibraryGateway(http, household);
      chosen = { household, library, session: createHttpSessionGateway(http, household, library), device: createBrowserSessionDevice() };
    }
    return {
      library: createLibraryUseCases(chosen.library, chosen.household, createQueryKeptMuscles(cache)),
      session: createSessionUseCases(chosen.session, chosen.library, chosen.household, chosen.device ?? createBrowserSessionDevice()),
      protoStates: gateways ? (protoStates ?? false) : fakes !== undefined,
    };
  }, [gateways, protoStates, outer, fakes, http, cache]);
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
  return state ? (localProtoTyped?.[state] ?? '') : '';
}

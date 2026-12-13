// Composition of the goals module: picks the gateway (HTTP, or the fake of the local build with the `dev.fakeAdapters`
// flag, ADR-0067) and creates
// the use cases. Only this layer knows adapters and application at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { createHttpHealthGateway } from '../adapters/outbound/http-health-gateway.ts';
import { createGoalsUseCases, type GoalsUseCases } from '../application/goals-use-cases.ts';
import type { HealthGateway } from '../domain/health-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

interface GoalsContextValue {
  readonly useCases: GoalsUseCases;
  /** `?state=<prototype state>` is honored (fake adapters only), so every approved state opens by URL. */
  readonly protoStates: boolean;
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

/**
 * Provider of the module. `gateway` lets tests inject a fake (`protoStates` honors `?state=`); without it, a
 * provider nested in another one reuses the outer value.
 */
export function GoalsDependenciesProvider(props: { readonly gateway?: HealthGateway; readonly protoStates?: boolean; readonly children?: ReactNode }) {
  const outer = useContext(GoalsContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway, protoStates } = props;
  const value = useMemo<GoalsContextValue>(() => {
    if (!gateway && outer) return outer;
    const chosen = gateway ?? (fakes ? fakes.gateway() : createHttpHealthGateway(http));
    return { useCases: createGoalsUseCases(chosen), protoStates: gateway ? (protoStates ?? false) : fakes !== undefined };
  }, [gateway, protoStates, outer, fakes, http]);
  return <GoalsContext.Provider value={value}>{props.children}</GoalsContext.Provider>;
}

export function useGoalsUseCases(): GoalsUseCases {
  const value = useContext(GoalsContext);
  if (!value) throw new Error('GoalsDependenciesProvider ausente');
  return value.useCases;
}

/** The prototype state asked in the URL (`?state=`), honored only with fake adapters. */
export function useProtoState(): string | null {
  const [params] = useSearchParams();
  return useContext(GoalsContext)?.protoStates ? params.get('state') : null;
}

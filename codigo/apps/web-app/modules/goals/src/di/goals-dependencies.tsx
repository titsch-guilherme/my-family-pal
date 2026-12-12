// Composition of the goals module: picks the gateway (HTTP or fake, by the `dev.fakeAdapters` flag) and creates
// the use cases. Only this layer knows adapters and application at the same time.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { createFakeHealthGateway, createFakeState, type FakeVariant } from '../adapters/outbound/fake-health-gateway.ts';
import { createHttpHealthGateway } from '../adapters/outbound/http-health-gateway.ts';
import { createGoalsUseCases, type GoalsUseCases } from '../application/goals-use-cases.ts';
import type { HealthGateway } from '../domain/health-gateway.ts';

interface GoalsContextValue {
  readonly useCases: GoalsUseCases;
  /** `?state=<prototype state>` is honored (fake adapters only), so every approved state opens by URL. */
  readonly protoStates: boolean;
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

/** Prototype states that need other fake data (05-design/telas/3-aprovado/saude-e-exercicios). */
export function variantOf(state: string | null): FakeVariant {
  switch (state) {
    case 'criarMedida':
    case 'criarValores':
    case 'semObjetivo':
      return 'noWaistGoal';
    case 'excluirSimples':
      return 'waistStartOnly';
    case 'umRegistro':
      return 'singleWeight';
    case 'dependenteConta':
      return 'theoViewer';
    default:
      return 'default';
  }
}

const askedState = (): string | null => {
  try {
    return new URLSearchParams(globalThis.location?.search ?? '').get('state');
  } catch {
    return null;
  }
};

// One fake per page load, so /goals and /measurements share the data with `dev.fakeAdapters`.
let fake: HealthGateway | undefined;
const sharedFake = () => (fake ??= createFakeHealthGateway(createFakeState(variantOf(askedState())), 120));

/**
 * Provider of the module. `gateway` lets tests inject a fake (`protoStates` honors `?state=`); without it, a
 * provider nested in another one reuses the outer value.
 */
export function GoalsDependenciesProvider(props: { readonly gateway?: HealthGateway; readonly protoStates?: boolean; readonly children?: ReactNode }) {
  const outer = useContext(GoalsContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateway, protoStates } = props;
  const value = useMemo<GoalsContextValue>(() => {
    if (!gateway && outer) return outer;
    const chosen = gateway ?? (useFake ? sharedFake() : createHttpHealthGateway(http));
    return { useCases: createGoalsUseCases(chosen), protoStates: gateway ? (protoStates ?? false) : useFake };
  }, [gateway, protoStates, outer, useFake, http]);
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

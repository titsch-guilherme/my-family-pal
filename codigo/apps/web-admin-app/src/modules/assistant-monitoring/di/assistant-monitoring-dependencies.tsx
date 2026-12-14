import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createGetAssistantActivity, type GetAssistantActivity } from '../application/get-assistant-activity.ts';
import type { AssistantAuditGateway } from '../domain/assistant-activity.ts';
import { localGateway } from './local-adapters.local.ts';

/** No HTTP adapter yet: outside the local build the page shows its error state, never fictitious numbers (ADR-0067). */
const UNAVAILABLE: AssistantAuditGateway = { getActivitySummary: () => Promise.reject(new Error('not available yet')) };

export interface AssistantMonitoringUseCases {
  readonly getAssistantActivity: GetAssistantActivity;
}

const Context = createContext<AssistantMonitoringUseCases | null>(null);

/** No HTTP adapter yet: the fake in the local build, unavailable in dev and prod. `gateway` allows injecting another one in tests. */
export function AssistantMonitoringDependenciesProvider(props: { readonly gateway?: AssistantAuditGateway; readonly children?: ReactNode }) {
  const { gateway } = props;
  const useCases = useMemo<AssistantMonitoringUseCases>(
    () => ({ getAssistantActivity: createGetAssistantActivity({ gateway: gateway ?? localGateway?.() ?? UNAVAILABLE }) }),
    [gateway],
  );
  return <Context.Provider value={useCases}>{props.children}</Context.Provider>;
}

export function useAssistantMonitoringUseCases(): AssistantMonitoringUseCases {
  const value = useContext(Context);
  if (!value) throw new Error('AssistantMonitoringDependenciesProvider ausente');
  return value;
}

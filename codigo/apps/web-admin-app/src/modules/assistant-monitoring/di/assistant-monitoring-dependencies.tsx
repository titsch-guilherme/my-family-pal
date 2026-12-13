import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeAssistantAuditGateway } from '../adapters/outbound/fake-assistant-audit-gateway.ts';
import { createGetAssistantActivity, type GetAssistantActivity } from '../application/get-assistant-activity.ts';
import type { AssistantAuditGateway } from '../domain/assistant-activity.ts';

export interface AssistantMonitoringUseCases {
  readonly getAssistantActivity: GetAssistantActivity;
}

const Context = createContext<AssistantMonitoringUseCases | null>(null);

/** Placeholder: no HTTP adapter yet, uses the fake. `gateway` allows injecting another one in tests. */
export function AssistantMonitoringDependenciesProvider(props: { readonly gateway?: AssistantAuditGateway; readonly children?: ReactNode }) {
  const { gateway } = props;
  const useCases = useMemo<AssistantMonitoringUseCases>(
    () => ({ getAssistantActivity: createGetAssistantActivity({ gateway: gateway ?? createFakeAssistantAuditGateway() }) }),
    [gateway],
  );
  return <Context.Provider value={useCases}>{props.children}</Context.Provider>;
}

export function useAssistantMonitoringUseCases(): AssistantMonitoringUseCases {
  const value = useContext(Context);
  if (!value) throw new Error('AssistantMonitoringDependenciesProvider ausente');
  return value;
}

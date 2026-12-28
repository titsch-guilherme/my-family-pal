// Module composition: the management API of the assistant (or the local fakes with `dev.fakeAdapters`).
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpAssistantSettings } from '../adapters/outbound/http-assistant-settings.ts';
import { createHttpFamilyAssistant } from '../adapters/outbound/http-family-assistant.ts';
import { createHttpMcpAccess } from '../adapters/outbound/http-mcp-access.ts';
import { createHttpTeamControls } from '../adapters/outbound/http-team-controls.ts';
import { createHttpUsageReport } from '../adapters/outbound/http-usage-report.ts';
import { createTabPendingActionStore } from '../adapters/outbound/tab-pending-action-store.ts';
import { createTabPendingChangeStore } from '../adapters/outbound/tab-pending-change-store.ts';
import { createChangeSettings, type ChangeSettings } from '../application/change-settings.ts';
import { createConfirmAction, type ConfirmAction } from '../application/confirm-action.ts';
import type { TeamControls } from '../domain/controls.ts';
import type { FamilyAction, FamilyAssistant } from '../domain/family-assistant.ts';
import type { McpAccess, McpAccessAction } from '../domain/mcp-access.ts';
import type { AssistantSettings } from '../domain/settings.ts';
import type { UsageReport } from '../domain/usage.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface AssistantMonitoringDependencies {
  readonly usage: UsageReport;
  readonly settings: AssistantSettings;
  readonly controls: TeamControls;
  readonly changeSettings: ChangeSettings;
  readonly family: FamilyAssistant;
  readonly confirmFamilyAction: ConfirmAction<FamilyAction>;
  readonly mcpAccess: McpAccess;
  readonly confirmMcpAccess: ConfirmAction<McpAccessAction>;
  /** Suporte and Leitura only consult (RF-BKO-USOIA-001 C02); the API refuses their changes anyway. */
  readonly canChange: boolean;
}

const Context = createContext<AssistantMonitoringDependencies | null>(null);

export function AssistantMonitoringDependenciesProvider(props: { readonly canChange: boolean; readonly children?: ReactNode }) {
  const { canChange, children } = props;
  const http = useHttpClient('api');
  const local = useLocalAdapters();
  const adapters = useMemo(() => {
    const settings = local ? local.settings() : createHttpAssistantSettings(http);
    const family = local ? local.family() : createHttpFamilyAssistant(http);
    const mcpAccess = local ? local.mcpAccess() : createHttpMcpAccess(http);
    const now = () => Date.now();
    return {
      usage: local ? local.usage() : createHttpUsageReport(http),
      settings,
      controls: local ? local.controls() : createHttpTeamControls(http),
      changeSettings: createChangeSettings({ settings, pending: createTabPendingChangeStore(), now }),
      family,
      confirmFamilyAction: createConfirmAction<FamilyAction>({ actions: family, pending: createTabPendingActionStore('family-assistant'), now }),
      mcpAccess,
      confirmMcpAccess: createConfirmAction<McpAccessAction>({ actions: mcpAccess, pending: createTabPendingActionStore('mcp-access'), now }),
    };
  }, [local, http]);
  const value = useMemo(() => ({ ...adapters, canChange }), [adapters, canChange]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAssistantMonitoring(): AssistantMonitoringDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('AssistantMonitoringDependenciesProvider missing');
  return value;
}

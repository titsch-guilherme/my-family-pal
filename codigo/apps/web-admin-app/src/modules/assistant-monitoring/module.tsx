import type { FeatureModule } from '@mfp/web-navigation/react';
import { useOutletContext } from 'react-router';
import { AlertDetail } from './adapters/inbound/ui/AlertDetail.tsx';
import { AssistantUsagePage } from './adapters/inbound/ui/AssistantUsagePage.tsx';
import { FamilyAssistantCard } from './adapters/inbound/ui/FamilyAssistantCard.tsx';
import { ExceptionsTab } from './adapters/inbound/ui/ExceptionsTab.tsx';
import { LimitsTab } from './adapters/inbound/ui/LimitsTab.tsx';
import { McpAccessCard } from './adapters/inbound/ui/McpAccessCard.tsx';
import { McpAccessTab } from './adapters/inbound/ui/McpAccessTab.tsx';
import { McpMemberHistory } from './adapters/inbound/ui/McpMemberHistory.tsx';
import { MonthTab } from './adapters/inbound/ui/MonthTab.tsx';
import { PausesTab } from './adapters/inbound/ui/PausesTab.tsx';
import { AssistantMonitoringDependenciesProvider } from './di/assistant-monitoring-dependencies.tsx';
import type { OpenFamily } from './domain/family-assistant.ts';
import type { OpenUser } from './domain/mcp-access.ts';

export const ASSISTANT_MONITORING_ID = 'assistant-monitoring';
export const ASSISTANT_MONITORING_MOUNT = 'assistant-monitoring';

/** The app gives its routes the signed-in operator. */
interface SignedIn {
  readonly roles: readonly string[];
}

function Layout() {
  const operator = useOutletContext<SignedIn | undefined>();
  return (
    <AssistantMonitoringDependenciesProvider canChange={operator?.roles.includes('platform-admin') ?? false}>
      <AssistantUsagePage />
    </AssistantMonitoringDependenciesProvider>
  );
}

/**
 * `onLeaving`, in both cards: the page is about to leave for the sign-in an action needs.
 * The card of the assistant for the record of a family, which belongs to another module: the app puts it there.
 */
export const AssistantFamilyCard = (props: { readonly family: OpenFamily; readonly canChange: boolean; readonly onLeaving: () => void }) => (
  <AssistantMonitoringDependenciesProvider canChange={props.canChange}>
    <FamilyAssistantCard family={props.family} onLeaving={props.onLeaving} />
  </AssistantMonitoringDependenciesProvider>
);

/** The card of the access to the MCP for the record of a person; `by` is the operator who is signed in. */
export const MemberMcpAccessCard = (props: { readonly user: OpenUser; readonly by: string; readonly canChange: boolean; readonly onLeaving: () => void }) => (
  <AssistantMonitoringDependenciesProvider canChange={props.canChange}>
    <McpAccessCard user={props.user} by={props.by} onLeaving={props.onLeaving} />
  </AssistantMonitoringDependenciesProvider>
);

/** The tab of the confirmations comes with its own requirement. */
export const assistantMonitoringModule: FeatureModule<typeof ASSISTANT_MONITORING_ID> = {
  id: ASSISTANT_MONITORING_ID,
  title: 'Uso do assistente',
  routes: [
    {
      path: ASSISTANT_MONITORING_MOUNT,
      element: <Layout />,
      children: [
        { index: true, element: <MonthTab /> },
        { path: 'limits', element: <LimitsTab /> },
        { path: 'exceptions', element: <ExceptionsTab /> },
        { path: 'mcp', element: <McpAccessTab /> },
        { path: 'mcp/:memberId', element: <McpMemberHistory /> },
        { path: 'pauses', element: <PausesTab /> },
        { path: 'pauses/alerts/:alertId', element: <AlertDetail /> },
      ],
    },
  ],
  navItems: [],
};

export const assistantMonitoringNavEntry = {
  id: ASSISTANT_MONITORING_ID,
  to: `/${ASSISTANT_MONITORING_MOUNT}`,
  order: 30,
} as const;

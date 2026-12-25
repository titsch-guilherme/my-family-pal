import type { FeatureModule } from '@mfp/web-navigation/react';
import { useOutletContext } from 'react-router';
import { AlertDetail } from './adapters/inbound/ui/AlertDetail.tsx';
import { AssistantUsagePage } from './adapters/inbound/ui/AssistantUsagePage.tsx';
import { FamilyAssistantCard } from './adapters/inbound/ui/FamilyAssistantCard.tsx';
import { ExceptionsTab } from './adapters/inbound/ui/ExceptionsTab.tsx';
import { LimitsTab } from './adapters/inbound/ui/LimitsTab.tsx';
import { MonthTab } from './adapters/inbound/ui/MonthTab.tsx';
import { PausesTab } from './adapters/inbound/ui/PausesTab.tsx';
import { AssistantMonitoringDependenciesProvider } from './di/assistant-monitoring-dependencies.tsx';
import type { OpenFamily } from './domain/family-assistant.ts';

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

/** The card of the assistant for the record of a family, which belongs to another module: the app puts it there. */
export const AssistantFamilyCard = (props: { readonly family: OpenFamily; readonly canChange: boolean }) => (
  <AssistantMonitoringDependenciesProvider canChange={props.canChange}>
    <FamilyAssistantCard family={props.family} />
  </AssistantMonitoringDependenciesProvider>
);

/** The tabs of the MCP and of the confirmations come with their own requirements. */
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

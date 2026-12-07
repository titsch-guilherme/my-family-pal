import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AssistantMonitoringPage } from './adapters/inbound/ui/AssistantMonitoringPage.tsx';
import { AssistantMonitoringDependenciesProvider } from './di/assistant-monitoring-dependencies.tsx';

export const ASSISTANT_MONITORING_ID = 'assistant-monitoring';
export const ASSISTANT_MONITORING_MOUNT = 'assistant-monitoring';

const layout = (
  <AssistantMonitoringDependenciesProvider>
    <Outlet />
  </AssistantMonitoringDependenciesProvider>
);

export const assistantMonitoringModule: FeatureModule<typeof ASSISTANT_MONITORING_ID> = {
  id: ASSISTANT_MONITORING_ID,
  title: 'Monitoramento do assistente',
  routes: [{ path: ASSISTANT_MONITORING_MOUNT, element: layout, children: [{ index: true, element: <AssistantMonitoringPage /> }] }],
  navItems: [],
};

export const assistantMonitoringNavEntry = {
  id: ASSISTANT_MONITORING_ID,
  label: 'Assistente',
  to: `/${ASSISTANT_MONITORING_MOUNT}`,
  order: 30,
} as const;

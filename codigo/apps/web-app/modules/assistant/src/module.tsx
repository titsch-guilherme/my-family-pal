// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { ActionsPage } from './adapters/inbound/ui/ActionsPage.tsx';
import { AssistantPage } from './adapters/inbound/ui/AssistantPage.tsx';
import { ConversationsPage } from './adapters/inbound/ui/ConversationsPage.tsx';
import { McpPage } from './adapters/inbound/ui/McpPage.tsx';
import { AssistantDependenciesProvider } from './di/assistant-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const assistantModule: FeatureModule<'assistant'> = {
  id: 'assistant',
  get title() {
    return t.nav.assistant;
  },
  routes: [
    {
      path: 'assistant',
      element: (
        <AssistantDependenciesProvider>
          <Outlet />
        </AssistantDependenciesProvider>
      ),
      children: [
        { index: true, element: <AssistantPage /> },
        { path: 'conversations', element: <ConversationsPage /> },
        { path: 'actions', element: <ActionsPage /> },
        { path: 'mcp', element: <McpPage /> },
      ],
    },
  ],
  navItems: [{ id: 'assistant', moduleId: 'assistant', get label() { return t.nav.assistant; }, to: routes.assistant.root(), icon: 'assistant', order: 40, placement: 'primary', accent: 'assistente' }],
};

export default assistantModule;

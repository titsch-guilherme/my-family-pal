// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AssistantPage } from './adapters/inbound/ui/AssistantPage.tsx';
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
      children: [{ index: true, element: <AssistantPage /> }],
    },
  ],
  navItems: [{ id: 'assistant', moduleId: 'assistant', get label() { return t.nav.assistant; }, to: routes.assistant.root(), icon: 'assistant', order: 40, placement: 'primary', accent: 'assistente' }],
};

export default assistantModule;

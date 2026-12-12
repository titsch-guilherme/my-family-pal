// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { HomePage } from './adapters/inbound/ui/HomePage.tsx';
import { HomeDependenciesProvider } from './di/home-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const homeModule: FeatureModule<'home'> = {
  id: 'home',
  get title() {
    return t.nav.home;
  },
  routes: [
    {
      path: 'home',
      element: (
        <HomeDependenciesProvider>
          <Outlet />
        </HomeDependenciesProvider>
      ),
      children: [{ index: true, element: <HomePage /> }],
    },
  ],
  navItems: [{ id: 'home', moduleId: 'home', get label() { return t.nav.home; }, to: routes.home.root(), icon: 'home', order: 10, placement: 'primary' }],
};

export default homeModule;

// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes, tr } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { HomePage } from './adapters/inbound/ui/HomePage.tsx';
import { HomeDependenciesProvider } from './di/home-dependencies.tsx';

const homeModule: FeatureModule<'home'> = {
  id: 'home',
  get title() {
    return tr('Início', 'Home');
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
  navItems: [{ id: 'home', moduleId: 'home', get label() { return tr('Início', 'Home'); }, to: routes.home.root(), icon: 'home', order: 10, placement: 'primary' }],
};

export default homeModule;

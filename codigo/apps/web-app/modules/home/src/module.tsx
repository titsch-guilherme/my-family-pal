// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.

import { SnackbarProvider } from '@mfp/ui';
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
          <SnackbarProvider>
            <Outlet />
          </SnackbarProvider>
        </HomeDependenciesProvider>
      ),
      children: [{ index: true, element: <HomePage /> }],
    },
  ],
  navItems: [{ id: 'home', moduleId: 'home', get label() { return t.nav.home; }, to: routes.home.root(), icon: 'home', order: 10, placement: 'primary' }],
};

export default homeModule;

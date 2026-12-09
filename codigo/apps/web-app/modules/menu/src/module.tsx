// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { MenuPage } from './adapters/inbound/ui/MenuPage.tsx';
import { MenuDependenciesProvider } from './di/menu-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const menuModule: FeatureModule<'menu'> = {
  id: 'menu',
  get title() {
    return t.nav.menu;
  },
  routes: [
    {
      path: 'menu',
      element: (
        <MenuDependenciesProvider>
          <Outlet />
        </MenuDependenciesProvider>
      ),
      children: [{ index: true, element: <MenuPage /> }],
    },
  ],
  navItems: [{ id: 'menu', moduleId: 'menu', get label() { return t.nav.menu; }, to: routes.menu.root(), icon: 'menu', order: 20, placement: 'primary', accent: 'alimentacao' }],
};

export default menuModule;

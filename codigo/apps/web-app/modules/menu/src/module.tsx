// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { MenuPage } from './adapters/inbound/ui/MenuPage.tsx';
import { MenuDependenciesProvider } from './di/menu-dependencies.tsx';

const menuModule: FeatureModule<'menu'> = {
  id: 'menu',
  title: 'Cardápio',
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
  navItems: [{ id: 'menu', moduleId: 'menu', label: 'Cardápio', to: routes.menu.root(), icon: 'menu', order: 20, placement: 'primary', accent: 'alimentacao' }],
};

export default menuModule;

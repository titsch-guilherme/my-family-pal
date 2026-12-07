// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AccountPage } from './adapters/inbound/ui/AccountPage.tsx';
import { AccountDependenciesProvider } from './di/account-dependencies.tsx';

const accountModule: FeatureModule<'account'> = {
  id: 'account',
  title: 'Conta',
  routes: [
    {
      path: 'account',
      element: (
        <AccountDependenciesProvider>
          <Outlet />
        </AccountDependenciesProvider>
      ),
      children: [{ index: true, element: <AccountPage /> }],
    },
  ],
  navItems: [{ id: 'account', moduleId: 'account', label: 'Conta', to: routes.account.root(), icon: 'account', order: 90, placement: 'secondary' }],
};

export default accountModule;

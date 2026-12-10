// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Navigate, Outlet } from 'react-router';
import { ProfilePage } from './adapters/inbound/ui/ProfilePage.tsx';
import { StartPage } from './adapters/inbound/ui/StartPage.tsx';
import { TermsPage } from './adapters/inbound/ui/TermsPage.tsx';
import { AccountDependenciesProvider } from './di/account-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const accountModule: FeatureModule<'account'> = {
  id: 'account',
  get title() {
    return t.nav.account;
  },
  routes: [
    {
      path: 'account',
      element: (
        <AccountDependenciesProvider>
          <Outlet />
        </AccountDependenciesProvider>
      ),
      children: [
        { index: true, element: <Navigate to={routes.account.profile()} replace /> },
        { path: 'start', element: <StartPage /> },
        { path: 'terms', element: <TermsPage /> },
        { path: 'profile', element: <ProfilePage /> },
      ],
    },
  ],
  navItems: [{ id: 'account', moduleId: 'account', label: 'Conta', to: routes.account.profile(), icon: 'account', order: 90, placement: 'secondary' }],
};

export default accountModule;

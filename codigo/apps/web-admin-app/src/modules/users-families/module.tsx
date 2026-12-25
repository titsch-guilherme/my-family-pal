import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { FamilyRecordPage } from './adapters/inbound/ui/FamilyRecordPage.tsx';
import { SearchPage } from './adapters/inbound/ui/SearchPage.tsx';
import { UserRecordPage } from './adapters/inbound/ui/UserRecordPage.tsx';
import { AccountSearchProvider } from './adapters/inbound/ui/use-account-search.tsx';
import { UsersFamiliesDependenciesProvider } from './di/users-families-dependencies.tsx';

export const USERS_FAMILIES_ID = 'users-families';
export const USERS_FAMILIES_MOUNT = 'families';

const layout = (
  <UsersFamiliesDependenciesProvider>
    <AccountSearchProvider>
      <Outlet />
    </AccountSearchProvider>
  </UsersFamiliesDependenciesProvider>
);

/** `navItems` stays empty: `NavItem.moduleId` is restricted to the web-app ids; the backoffice menu uses `navEntry`. */
export const usersFamiliesModule: FeatureModule<typeof USERS_FAMILIES_ID> = {
  id: USERS_FAMILIES_ID,
  title: 'Usuários e famílias',
  routes: [
    {
      path: USERS_FAMILIES_MOUNT,
      element: layout,
      children: [
        { index: true, element: <SearchPage /> },
        { path: ':familyId', element: <FamilyRecordPage /> },
        { path: 'users/:userId', element: <UserRecordPage /> },
      ],
    },
  ],
  navItems: [],
};

export const usersFamiliesNavEntry = { id: USERS_FAMILIES_ID, to: `/${USERS_FAMILIES_MOUNT}`, order: 10 } as const;

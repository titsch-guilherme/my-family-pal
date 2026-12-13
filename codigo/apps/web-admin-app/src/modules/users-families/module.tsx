import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { FamiliesPage } from './adapters/inbound/ui/FamiliesPage.tsx';
import { UsersFamiliesDependenciesProvider } from './di/users-families-dependencies.tsx';

export const USERS_FAMILIES_ID = 'users-families';
export const USERS_FAMILIES_MOUNT = 'families';

const layout = (
  <UsersFamiliesDependenciesProvider>
    <Outlet />
  </UsersFamiliesDependenciesProvider>
);

/** `navItems` stays empty: `NavItem.moduleId` is restricted to the web-app ids; the backoffice menu uses `navEntry`. */
export const usersFamiliesModule: FeatureModule<typeof USERS_FAMILIES_ID> = {
  id: USERS_FAMILIES_ID,
  title: 'Usuários e famílias',
  routes: [{ path: USERS_FAMILIES_MOUNT, element: layout, children: [{ index: true, element: <FamiliesPage /> }] }],
  navItems: [],
};

export const usersFamiliesNavEntry = { id: USERS_FAMILIES_ID, label: 'Usuários e famílias', to: `/${USERS_FAMILIES_MOUNT}`, order: 10 } as const;

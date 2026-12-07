// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AcceptInvitePage } from './adapters/inbound/ui/AcceptInvitePage.tsx';
import { FamilyMembersPage } from './adapters/inbound/ui/FamilyMembersPage.tsx';
import { FamilyDependenciesProvider } from './di/family-dependencies.tsx';

const layout = (
  <FamilyDependenciesProvider>
    <Outlet />
  </FamilyDependenciesProvider>
);

const familyModule: FeatureModule<'family'> = {
  id: 'family',
  title: 'Família',
  routes: [
    { path: 'family', element: layout, children: [{ index: true, element: <FamilyMembersPage /> }] },
    { path: 'invite', element: layout, children: [{ path: ':token', element: <AcceptInvitePage /> }] },
  ],
  navItems: [
    { id: 'family', moduleId: 'family', label: 'Família', to: routes.family.root(), icon: 'family', order: 50, placement: 'primary' },
  ],
};

export default familyModule;

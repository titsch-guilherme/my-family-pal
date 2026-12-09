// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { SnackbarProvider } from '@mfp/ui';
import { routes, tr } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AcceptInvitePage } from './adapters/inbound/ui/AcceptInvitePage.tsx';
import { AddMemberPage } from './adapters/inbound/ui/AddMemberPage.tsx';
import { CreateFamilyPage } from './adapters/inbound/ui/CreateFamilyPage.tsx';
import { FamilyPage } from './adapters/inbound/ui/FamilyPage.tsx';
import { MemberPage } from './adapters/inbound/ui/MemberPage.tsx';
import { FamilyDependenciesProvider } from './di/family-dependencies.tsx';

const layout = (
  <FamilyDependenciesProvider>
    <SnackbarProvider>
      <Outlet />
    </SnackbarProvider>
  </FamilyDependenciesProvider>
);

const familyModule: FeatureModule<'family'> = {
  id: 'family',
  get title() {
    return tr('Família', 'Family');
  },
  routes: [
    {
      path: 'family',
      element: layout,
      children: [
        { path: 'create', element: <CreateFamilyPage /> },
        {
          element: <FamilyPage />,
          children: [
            { index: true, element: null },
            { path: 'members/:memberId', element: <MemberPage /> },
            { path: 'add', element: <AddMemberPage /> },
          ],
        },
      ],
    },
    { path: 'invite', element: layout, children: [{ path: ':token', element: <AcceptInvitePage /> }] },
  ],
  navItems: [
    { id: 'family', moduleId: 'family', get label() { return tr('Família', 'Family'); }, to: routes.family.root(), icon: 'family', order: 50, placement: 'primary' },
  ],
};

export default familyModule;

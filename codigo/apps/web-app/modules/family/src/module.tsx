// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { SnackbarProvider } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AboutFaqPage, AboutLicensePage, AboutLicensesPage, AboutPage } from './adapters/inbound/ui/AboutPage.tsx';
import { AcceptInvitePage } from './adapters/inbound/ui/AcceptInvitePage.tsx';
import { AddMemberPage } from './adapters/inbound/ui/AddMemberPage.tsx';
import { CreateFamilyPage } from './adapters/inbound/ui/CreateFamilyPage.tsx';
import { FamilyBadgeEffect } from './adapters/inbound/ui/FamilyBadge.tsx';
import { FamilyPage } from './adapters/inbound/ui/FamilyPage.tsx';
import { MemberPage } from './adapters/inbound/ui/MemberPage.tsx';
import { PreferencesPage } from './adapters/inbound/ui/PreferencesPage.tsx';
import { AboutDependenciesProvider } from './di/about-dependencies.tsx';
import { FamilyDependenciesProvider } from './di/family-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

/** A component, so the snackbar's close label follows the UI language at render time (RNF-I18N-001). */
function Layout() {
  return (
    <FamilyDependenciesProvider>
      <AboutDependenciesProvider>
        <SnackbarProvider closeLabel={t.common.close}>
          <Outlet />
        </SnackbarProvider>
      </AboutDependenciesProvider>
    </FamilyDependenciesProvider>
  );
}

const layout = <Layout />;

const familyModule: FeatureModule<'family'> = {
  id: 'family',
  get title() {
    return t.nav.family;
  },
  routes: [
    {
      path: 'family',
      element: layout,
      children: [
        { path: 'create', element: <CreateFamilyPage /> },
        // Preferências (TELA-IDF-PREFERENCIAS): its own screen, with or without a family (IDF-P-25, IDF-P-28).
        { path: 'preferences', element: <PreferencesPage /> },
        {
          element: <FamilyPage />,
          children: [
            { index: true, element: null },
            { path: 'members/:memberId', element: <MemberPage /> },
            { path: 'add', element: <AddMemberPage /> },
            // About the app (RF-IDF-SOBRE-002 to -006): in the detail pane from `expanded` (DEC-213).
            { path: 'about', element: <AboutPage /> },
            { path: 'about/faq', element: <AboutFaqPage /> },
            { path: 'about/licenses', element: <AboutLicensesPage /> },
            { path: 'about/licenses/:licenseId', element: <AboutLicensePage /> },
          ],
        },
      ],
    },
    { path: 'invite', element: layout, children: [{ path: ':token', element: <AcceptInvitePage /> }] },
  ],
  // The Family badge from the moment the person enters the app (RF-APP-NAV-006; CMP-007 of cr01).
  sessionEffects: (
    <FamilyDependenciesProvider>
      <FamilyBadgeEffect />
    </FamilyDependenciesProvider>
  ),
  navItems: [
    { id: 'family', moduleId: 'family', get label() { return t.nav.family; }, to: routes.family.root(), icon: 'family', order: 50, placement: 'primary' },
  ],
};

export default familyModule;

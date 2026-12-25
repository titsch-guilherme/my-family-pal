import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet, useOutletContext } from 'react-router';
import { CatalogPage } from './adapters/inbound/ui/CatalogPage.tsx';
import { CatalogDependenciesProvider } from './di/catalog-dependencies.tsx';

export const CATALOG_ID = 'catalog';
export const CATALOG_MOUNT = 'catalog';

/** The app gives its routes the signed-in operator. */
interface SignedIn {
  readonly roles: readonly string[];
}
const CURATORS = ['platform-admin', 'catalog-curator'];

function Layout() {
  const operator = useOutletContext<SignedIn | undefined>();
  return (
    <CatalogDependenciesProvider canChange={operator?.roles.some((role) => CURATORS.includes(role)) ?? false}>
      <Outlet />
    </CatalogDependenciesProvider>
  );
}

export const catalogModule: FeatureModule<typeof CATALOG_ID> = {
  id: CATALOG_ID,
  title: 'Catálogo base',
  routes: [{ path: CATALOG_MOUNT, element: <Layout />, children: [{ index: true, element: <CatalogPage /> }] }],
  navItems: [],
};

export const catalogNavEntry = { id: CATALOG_ID, to: `/${CATALOG_MOUNT}`, order: 20 } as const;

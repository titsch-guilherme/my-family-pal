import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet, useOutletContext } from 'react-router';
import { BatchesPage } from './adapters/inbound/ui/BatchesPage.tsx';
import { BatchPage } from './adapters/inbound/ui/BatchPage.tsx';
import { CatalogPage } from './adapters/inbound/ui/CatalogPage.tsx';
import { NewBatchPage } from './adapters/inbound/ui/NewBatchPage.tsx';
import { CatalogDependenciesProvider } from './di/catalog-dependencies.tsx';

export const CATALOG_ID = 'catalog';
export const CATALOG_MOUNT = 'catalog';
export const BATCHES_ID = 'catalog-batches';
export const BATCHES_MOUNT = 'batches';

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

export const batchesModule: FeatureModule<typeof BATCHES_ID> = {
  id: BATCHES_ID,
  title: 'Lotes do catálogo',
  routes: [
    {
      path: BATCHES_MOUNT,
      element: <Layout />,
      children: [
        { index: true, element: <BatchesPage /> },
        { path: 'new', element: <NewBatchPage /> },
        { path: ':batchId', element: <BatchPage /> },
      ],
    },
  ],
  navItems: [],
};

export const batchesNavEntry = { id: BATCHES_ID, to: `/${BATCHES_MOUNT}`, order: 25 } as const;

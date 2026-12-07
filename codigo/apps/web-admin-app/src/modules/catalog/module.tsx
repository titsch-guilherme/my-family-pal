import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { CatalogPage } from './adapters/inbound/ui/CatalogPage.tsx';
import { CatalogDependenciesProvider } from './di/catalog-dependencies.tsx';

export const CATALOG_ID = 'catalog';
export const CATALOG_MOUNT = 'catalog';

const layout = (
  <CatalogDependenciesProvider>
    <Outlet />
  </CatalogDependenciesProvider>
);

export const catalogModule: FeatureModule<typeof CATALOG_ID> = {
  id: CATALOG_ID,
  title: 'Catálogo base',
  routes: [{ path: CATALOG_MOUNT, element: layout, children: [{ index: true, element: <CatalogPage /> }] }],
  navItems: [],
};

export const catalogNavEntry = { id: CATALOG_ID, label: 'Catálogo base', to: `/${CATALOG_MOUNT}`, order: 20 } as const;

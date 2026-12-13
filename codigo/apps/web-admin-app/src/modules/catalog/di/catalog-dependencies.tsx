import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createGetCatalogOverview, type GetCatalogOverview } from '../application/get-catalog-overview.ts';
import type { CatalogGateway } from '../domain/catalog-overview.ts';
import { localGateway } from './local-adapters.local.ts';

/** No HTTP adapter yet: outside the local build the page shows its error state, never fictitious numbers (ADR-0067). */
const UNAVAILABLE: CatalogGateway = { getOverview: () => Promise.reject(new Error('not available yet')) };

export interface CatalogUseCases {
  readonly getCatalogOverview: GetCatalogOverview;
}

const Context = createContext<CatalogUseCases | null>(null);

/** No HTTP adapter yet: the fake in the local build, unavailable in dev and prod. `gateway` allows injecting another one in tests. */
export function CatalogDependenciesProvider(props: { readonly gateway?: CatalogGateway; readonly children?: ReactNode }) {
  const { gateway } = props;
  const useCases = useMemo<CatalogUseCases>(
    () => ({ getCatalogOverview: createGetCatalogOverview({ gateway: gateway ?? localGateway?.() ?? UNAVAILABLE }) }),
    [gateway],
  );
  return <Context.Provider value={useCases}>{props.children}</Context.Provider>;
}

export function useCatalogUseCases(): CatalogUseCases {
  const value = useContext(Context);
  if (!value) throw new Error('CatalogDependenciesProvider ausente');
  return value;
}

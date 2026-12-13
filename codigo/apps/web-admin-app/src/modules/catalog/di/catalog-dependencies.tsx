import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeCatalogGateway } from '../adapters/outbound/fake-catalog-gateway.ts';
import { createGetCatalogOverview, type GetCatalogOverview } from '../application/get-catalog-overview.ts';
import type { CatalogGateway } from '../domain/catalog-overview.ts';

export interface CatalogUseCases {
  readonly getCatalogOverview: GetCatalogOverview;
}

const Context = createContext<CatalogUseCases | null>(null);

/** Placeholder: no HTTP adapter yet, uses the fake. `gateway` allows injecting another one in tests. */
export function CatalogDependenciesProvider(props: { readonly gateway?: CatalogGateway; readonly children?: ReactNode }) {
  const { gateway } = props;
  const useCases = useMemo<CatalogUseCases>(
    () => ({ getCatalogOverview: createGetCatalogOverview({ gateway: gateway ?? createFakeCatalogGateway() }) }),
    [gateway],
  );
  return <Context.Provider value={useCases}>{props.children}</Context.Provider>;
}

export function useCatalogUseCases(): CatalogUseCases {
  const value = useContext(Context);
  if (!value) throw new Error('CatalogDependenciesProvider ausente');
  return value;
}

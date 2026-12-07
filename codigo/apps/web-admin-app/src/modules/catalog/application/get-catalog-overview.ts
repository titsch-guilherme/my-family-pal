import type { CatalogGateway, CatalogOverview } from '../domain/catalog-overview.ts';

export type GetCatalogOverview = (options?: { readonly signal?: AbortSignal }) => Promise<CatalogOverview>;

export function createGetCatalogOverview(deps: { readonly gateway: CatalogGateway }): GetCatalogOverview {
  return (options) => deps.gateway.getOverview(options);
}

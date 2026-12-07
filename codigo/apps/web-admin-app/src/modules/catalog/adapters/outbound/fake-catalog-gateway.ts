// Adaptador fake. O adaptador HTTP (admin.<domínio>/api/nutrition) entra quando o contrato administrativo existir.

import type { CatalogGateway, CatalogOverview } from '../../domain/catalog-overview.ts';

export const SAMPLE_OVERVIEW: CatalogOverview = { foodCount: 1200, recipeCount: 85, pendingReviewCount: 4 };

export function createFakeCatalogGateway(overview: CatalogOverview = SAMPLE_OVERVIEW): CatalogGateway {
  return { getOverview: async () => overview };
}

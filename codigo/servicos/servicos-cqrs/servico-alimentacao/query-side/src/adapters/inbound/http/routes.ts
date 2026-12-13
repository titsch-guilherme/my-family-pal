import getFood from '@mfp/contracts/nutrition/queries/GetFood.v1.json' with { type: 'json' };
import lookupFoodByBarcode from '@mfp/contracts/nutrition/queries/LookupFoodByBarcode.v1.json' with { type: 'json' };
import searchFoods from '@mfp/contracts/nutrition/queries/SearchFoods.v1.json' with { type: 'json' };
import { registerQuery, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { QueryHandlers } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

/** Query string schema of a query contract (`properties.params`). */
const params = (contract: { properties: { params: unknown } }): JsonSchema => contract.properties.params as JsonSchema;

interface SearchParams {
  readonly familyId: string;
  readonly text?: string;
  readonly category?: string;
  readonly cursor?: string;
}

/** HTTP inbound adapter: query string -> use case. No business rule here. */
export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  const base = { slug: SERVICE_SLUG, major: API_MAJOR } as const;
  registerQuery<SearchParams, unknown>(app, {
    ...base,
    name: 'SearchFoods',
    querySchema: params(searchFoods),
    handler: ({ actor, query }) => handlers.searchFoods({ actor, ...query }),
  });
  registerQuery<{ familyId: string; foodId: string }, unknown>(app, {
    ...base,
    name: 'GetFood',
    querySchema: params(getFood),
    handler: ({ actor, query }) => handlers.getFood({ actor, ...query }),
  });
  registerQuery<{ familyId: string; barcode: string }, unknown>(app, {
    ...base,
    name: 'LookupFoodByBarcode',
    querySchema: params(lookupFoodByBarcode),
    handler: ({ actor, query }) => handlers.lookupFoodByBarcode({ actor, ...query }),
  });
};

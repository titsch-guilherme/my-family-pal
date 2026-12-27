import type { AdminApi } from '@mfp/admin-kit';
import AdminGetBaseFood from '@mfp/contracts/nutrition/admin/queries/AdminGetBaseFood.v1.json' with { type: 'json' };
import AdminGetCatalogBatch from '@mfp/contracts/nutrition/admin/queries/AdminGetCatalogBatch.v1.json' with { type: 'json' };
import AdminListCatalogBatches from '@mfp/contracts/nutrition/admin/queries/AdminListCatalogBatches.v1.json' with { type: 'json' };
import AdminListFoodSuggestions from '@mfp/contracts/nutrition/admin/queries/AdminListFoodSuggestions.v1.json' with { type: 'json' };
import AdminSearchBaseFoods from '@mfp/contracts/nutrition/admin/queries/AdminSearchBaseFoods.v1.json' with { type: 'json' };
import { getBaseFood, searchBaseFoods, type SearchBaseFoods } from '../../../application/base-catalog-queries.ts';
import { getCatalogBatch, listCatalogBatches, type CatalogBatchQueryDeps } from '../../../application/catalog-batch-queries.ts';
import { listFoodSuggestions, type SuggestionQueryDeps } from '../../../application/food-suggestion-queries.ts';

/** The operators' queries on the base catalog: roles come from the contracts. */
export const registerManagementRoutes = (admin: AdminApi, { catalog, suggestions, brands, ...batches }: CatalogBatchQueryDeps & SuggestionQueryDeps): void => {
  admin.query(AdminSearchBaseFoods, searchBaseFoods(catalog), ({ term }: SearchBaseFoods) => ({ term }));
  admin.query(AdminGetBaseFood, getBaseFood(catalog), ({ baseFoodId }, found) => ({
    target: { type: 'baseFood', id: baseFoodId, ...(found ? { label: found.item.name } : {}) },
  }));
  admin.query(AdminListFoodSuggestions, listFoodSuggestions({ suggestions, catalog, brands }));
  admin.query(AdminListCatalogBatches, listCatalogBatches(batches));
  admin.query(AdminGetCatalogBatch, getCatalogBatch(batches), ({ batchId }) => ({ target: { type: 'batch', id: batchId } }));
};

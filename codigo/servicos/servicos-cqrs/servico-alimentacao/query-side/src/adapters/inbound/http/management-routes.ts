import type { AdminApi } from '@mfp/admin-kit';
import AdminGetBaseFood from '@mfp/contracts/nutrition/admin/queries/AdminGetBaseFood.v1.json' with { type: 'json' };
import AdminSearchBaseFoods from '@mfp/contracts/nutrition/admin/queries/AdminSearchBaseFoods.v1.json' with { type: 'json' };
import { getBaseFood, searchBaseFoods, type SearchBaseFoods } from '../../../application/base-catalog-queries.ts';
import type { ManagedBaseCatalog } from '../../../ports/base-catalog-management.ts';

/** The operators' queries on the base catalog: roles come from the contracts. */
export const registerManagementRoutes = (admin: AdminApi, catalog: ManagedBaseCatalog): void => {
  admin.query(AdminSearchBaseFoods, searchBaseFoods(catalog), ({ term }: SearchBaseFoods) => ({ term }));
  admin.query(AdminGetBaseFood, getBaseFood(catalog), ({ baseFoodId }, found) => ({
    target: { type: 'baseFood', id: baseFoodId, ...(found ? { label: found.item.name } : {}) },
  }));
};

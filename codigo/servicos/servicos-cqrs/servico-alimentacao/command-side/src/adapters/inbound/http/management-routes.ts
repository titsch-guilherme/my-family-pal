import type { AdminApi } from '@mfp/admin-kit';
import AdminUpdateBaseFood from '@mfp/contracts/nutrition/admin/commands/AdminUpdateBaseFood.v1.json' with { type: 'json' };
import { updateBaseFood, type BaseCatalogDeps } from '../../../application/base-catalog-commands.ts';

/** The operators' commands on the base catalog: roles, reason and the two steps come from the contracts. */
export const registerManagementRoutes = (admin: AdminApi, deps: BaseCatalogDeps): void => {
  admin.command(AdminUpdateBaseFood, updateBaseFood(deps), ({ baseFoodId }) => ({ target: { type: 'baseFood', id: baseFoodId } }));
};

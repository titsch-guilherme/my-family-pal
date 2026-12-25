import type { AdminApi } from '@mfp/admin-kit';
import AdminApplyCatalogBatch from '@mfp/contracts/nutrition/admin/commands/AdminApplyCatalogBatch.v1.json' with { type: 'json' };
import AdminCreateCatalogBatchUpload from '@mfp/contracts/nutrition/admin/commands/AdminCreateCatalogBatchUpload.v1.json' with { type: 'json' };
import AdminExportBaseFoods from '@mfp/contracts/nutrition/admin/commands/AdminExportBaseFoods.v1.json' with { type: 'json' };
import AdminReviewFoodSuggestions from '@mfp/contracts/nutrition/admin/commands/AdminReviewFoodSuggestions.v1.json' with { type: 'json' };
import AdminSubmitCatalogBatch from '@mfp/contracts/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json' with { type: 'json' };
import AdminUndoCatalogBatch from '@mfp/contracts/nutrition/admin/commands/AdminUndoCatalogBatch.v1.json' with { type: 'json' };
import AdminUpdateBaseFood from '@mfp/contracts/nutrition/admin/commands/AdminUpdateBaseFood.v1.json' with { type: 'json' };
import { exportBaseFoods } from '../../../application/base-catalog-export.ts';
import { updateBaseFood, type BaseCatalogDeps } from '../../../application/base-catalog-commands.ts';
import { catalogBatchCommands, type CatalogBatchDeps } from '../../../application/catalog-batch-commands.ts';
import { reviewSuggestions, type ReviewDeps } from '../../../application/food-suggestions.ts';

/** The operators' commands on the base catalog: roles, reason and the two steps come from the contracts. */
export const registerManagementRoutes = (admin: AdminApi, deps: BaseCatalogDeps & CatalogBatchDeps & ReviewDeps): void => {
  const batch = (id: string) => ({ target: { type: 'batch' as const, id } });
  const { createUpload, submit, apply, undo } = catalogBatchCommands(deps);
  admin.command(AdminCreateCatalogBatchUpload, createUpload);
  admin.command(AdminSubmitCatalogBatch, submit, (_body, submitted) => (submitted ? batch(submitted.batchId) : {}));
  admin.command(AdminApplyCatalogBatch, apply, ({ batchId }) => batch(batchId));
  admin.command(AdminUndoCatalogBatch, undo, ({ batchId }) => batch(batchId));
  admin.command(AdminExportBaseFoods, exportBaseFoods(deps), ({ term }) => ({ term }));
  admin.command(AdminReviewFoodSuggestions, reviewSuggestions(deps), ({ decisions: [first, ...others] }, reviewed) => {
    if (reviewed?.batchId) return batch(reviewed.batchId);
    return first && others.length === 0 ? { target: { type: 'baseFood', id: first.duplicateOf ?? first.suggestionId } } : {};
  });
  admin.command(AdminUpdateBaseFood, updateBaseFood(deps), ({ baseFoodId }) => ({ target: { type: 'baseFood', id: baseFoodId } }));
};

import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import AdminCreateFood from '@mfp/contracts/nutrition/admin/commands/AdminCreateFood.v1.json' with { type: 'json' };
import AdminCreateRecipe from '@mfp/contracts/nutrition/admin/commands/AdminCreateRecipe.v1.json' with { type: 'json' };
import AdminDeleteFood from '@mfp/contracts/nutrition/admin/commands/AdminDeleteFood.v1.json' with { type: 'json' };
import AdminDeleteRecipe from '@mfp/contracts/nutrition/admin/commands/AdminDeleteRecipe.v1.json' with { type: 'json' };
import AdminGenerateWeeklyMenu from '@mfp/contracts/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json' with { type: 'json' };
import AdminUpdateFood from '@mfp/contracts/nutrition/admin/commands/AdminUpdateFood.v1.json' with { type: 'json' };
import AdminUpdateMenuMeal from '@mfp/contracts/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json' with { type: 'json' };
import AdminUpdateRecipe from '@mfp/contracts/nutrition/admin/commands/AdminUpdateRecipe.v1.json' with { type: 'json' };
import type { AdminFoodCommands } from '../../../application/admin-food-commands.ts';
import type { AdminMenuCommands } from '../../../application/admin-menu-commands.ts';
import type { AdminRecipeCommands } from '../../../application/admin-recipe-commands.ts';

export type AdminCommandHandlers = AdminRecipeCommands & AdminMenuCommands & AdminFoodCommands;

/** What the family shares: the trail files it under the family. */
const ofFamily = ({ familyId }: { readonly familyId: string }): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });

/** The management commands of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminCommands = (admin: AdminApi, handlers: AdminCommandHandlers): void => {
  admin.command(AdminCreateRecipe, handlers.createRecipe, ofFamily);
  admin.command(AdminUpdateRecipe, handlers.updateRecipe, ofFamily);
  admin.command(AdminDeleteRecipe, handlers.deleteRecipe, ofFamily);
  admin.command(AdminGenerateWeeklyMenu, handlers.generateWeeklyMenu, ofFamily);
  admin.command(AdminUpdateMenuMeal, handlers.updateMenuMeal, ofFamily);
  admin.command(AdminCreateFood, handlers.createFood, ofFamily);
  admin.command(AdminUpdateFood, handlers.updateFood, ofFamily);
  admin.command(AdminDeleteFood, handlers.deleteFood, ofFamily);
};

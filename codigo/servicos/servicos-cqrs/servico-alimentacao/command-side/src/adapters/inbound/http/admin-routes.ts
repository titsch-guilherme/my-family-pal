import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import AdminCreateRecipe from '@mfp/contracts/nutrition/admin/commands/AdminCreateRecipe.v1.json' with { type: 'json' };
import AdminDeleteRecipe from '@mfp/contracts/nutrition/admin/commands/AdminDeleteRecipe.v1.json' with { type: 'json' };
import AdminUpdateRecipe from '@mfp/contracts/nutrition/admin/commands/AdminUpdateRecipe.v1.json' with { type: 'json' };
import type { AdminRecipeCommands } from '../../../application/admin-recipe-commands.ts';

export type AdminCommandHandlers = AdminRecipeCommands;

/** What the family shares: the trail files it under the family. */
const ofFamily = ({ familyId }: { readonly familyId: string }): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });

/** The management commands of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminCommands = (admin: AdminApi, handlers: AdminCommandHandlers): void => {
  admin.command(AdminCreateRecipe, handlers.createRecipe, ofFamily);
  admin.command(AdminUpdateRecipe, handlers.updateRecipe, ofFamily);
  admin.command(AdminDeleteRecipe, handlers.deleteRecipe, ofFamily);
};

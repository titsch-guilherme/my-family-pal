import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import AdminGetRecipe from '@mfp/contracts/nutrition/admin/queries/AdminGetRecipe.v1.json' with { type: 'json' };
import AdminSearchRecipes from '@mfp/contracts/nutrition/admin/queries/AdminSearchRecipes.v1.json' with { type: 'json' };
import type { Actor } from '@mfp/service-kit';
import { UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import type { AdminRecipeQueries } from '../../../application/admin-recipe-queries.ts';
import type { RecipeQuery, SearchRecipesQuery } from '../../../application/recipe-queries.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';

export type AdminQueryHandlers = AdminRecipeQueries;

const actorOf = ({ actor }: FastifyRequest): Actor => {
  if (!actor) throw new UnauthorizedError();
  return actor;
};

/** What the family shares: the trail files it under the family. */
const ofFamily = ({ familyId }: { readonly familyId: string }): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });

/** The management queries of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminQueries = (admin: AdminApi, handlers: AdminQueryHandlers): void => {
  admin.query(AdminSearchRecipes, (query: Omit<SearchRecipesQuery, 'actor'>, _session, request) => handlers.searchRecipes({ ...query, actor: actorOf(request) }), ofFamily);
  admin.query(
    AdminGetRecipe,
    (query: Omit<RecipeQuery, 'actor' | 'timeZone'>, _session, request) => handlers.getRecipe({ ...query, actor: actorOf(request), timeZone: timeZoneOf(request.headers['x-time-zone']) }),
    ofFamily,
  );
};

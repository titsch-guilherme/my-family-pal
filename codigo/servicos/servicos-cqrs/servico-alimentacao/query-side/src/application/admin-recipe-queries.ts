// QRY-AdminSearchRecipes and QRY-AdminGetRecipe (RF-BKO-API-004): the family's recipe queries, for the operators. Same answer
// as the app; only who may read changes (ADR-0061 item 2).

import { NUTRITION_READ_SCOPES } from '@mfp/contracts/nutrition/read-scopes.ts';
import { teamMayRead } from '../domain/access.ts';
import type { ReadModel } from '../ports/read-model.ts';
import type { Clock } from './member-queries.ts';
import { assertCaughtUp } from './read-your-writes.ts';
import { createRecipeQueries, type RecipeQuery, type SearchRecipesQuery } from './recipe-queries.ts';

export const createAdminRecipeQueries = (views: ReadModel, clock: Clock) => {
  const recipes = createRecipeQueries(views, clock, teamMayRead);
  return {
    searchRecipes: async (q: SearchRecipesQuery) => {
      await assertCaughtUp(views, NUTRITION_READ_SCOPES.SearchRecipes, q, teamMayRead);
      return recipes.searchRecipes(q);
    },
    getRecipe: async (q: RecipeQuery) => {
      await assertCaughtUp(views, NUTRITION_READ_SCOPES.GetRecipe, q, teamMayRead);
      return recipes.getRecipe(q);
    },
  };
};

export type AdminRecipeQueries = ReturnType<typeof createAdminRecipeQueries>;

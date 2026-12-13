// Queries of the family recipes (QRY-SearchRecipes, QRY-GetRecipe). Any member of the family reads them, dependents
// included (RN-ALI-RECEITA-001; RF-ALI-RECEITA-002 C02): the screens hide the actions, the service does not filter.

import type { Actor } from '@mfp/service-kit';
import { assertFamilyMember } from '@mfp/service-kit/authz';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { normalize } from '../domain/food-view.ts';
import { byRecipeName, recipeDetail, recipeItem, recipeMatches, type Meal, type RecipeRecord } from '../domain/recipe-view.ts';
import type { RecordMirror } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

export const RECIPE_PAGE_SIZE = 50;

export interface SearchRecipesQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly text?: string | undefined;
  readonly meal?: Meal | undefined;
  readonly cursor?: string | undefined;
}

export interface RecipeQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly recipeId: string;
}

export function createRecipeQueries(views: RecordMirror) {
  return {
    /** QRY-SearchRecipes (RF-ALI-RECEITA-001; RN-ALI-RECEITA-008): ordered by name; no text lists them all. */
    searchRecipes: async (q: SearchRecipesQuery) => {
      assertFamilyMember(q.actor, q.familyId);
      const needle = q.text === undefined ? '' : normalize(q.text);
      const all = (await views.listRecords<RecipeRecord>(q.familyId, 'recipe', '')).filter((r) => recipeMatches(r, needle, q.meal)).sort(byRecipeName);
      const search = `${needle}|${q.meal ?? ''}`;
      let offset = 0;
      if (q.cursor) {
        const token = decodePageToken(q.cursor);
        if (typeof token?.offset !== 'number' || !Number.isInteger(token.offset) || token.offset < 0 || token.search !== search) {
          throw new DomainError('invalid-cursor', 'The cursor does not belong to this search.', 400);
        }
        offset = token.offset;
      }
      const next = offset + RECIPE_PAGE_SIZE;
      return { items: all.slice(offset, next).map(recipeItem), nextCursor: next < all.length ? encodePageToken({ offset: next, search }) : null };
    },

    /** QRY-GetRecipe (RF-ALI-RECEITA-002, -006, -009). */
    getRecipe: async (q: RecipeQuery) => {
      assertFamilyMember(q.actor, q.familyId);
      const recipe = await views.getRecord<RecipeRecord>(q.familyId, 'recipe', q.recipeId);
      if (!recipe) throw new NotFoundError('Recipe not found.', 'recipe-not-found');
      return recipeDetail(recipe);
    },
  };
}

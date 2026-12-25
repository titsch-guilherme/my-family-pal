// Queries of the recipes of the app (QRY-SearchBaseRecipes, QRY-GetBaseRecipe; RF-ALI-RECEITA-010). Any member reads
// them, dependents included; each one says which recipe of the family came from it (RN-ALI-RECEITA-012).

import type { Actor } from '@mfp/service-kit';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { memberOf } from '../domain/access.ts';
import { baseRecipeDetail, baseRecipeItem, baseRecipeMatches, byBaseRecipeName, foodsOf, hasFoods } from '../domain/base-recipe-view.ts';
import { searchText, type Locale } from '../domain/food-view.ts';
import type { Meal, RecipeRecord } from '../domain/recipe-view.ts';
import type { BaseCatalogSource, BaseRecipeSource, DirectoryStore, RecordMirror } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';
import { RECIPE_PAGE_SIZE } from './recipe-queries.ts';

export interface SearchBaseRecipesQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly text?: string | undefined;
  readonly meal?: Meal | undefined;
  readonly cursor?: string | undefined;
  readonly locale?: Locale | undefined;
}

export interface BaseRecipeQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly baseRecipeId: string;
  readonly locale?: Locale | undefined;
}

export function createBaseRecipeQueries(views: Pick<RecordMirror, 'listRecords'> & Pick<DirectoryStore, 'getDirectory'>, recipes: BaseRecipeSource, foods: Pick<BaseCatalogSource, 'getMany'>) {
  const copies = async (familyId: string) => {
    const own = await views.listRecords<RecipeRecord>(familyId, 'recipe', '');
    return new Map(own.flatMap((r) => (r.fromBaseRecipeId ? [[r.fromBaseRecipeId, r.recipeId] as const] : [])));
  };
  return {
    /** QRY-SearchBaseRecipes: ordered by the name in the app language; no text lists them all. */
    searchBaseRecipes: async (q: SearchBaseRecipesQuery) => {
      await memberOf(views, q.actor, q.familyId);
      const needle = q.text === undefined ? '' : searchText(q.text);
      const search = `${needle}|${q.meal ?? ''}|${q.locale ?? ''}`;
      let offset = 0;
      if (q.cursor) {
        const token = decodePageToken(q.cursor);
        if (typeof token?.offset !== 'number' || !Number.isInteger(token.offset) || token.offset < 0 || token.search !== search) {
          throw new DomainError('invalid-cursor', 'The cursor does not belong to this search.', 400);
        }
        offset = token.offset;
      }
      const [all, own] = await Promise.all([recipes.list(), copies(q.familyId)]);
      const found = all.filter((r) => r.active && baseRecipeMatches(r, needle, q.meal, q.locale));
      const known = await foods.getMany(foodsOf(found));
      const shown = found.filter((r) => hasFoods(r, known)).sort(byBaseRecipeName(q.locale));
      const next = offset + RECIPE_PAGE_SIZE;
      return {
        items: shown.slice(offset, next).map((r) => baseRecipeItem(r, known, q.locale, own.get(r.recipeId) ?? null)),
        nextCursor: next < shown.length ? encodePageToken({ offset: next, search }) : null,
      };
    },

    /** QRY-GetBaseRecipe: ingredients and values per serving, read only. */
    getBaseRecipe: async (q: BaseRecipeQuery) => {
      await memberOf(views, q.actor, q.familyId);
      const recipe = (await recipes.list()).find((r) => r.active && r.recipeId === q.baseRecipeId);
      const known = recipe ? await foods.getMany(foodsOf([recipe])) : undefined;
      if (!recipe || !known || !hasFoods(recipe, known)) throw new NotFoundError('App recipe not found.', 'base-recipe-not-found');
      return baseRecipeDetail(recipe, known, q.locale, (await copies(q.familyId)).get(recipe.recipeId) ?? null);
    },
  };
}

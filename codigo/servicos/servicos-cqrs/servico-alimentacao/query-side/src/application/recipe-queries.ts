// Queries of the family recipes (QRY-SearchRecipes, QRY-GetRecipe). Any member of the family reads them, dependents
// included (RN-ALI-RECEITA-001; RF-ALI-RECEITA-002 C02): the screens hide the actions, the service does not filter.

import type { Actor } from '@mfp/service-kit';
import { memberOf, type ReadPolicy } from '../domain/access.ts';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { searchText } from '../domain/food-view.ts';
import { byRecipeName, recipeDetail, recipeItem, recipeMatches, type Meal, type RecipeRecord } from '../domain/recipe-view.ts';
import { addDays } from '../domain/dates.ts';
import { localDateOf } from '../domain/local-date.ts';
import type { DirectoryStore, RecordMirror } from '../ports/read-model.ts';
import type { Clock } from './member-queries.ts';
import { listMenus } from './menu-queries.ts';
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
  /** Client's IANA time zone (DEC-333): which menu weeks are not over yet. */
  readonly timeZone?: string | undefined;
}

export function createRecipeQueries(views: RecordMirror & Pick<DirectoryStore, 'getDirectory'>, clock: Clock = { now: () => new Date() }, mayRead: ReadPolicy = memberOf) {
  return {
    /** QRY-SearchRecipes (RF-ALI-RECEITA-001; RN-ALI-RECEITA-008): ordered by name; no text lists them all. */
    searchRecipes: async (q: SearchRecipesQuery) => {
      await mayRead(views, q.actor, q.familyId);
      const needle = q.text === undefined ? '' : searchText(q.text);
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
      await mayRead(views, q.actor, q.familyId);
      const recipe = await views.getRecord<RecipeRecord>(q.familyId, 'recipe', q.recipeId);
      if (!recipe) throw new NotFoundError('Recipe not found.', 'recipe-not-found');
      // RF-ALI-RECEITA-004 C02 and -005 C02: the weeks not over yet whose menu uses the recipe (Sunday on or after the
      // client's today, as the past-week rule), so editing and deleting can say so.
      const today = localDateOf(clock.now(), q.timeZone);
      const menus = await listMenus(views, q.familyId);
      const menuWeeks = menus
        .filter((m) => addDays(m.weekStart, 6) >= today && m.meals.some((x) => (x.items ?? [x]).some((dish) => dish.recipe.recipeId === q.recipeId)))
        .map((m) => m.weekStart)
        .sort();
      return { ...recipeDetail(recipe), menuWeeks };
    },
  };
}

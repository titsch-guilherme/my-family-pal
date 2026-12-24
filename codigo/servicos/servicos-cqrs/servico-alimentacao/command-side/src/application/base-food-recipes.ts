// RN-BKO-CATBASE-004: a corrected item of the base catalog changes the recipes that use it, in every family. The copies the
// families made (RN-ALI-ALIMENTO-003) and the menus (RN-ALI-RECEITA-006) stay as they are.
import { recomputeWithFoods, type Recipe } from '../domain/recipe.ts';
import type { RecipeRef, RecipeUsage } from '../ports/recipe-usage.ts';
import { ConcurrentUpdateError, type EventMetadata } from '../ports/write-store.ts';
import { stable } from './apply-base-catalog.ts';
import { loadFoods, putRecipe, recipeEvent, type RecipeDeps } from './recipe-commands.ts';

export interface BaseFoodRecipesDeps extends Omit<RecipeDeps, 'directory'> {
  readonly usage: RecipeUsage;
}

const MAX_ATTEMPTS = 3;

/** What a person sees of a recipe that comes from its foods, whatever the order of the keys: the table does not keep it. */
const derived = ({ ingredients, perServing, nutrientsPerServing, partialNutrients, allergens, notForDiets }: Recipe): string =>
  stable([ingredients, perServing, nutrientsPerServing, partialNutrients, allergens, notForDiets]);

/** Answers how many recipes changed. Running it again changes nothing. */
export const recomputeBaseFoodRecipes =
  (deps: BaseFoodRecipesDeps) =>
  async (foodIds: ReadonlySet<string>, meta: Omit<EventMetadata, 'actorType'>): Promise<number> => {
    const { store, usage, clock, ids } = deps;
    const recompute = async ({ familyId, recipeId }: RecipeRef): Promise<boolean> => {
      for (let attempt = 1; ; attempt += 1) {
        const stored = await store.get<Recipe>(familyId, 'recipe', recipeId);
        if (!stored) return false;
        const { ingredients } = stored.data;
        const now = clock.now();
        const recipe = recomputeWithFoods(stored.data, await loadFoods(deps, familyId, ingredients, new Set(ingredients.map(({ foodId }) => foodId))), now);
        if (derived(recipe) === derived(stored.data)) return false;
        try {
          await store.commit({ puts: [putRecipe(recipe, stored.version)], deletes: [], events: [recipeEvent('RecipeUpdated', { eventId: ids.next(), familyId, recipeId, now })], meta: { ...meta, actorType: 'system' } });
          return true;
        } catch (error) {
          if (!(error instanceof ConcurrentUpdateError) || attempt >= MAX_ATTEMPTS) throw error;
        }
      }
    };
    let changed = 0;
    for await (const ref of usage.recipesWith(foodIds)) if (await recompute(ref)) changed += 1;
    return changed;
  };

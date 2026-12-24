// RF-BKO-CATBASE-005, RN-BKO-CATBASE-004: a corrected item of the base catalog changes what the families make with it: their
// composite foods (RN-ALI-ALIMENTO-020), then the recipes. The copies they made (RN-ALI-ALIMENTO-003) and the menus
// (RN-ALI-RECEITA-006) stay as they are.
import { DomainError } from '@mfp/service-kit/errors';
import { compositesUsing, isComposite, recomputeComposite } from '../domain/composite.ts';
import type { DomainEvent } from '../domain/events.ts';
import type { FamilyFood } from '../domain/food.ts';
import { recomputeRecipe, usesFood, type Recipe } from '../domain/recipe.ts';
import { stable } from '../domain/stable-json.ts';
import type { BaseFoodUsage } from '../ports/base-food-usage.ts';
import { ConcurrentUpdateError, type EventMetadata, type Put } from '../ports/write-store.ts';
import { foodEvent, putFood } from './made-with.ts';
import { listRecipes, loadFoods, namesOf, putRecipe, recipeEvent, type RecipeDeps } from './recipe-commands.ts';

export interface BaseFoodRecipesDeps extends Omit<RecipeDeps, 'directory'> {
  readonly usage: BaseFoodUsage;
}

interface Change {
  readonly put: Put;
  readonly event: DomainEvent;
}

const MAX_ATTEMPTS = 3;

/** Whether a person would see a difference, whatever the order of the keys: the table does not keep it. */
const same = <T extends { readonly version: number; readonly updatedAt: string }>(a: T, b: T): boolean => {
  const content = ({ version: _version, updatedAt: _updatedAt, ...rest }: T) => stable(rest);
  return content(a) === content(b);
};

/**
 * Answers how many composite foods and recipes changed. Running it again changes nothing. A record that cannot be computed
 * (an ingredient that is in no catalog anymore) fails the delivery only after the others are done.
 */
export const recomputeBaseFoodRecipes =
  (deps: BaseFoodRecipesDeps) =>
  async (foodIds: ReadonlySet<string>, meta: Omit<EventMetadata, 'actorType'>): Promise<number> => {
    const { store, usage, clock, ids } = deps;

    const compositeChange = async (familyId: string, foodId: string): Promise<Change | undefined> => {
      const stored = await store.get<FamilyFood>(familyId, 'food', foodId);
      if (!stored || !isComposite(stored.data)) return undefined;
      const { ingredients } = stored.data.composition;
      const food = recomputeComposite(stored.data, await loadFoods(deps, familyId, ingredients, namesOf(ingredients)), clock.now());
      return same<FamilyFood>(food, stored.data) ? undefined : { put: putFood(food, stored.version), event: foodEvent(deps, food, 'FoodUpdated') };
    };

    const recipeChange = async (familyId: string, recipeId: string): Promise<Change | undefined> => {
      const stored = await store.get<Recipe>(familyId, 'recipe', recipeId);
      if (!stored) return undefined;
      const { ingredients } = stored.data;
      const now = clock.now();
      const recipe = recomputeRecipe(stored.data, await loadFoods(deps, familyId, ingredients, namesOf(ingredients)), now);
      return same(recipe, stored.data) ? undefined : { put: putRecipe(recipe, stored.version), event: recipeEvent('RecipeUpdated', { eventId: ids.next(), familyId, recipeId, now }) };
    };

    let broken: DomainError | undefined;
    /** Each record goes in its own commit and is read again when a person changed it meanwhile. */
    const apply = async (read: () => Promise<Change | undefined>): Promise<number> => {
      for (let attempt = 1; ; attempt += 1) {
        try {
          const change = await read();
          if (!change) return 0;
          await store.commit({ puts: [change.put], deletes: [], events: [change.event], meta: { ...meta, actorType: 'system' } });
          return 1;
        } catch (error) {
          if (error instanceof DomainError) {
            broken ??= error;
            return 0;
          }
          if (!(error instanceof ConcurrentUpdateError) || attempt >= MAX_ATTEMPTS) throw error;
        }
      }
    };

    let changed = 0;
    for (const familyId of await usage.familiesUsing(foodIds)) {
      const family = (await store.list<FamilyFood>(familyId, 'food')).map(({ data }) => data);
      const composites = compositesUsing(foodIds, family).map(({ foodId }) => foodId);
      // In this order, each one reads the values of the ones it is made with already stored.
      for (const foodId of composites) changed += await apply(() => compositeChange(familyId, foodId));
      const uses = [...foodIds, ...composites];
      for (const { id, data } of await listRecipes(store, familyId)) {
        if (uses.some((foodId) => usesFood(data, foodId))) changed += await apply(() => recipeChange(familyId, id));
      }
    }
    if (broken) throw broken;
    return changed;
  };

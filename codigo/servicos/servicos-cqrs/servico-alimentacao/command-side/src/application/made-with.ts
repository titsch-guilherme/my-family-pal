// What is made with a food of the family is computed again when the food changes: the composite foods first
// (RN-ALI-ALIMENTO-020), each after the ones it is made with, then the recipes (RN-ALI-RECEITA-005).

import { compositesUsing, isComposite, recomputeComposite } from '../domain/composite.ts';
import { event, type DomainEvent } from '../domain/events.ts';
import type { FamilyFood } from '../domain/food.ts';
import { recomputeRecipe, usesFood, type IngredientFood, type Recipe } from '../domain/recipe.ts';
import { ConcurrentUpdateError, type Put, type StoredRecord } from '../ports/write-store.ts';
import { listRecipes, loadFoods, namesOf, putRecipe, recipeEvent, type RecipeDeps } from './recipe-commands.ts';
import type { FollowUpPlan } from './run.ts';

export const putFood = (food: FamilyFood, expectedVersion: number): Put => ({
  record: { familyId: food.familyId, kind: 'food', id: food.foodId, version: food.version, data: food },
  expectedVersion,
});

export const foodEvent = (deps: Pick<RecipeDeps, 'ids' | 'clock'>, food: FamilyFood, type: 'FoodUpdated' | 'FoodCreated', extra: Record<string, unknown> = {}): DomainEvent =>
  event(type, { eventId: deps.ids.next(), kind: 'food', aggregateId: food.foodId, familyId: food.familyId, now: deps.clock.now(), data: { foodId: food.foodId, ...extra } });

type Made = { readonly kind: 'food'; readonly stored: StoredRecord<FamilyFood> } | { readonly kind: 'recipe'; readonly stored: StoredRecord<Recipe> };

/** Records recomputed in the food command's own transaction: 2 items each, within DynamoDB's 100 (DEC-338). */
export const RECOMPUTED_PER_TRANSACTION = 40;
const FOLLOW_UP_ATTEMPTS = 3;

/** Recomputes the records in order; `known` starts with the food that changed and gets each composite computed again. */
async function recompute(deps: RecipeDeps, food: FamilyFood, made: ReadonlyArray<Made>): Promise<{ puts: Put[]; events: DomainEvent[] }> {
  const known = new Map<string, IngredientFood>([[food.foodId, food]]);
  const puts: Put[] = [];
  const events: DomainEvent[] = [];
  const foodsOf = (ingredients: Recipe['ingredients']) => loadFoods(deps, food.familyId, ingredients, namesOf(ingredients), { known });
  for (const { kind, stored } of made) {
    if (kind === 'recipe') {
      const recipe = recomputeRecipe(stored.data, await foodsOf(stored.data.ingredients), deps.clock.now());
      puts.push(putRecipe(recipe, stored.version));
      events.push(recipeEvent('RecipeUpdated', { eventId: deps.ids.next(), familyId: food.familyId, recipeId: recipe.recipeId, now: deps.clock.now() }));
    } else if (isComposite(stored.data)) {
      const composite = recomputeComposite(stored.data, await foodsOf(stored.data.composition.ingredients), deps.clock.now());
      known.set(composite.foodId, composite);
      puts.push(putFood(composite, stored.version));
      events.push(foodEvent(deps, composite, 'FoodUpdated'));
    }
  }
  return { puts, events };
}

/**
 * The first `RECOMPUTED_PER_TRANSACTION` records go in the food command's own transaction; the rest, if any, in
 * follow-up commits right after it, each read fresh (cr01 ALI-001: a food in 49 or more recipes passed the 100 items of
 * one transaction).
 */
export async function madeWithAfterFoodChange(
  deps: RecipeDeps,
  food: FamilyFood,
): Promise<{ puts: Put[]; events: DomainEvent[]; followUp?: (commit: (plan: FollowUpPlan) => Promise<void>) => Promise<void> }> {
  const [foods, recipes] = await Promise.all([deps.store.list<FamilyFood>(food.familyId, 'food'), listRecipes(deps.store, food.familyId)]);
  const byId = new Map(foods.map((f) => [f.id, f]));
  const composites = compositesUsing(food.foodId, foods.map((f) => f.data));
  const changed = [food.foodId, ...composites.map((c) => c.foodId)];
  const made: Made[] = [
    ...composites.map((c): Made => ({ kind: 'food', stored: byId.get(c.foodId)! })),
    ...recipes.filter((r) => changed.some((id) => usesFood(r.data, id))).map((stored): Made => ({ kind: 'recipe', stored })),
  ];
  const inline = await recompute(deps, food, made.slice(0, RECOMPUTED_PER_TRANSACTION));
  const rest = made.slice(RECOMPUTED_PER_TRANSACTION);
  return { ...inline, ...(rest.length === 0 ? {} : { followUp: (commit) => recomputeLater(deps, food, rest, commit) }) };
}

async function recomputeLater(deps: RecipeDeps, food: FamilyFood, made: ReadonlyArray<Made>, commit: (plan: FollowUpPlan) => Promise<void>) {
  const fresh = async ({ kind, stored }: Made): Promise<Made[]> => {
    if (kind === 'food') {
      const found = await deps.store.get<FamilyFood>(food.familyId, 'food', stored.id);
      return found ? [{ kind, stored: found }] : [];
    }
    const found = await deps.store.get<Recipe>(food.familyId, 'recipe', stored.id);
    return found ? [{ kind, stored: found }] : [];
  };
  for (let i = 0; i < made.length; i += RECOMPUTED_PER_TRANSACTION) {
    for (let attempt = 1; ; attempt += 1) {
      // Fresh state: a later change of the food recomputes everything again, and a deleted food is in nothing anymore.
      const current = await deps.store.get<FamilyFood>(food.familyId, 'food', food.foodId);
      if (!current) return;
      const chunk = (await Promise.all(made.slice(i, i + RECOMPUTED_PER_TRANSACTION).map(fresh))).flat();
      try {
        await commit(await recompute(deps, current.data, chunk));
        break;
      } catch (error) {
        // A record edited meanwhile was recomputed by that edit with the current food: nothing is lost by moving on.
        if (!(error instanceof ConcurrentUpdateError)) throw error;
        if (attempt >= FOLLOW_UP_ATTEMPTS) break;
      }
    }
  }
}

// Commands of the family recipes (capability catalogo-de-receitas; contracts CMD-CreateRecipe, -UpdateRecipe,
// -DeleteRecipe). Only adults create, edit and delete (RN-ALI-RECEITA-001); menus keep their copies (RN-ALI-RECEITA-006).

import type { CommandOutput } from '@mfp/service-kit';
import { NotFoundError } from '@mfp/service-kit/errors';
import { event } from '../domain/events.ts';
import { nameIn, type BaseFood, type FamilyFood, type Locale } from '../domain/food.ts';
import { newRecipe, recomputeWithFood, updateRecipe, usesFood, type IngredientFood, type IngredientInput, type Recipe, type RecipeChanges, type RecipeFields } from '../domain/recipe.ts';
import { ConcurrentUpdateError, type BaseCatalog, type Put, type StoredRecord, type WriteStore } from '../ports/write-store.ts';
import type { DomainEvent } from '../domain/events.ts';
import { adultMember, run, type CommandEnvelope, type FollowUpPlan, type RunDeps } from './run.ts';

export interface RecipeDeps extends RunDeps {
  readonly baseCatalog: BaseCatalog<BaseFood>;
}

export interface CreateRecipeBody extends RecipeFields {
  readonly familyId: string;
  /** Language of the app (DEC-347): ingredients from the base catalog keep the name in it. */
  readonly locale?: Locale;
}

export interface UpdateRecipeBody extends RecipeChanges {
  readonly familyId: string;
  readonly recipeId: string;
  readonly locale?: Locale;
}

export interface RecipeRef {
  readonly familyId: string;
  readonly recipeId: string;
}

export const putRecipe = (recipe: Recipe, expectedVersion: number): Put => ({
  record: { familyId: recipe.familyId, kind: 'recipe', id: recipe.recipeId, version: recipe.version, data: recipe },
  expectedVersion,
});

export const recipeEvent = (type: 'RecipeCreated' | 'RecipeUpdated' | 'RecipeDeleted', input: { eventId: string; familyId: string; recipeId: string; now: Date }): DomainEvent =>
  event(type, { eventId: input.eventId, kind: 'recipe', aggregateId: input.recipeId, familyId: input.familyId, now: input.now, data: { recipeId: input.recipeId } });

/**
 * The family's recipe set (cr01 ALI-006, DEC-338): every create or edit of a recipe and every food deletion writes this
 * guard with its version, so the two never commit on a stale read. Without it, a recipe created while its ingredient
 * was being deleted kept an ingredient that no longer exists.
 */
export const RECIPE_SET_GUARD = 'RECIPES';

export const recipeSetGuard = async (store: WriteStore, familyId: string): Promise<Put> => {
  const current = await store.get(familyId, 'guard', RECIPE_SET_GUARD);
  const version = current?.version ?? 0;
  return { record: { familyId, kind: 'guard', id: RECIPE_SET_GUARD, version: version + 1, data: {} }, expectedVersion: version };
};

export const listRecipes = async (store: WriteStore, familyId: string): Promise<ReadonlyArray<StoredRecord<Recipe>>> => store.list<Recipe>(familyId, 'recipe');

/**
 * Foods of the ingredients: the family's copy, else the base item. A base item deactivated later stays valid in the
 * recipes that already use it (RN-ALI-RECEITA-005); a new ingredient must be active. A base item is named in `locale`
 * (DEC-347); without one, an ingredient the recipe already has keeps the name it was recorded with.
 */
export const loadFoods = async (
  deps: Pick<RecipeDeps, 'store' | 'baseCatalog'>,
  familyId: string,
  inputs: ReadonlyArray<IngredientInput>,
  existing: ReadonlyMap<string, string>,
  locale?: Locale,
) => {
  const foods = new Map<string, IngredientFood>();
  for (const { foodId } of inputs) {
    const family = await deps.store.get<FamilyFood>(familyId, 'food', foodId);
    if (family) {
      foods.set(foodId, family.data);
      continue;
    }
    const base = await deps.baseCatalog.get(foodId);
    if (base && (base.active || existing.has(foodId))) foods.set(foodId, { ...base, name: locale ? nameIn(base, locale) : (existing.get(foodId) ?? base.name) });
  }
  return foods;
};

/** Ingredients the recipe has, with the name each was recorded with. */
export const namesOf = (recipe: Recipe): ReadonlyMap<string, string> => new Map(recipe.ingredients.map((i) => [i.foodId, i.name]));

const loadRecipe = async (deps: RecipeDeps, ref: RecipeRef): Promise<StoredRecord<Recipe>> => {
  const found = await deps.store.get<Recipe>(ref.familyId, 'recipe', ref.recipeId);
  if (!found) throw new NotFoundError('Recipe not found in the family.', 'recipe-not-found');
  return found;
};

export function recipeCommands(deps: RecipeDeps) {
  const nextId = () => deps.ids.next();
  const now = () => deps.clock.now();
  return {
    /** CMD-CreateRecipe (RF-ALI-RECEITA-003, -006, -008). */
    createRecipe: (env: CommandEnvelope, body: CreateRecipeBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const foods = await loadFoods(deps, body.familyId, body.ingredients, new Map(), body.locale);
        const recipe = newRecipe({ recipeId: nextId(), familyId: body.familyId, fields: body, foods, createdBy: member.memberId, now: now() });
        return {
          puts: [putRecipe(recipe, 0), await recipeSetGuard(deps.store, body.familyId)],
          events: [recipeEvent('RecipeCreated', { eventId: nextId(), familyId: body.familyId, recipeId: recipe.recipeId, now: now() })],
          aggregateId: recipe.recipeId,
          result: { recipeId: recipe.recipeId },
        };
      }),

    /** CMD-UpdateRecipe (RF-ALI-RECEITA-004, -008): values recomputed; menus keep their copies (RN-ALI-RECEITA-006). */
    updateRecipe: (env: CommandEnvelope, body: UpdateRecipeBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadRecipe(deps, body);
        const inputs = body.ingredients ?? found.data.ingredients;
        const foods = await loadFoods(deps, body.familyId, inputs, namesOf(found.data), body.locale);
        const recipe = updateRecipe(found.data, body, foods, now());
        return {
          puts: [putRecipe(recipe, found.version), await recipeSetGuard(deps.store, body.familyId)],
          events: [recipeEvent('RecipeUpdated', { eventId: nextId(), familyId: body.familyId, recipeId: recipe.recipeId, now: now() })],
          aggregateId: recipe.recipeId,
        };
      }),

    /** CMD-DeleteRecipe (RF-ALI-RECEITA-005): diary entries and menus keep their frozen copies. */
    deleteRecipe: (env: CommandEnvelope, body: RecipeRef): Promise<CommandOutput> =>
      run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadRecipe(deps, body);
        return {
          deletes: [{ familyId: body.familyId, kind: 'recipe', id: body.recipeId, expectedVersion: found.version }],
          events: [recipeEvent('RecipeDeleted', { eventId: nextId(), familyId: body.familyId, recipeId: body.recipeId, now: now() })],
          aggregateId: body.recipeId,
        };
      }),
  };
}

export type RecipeCommands = ReturnType<typeof recipeCommands>;

/** Recipes recomputed in the food command's own transaction: 2 items each, within DynamoDB's 100 (DEC-338). */
export const RECIPES_PER_TRANSACTION = 40;

const recomputed = async (deps: RecipeDeps, food: FamilyFood, stored: StoredRecord<Recipe>): Promise<{ put: Put; event: DomainEvent }> => {
  const others = await loadFoods(
    deps,
    food.familyId,
    stored.data.ingredients.filter((i) => i.foodId !== food.foodId),
    namesOf(stored.data),
  );
  const recipe = recomputeWithFood(stored.data, food, others, deps.clock.now());
  return { put: putRecipe(recipe, stored.version), event: recipeEvent('RecipeUpdated', { eventId: deps.ids.next(), familyId: food.familyId, recipeId: recipe.recipeId, now: deps.clock.now() }) };
};

/**
 * RN-ALI-RECEITA-005: when a food of the family changes, the recipes that use it are recomputed. The first
 * `RECIPES_PER_TRANSACTION` go in the food command's own transaction; the rest, if any, in follow-up commits right
 * after it, each read fresh (cr01 ALI-001: a food in 49 or more recipes passed the 100 items of one transaction).
 */
export async function recipesAfterFoodChange(
  deps: RecipeDeps,
  food: FamilyFood,
): Promise<{ puts: Put[]; events: DomainEvent[]; followUp?: (commit: (plan: FollowUpPlan) => Promise<void>) => Promise<void> }> {
  const using = (await listRecipes(deps.store, food.familyId)).filter((r) => usesFood(r.data, food.foodId));
  const inline = await Promise.all(using.slice(0, RECIPES_PER_TRANSACTION).map((stored) => recomputed(deps, food, stored)));
  const rest = using.slice(RECIPES_PER_TRANSACTION).map((r) => r.id);
  return {
    puts: inline.map((r) => r.put),
    events: inline.map((r) => r.event),
    ...(rest.length === 0 ? {} : { followUp: (commit) => recomputeLater(deps, food, rest, commit) }),
  };
}

const FOLLOW_UP_ATTEMPTS = 3;

async function recomputeLater(deps: RecipeDeps, food: FamilyFood, recipeIds: ReadonlyArray<string>, commit: (plan: FollowUpPlan) => Promise<void>) {
  for (let i = 0; i < recipeIds.length; i += RECIPES_PER_TRANSACTION) {
    const chunk = recipeIds.slice(i, i + RECIPES_PER_TRANSACTION);
    for (let attempt = 1; ; attempt += 1) {
      // Fresh state: a later change of the food recomputes everything again, and a deleted food has no recipes left.
      const current = await deps.store.get<FamilyFood>(food.familyId, 'food', food.foodId);
      if (!current) return;
      const stored = (await Promise.all(chunk.map((id) => deps.store.get<Recipe>(food.familyId, 'recipe', id)))).filter(
        (r): r is StoredRecord<Recipe> => r !== undefined && usesFood(r.data, food.foodId),
      );
      const parts = await Promise.all(stored.map((r) => recomputed(deps, current.data, r)));
      try {
        await commit({ puts: parts.map((p) => p.put), events: parts.map((p) => p.event) });
        break;
      } catch (error) {
        // A recipe edited meanwhile was recomputed by that edit with the current food: nothing is lost by moving on.
        if (!(error instanceof ConcurrentUpdateError)) throw error;
        if (attempt >= FOLLOW_UP_ATTEMPTS) break;
      }
    }
  }
}

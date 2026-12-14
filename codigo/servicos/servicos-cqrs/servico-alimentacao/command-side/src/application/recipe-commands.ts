// Commands of the family recipes (capability catalogo-de-receitas; contracts CMD-CreateRecipe, -UpdateRecipe,
// -DeleteRecipe). Only adults create, edit and delete (RN-ALI-RECEITA-001); menus keep their copies (RN-ALI-RECEITA-006).

import type { CommandOutput } from '@mfp/service-kit';
import { NotFoundError } from '@mfp/service-kit/errors';
import { event } from '../domain/events.ts';
import type { BaseFood, FamilyFood } from '../domain/food.ts';
import { newRecipe, recomputeWithFood, updateRecipe, usesFood, type IngredientFood, type IngredientInput, type Recipe, type RecipeChanges, type RecipeFields } from '../domain/recipe.ts';
import type { BaseCatalog, Put, StoredRecord, WriteStore } from '../ports/write-store.ts';
import type { DomainEvent } from '../domain/events.ts';
import { adultMember, run, type CommandEnvelope, type RunDeps } from './run.ts';

export interface RecipeDeps extends RunDeps {
  readonly baseCatalog: BaseCatalog<BaseFood>;
}

export interface CreateRecipeBody extends RecipeFields {
  readonly familyId: string;
}

export interface UpdateRecipeBody extends RecipeChanges {
  readonly familyId: string;
  readonly recipeId: string;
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

export const listRecipes = async (store: WriteStore, familyId: string): Promise<ReadonlyArray<StoredRecord<Recipe>>> => store.list<Recipe>(familyId, 'recipe');

/**
 * Foods of the ingredients: the family's copy, else the base item. A base item deactivated later stays valid in the
 * recipes that already use it (RN-ALI-RECEITA-005); a new ingredient must be active.
 */
const loadFoods = async (deps: RecipeDeps, familyId: string, inputs: ReadonlyArray<IngredientInput>, existing: ReadonlySet<string>) => {
  const foods = new Map<string, IngredientFood>();
  for (const { foodId } of inputs) {
    const family = await deps.store.get<FamilyFood>(familyId, 'food', foodId);
    if (family) {
      foods.set(foodId, family.data);
      continue;
    }
    const base = await deps.baseCatalog.get(foodId);
    if (base && (base.active || existing.has(foodId))) foods.set(foodId, base);
  }
  return foods;
};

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
        const foods = await loadFoods(deps, body.familyId, body.ingredients, new Set());
        const recipe = newRecipe({ recipeId: nextId(), familyId: body.familyId, fields: body, foods, createdBy: member.memberId, now: now() });
        return {
          puts: [putRecipe(recipe, 0)],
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
        const foods = await loadFoods(deps, body.familyId, inputs, new Set(found.data.ingredients.map((i) => i.foodId)));
        const recipe = updateRecipe(found.data, body, foods, now());
        return {
          puts: [putRecipe(recipe, found.version)],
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

/**
 * RN-ALI-RECEITA-005: when a food of the family changes, the recipes that use it are recomputed in the same
 * transaction. Returns the puts and events to add to the food command's plan.
 */
export async function recipesAfterFoodChange(deps: RecipeDeps, food: FamilyFood): Promise<{ puts: Put[]; events: DomainEvent[] }> {
  const using = (await listRecipes(deps.store, food.familyId)).filter((r) => usesFood(r.data, food.foodId));
  const puts: Put[] = [];
  const events: DomainEvent[] = [];
  for (const stored of using) {
    const others = await loadFoods(
      deps,
      food.familyId,
      stored.data.ingredients.filter((i) => i.foodId !== food.foodId),
      new Set(stored.data.ingredients.map((i) => i.foodId)),
    );
    const recipe = recomputeWithFood(stored.data, food, others, deps.clock.now());
    puts.push(putRecipe(recipe, stored.version));
    events.push(recipeEvent('RecipeUpdated', { eventId: deps.ids.next(), familyId: food.familyId, recipeId: recipe.recipeId, now: deps.clock.now() }));
  }
  return { puts, events };
}

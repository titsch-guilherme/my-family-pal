// Commands of the family recipes (capability catalogo-de-receitas; contracts CMD-CreateRecipe, -UpdateRecipe,
// -DeleteRecipe, -AddRecipeToFamily). Only adults create, edit and delete (RN-ALI-RECEITA-001); menus keep their copies (RN-ALI-RECEITA-006).

import type { CommandOutput } from '@mfp/service-kit';
import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import { event } from '../domain/events.ts';
import { nameIn, type BaseFood, type FamilyFood, type Locale } from '../domain/food.ts';
import { newRecipe, updateRecipe, type BaseRecipe, type IngredientFood, type IngredientInput, type Recipe, type RecipeChanges, type RecipeFields } from '../domain/recipe.ts';
import type { BaseCatalog, BaseRecipes, Put, StoredRecord, WriteStore } from '../ports/write-store.ts';
import type { DomainEvent } from '../domain/events.ts';
import { adultMember, run, type CommandEnvelope, type RunDeps } from './run.ts';

export interface RecipeDeps extends RunDeps {
  readonly baseCatalog: BaseCatalog<BaseFood>;
}

export interface AppRecipeDeps extends RecipeDeps {
  readonly baseRecipes: BaseRecipes<BaseRecipe>;
}

export interface AddRecipeToFamilyBody {
  readonly familyId: string;
  readonly baseRecipeId: string;
  /** Language of the copy's names (DEC-347). */
  readonly locale?: Locale;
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
 * The family's recipe set (cr01 ALI-006, DEC-338): every create or edit of a recipe or composite food and every food deletion writes this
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
 * (DEC-347); without one, an ingredient of `existing` (id to name) keeps the name it was recorded with. `known` are
 * foods just changed, not stored yet.
 */
export const loadFoods = async (
  deps: Pick<RecipeDeps, 'store' | 'baseCatalog'>,
  familyId: string,
  inputs: ReadonlyArray<Pick<IngredientInput, 'foodId'>>,
  existing: ReadonlyMap<string, string>,
  { locale, known }: { readonly locale?: Locale | undefined; readonly known?: ReadonlyMap<string, IngredientFood> } = {},
) => {
  const foods = new Map<string, IngredientFood>();
  for (const { foodId } of inputs) {
    const changed = known?.get(foodId);
    if (changed) {
      foods.set(foodId, changed);
      continue;
    }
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

/** Ingredients a recipe or composite food has, with the name each was recorded with. */
export const namesOf = (ingredients: Recipe['ingredients']): ReadonlyMap<string, string> => new Map(ingredients.map((i) => [i.foodId, i.name]));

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
        const foods = await loadFoods(deps, body.familyId, body.ingredients, new Map(), { locale: body.locale });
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
        const foods = await loadFoods(deps, body.familyId, inputs, namesOf(found.data.ingredients), { locale: body.locale });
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

/** Command of the app recipes: apart from the family's own, which the operators also use. */
export function appRecipeCommands(deps: AppRecipeDeps) {
  const nextId = () => deps.ids.next();
  const now = () => deps.clock.now();
  return {
    /**
     * CMD-AddRecipeToFamily (RF-ALI-RECEITA-010, RN-ALI-RECEITA-012): the copy is a family recipe like any other, and
     * keeps which app recipe it came from. One copy at a time: deleting it lets the family add the recipe again.
     */
    addRecipeToFamily: (env: CommandEnvelope, body: AddRecipeToFamilyBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const base = await deps.baseRecipes.get(body.baseRecipeId);
        if (!base?.active) throw new NotFoundError('App recipe not found.', 'base-recipe-not-found');
        // The guard is read before the list, so of two members adding it at once only one commits.
        const guard = await recipeSetGuard(deps.store, body.familyId);
        const recipes = await listRecipes(deps.store, body.familyId);
        if (recipes.some((r) => r.data.fromBaseRecipeId === base.recipeId)) throw new ConflictError('This app recipe is already in the family.', 'already-in-family');
        // The app recipe keeps a food deactivated later, as a recipe already in the family does (RN-ALI-RECEITA-005).
        const ingredientNames = new Map(base.ingredients.map((i) => [i.foodId, i.foodId]));
        const foods = await loadFoods(deps, body.familyId, base.ingredients, ingredientNames, { locale: body.locale ?? 'en-US' });
        const name = (body.locale === 'pt-BR' ? base.names?.['pt-BR'] : undefined) ?? base.name;
        const recipe = newRecipe({
          recipeId: nextId(),
          familyId: body.familyId,
          fields: { name, servings: base.servings, meals: base.meals, ingredients: base.ingredients },
          foods,
          fromBaseRecipeId: base.recipeId,
          createdBy: member.memberId,
          now: now(),
        });
        return {
          puts: [putRecipe(recipe, 0), guard],
          events: [recipeEvent('RecipeCreated', { eventId: nextId(), familyId: body.familyId, recipeId: recipe.recipeId, now: now() })],
          aggregateId: recipe.recipeId,
          result: { recipeId: recipe.recipeId },
        };
      }),
  };
}

export type RecipeCommands = ReturnType<typeof recipeCommands> & ReturnType<typeof appRecipeCommands>;

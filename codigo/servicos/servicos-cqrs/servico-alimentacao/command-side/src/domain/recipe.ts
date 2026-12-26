// Recipes of the family (capability catalogo-de-receitas, RF-ALI-RECEITA-*; RN-ALI-RECEITA-001 to -010).
// Pure rules: each ingredient is a food in one of its measures, kept in grams or milliliters; calories and macros
// are derived from the ingredients, never typed (RN-ALI-RECEITA-004). The recipe record keeps what the diary needs
// to copy one serving (RecipeSnapshot) and what QRY-GetRecipe shows.

import { DomainError } from '@mfp/service-kit/errors';
import { MEALS, computeFromBasis, foodBasis, type Meal, type RecipeSnapshot } from './diary.ts';
import type { Composition } from './composite.ts';
import { round1, round2, type FoodValues, type Macros } from './food.ts';

export const RECIPE_NAME_MAX = 80;
export const SERVINGS_MAX = 50;
export const PREP_MAX = 600;
export const INSTRUCTIONS_MAX = 4000;
export const INGREDIENTS_MAX = 60;
export const INGREDIENT_QUANTITY_MAX = 10000;

export interface IngredientInput {
  readonly foodId: string;
  readonly measureId: string;
  readonly quantity: number;
  /**
   * The menu may change its amount to reach each member's target (RN-ALI-RECEITA-014). Missing in an edit: the recipe
   * keeps the mark it had, so an app that does not know it yet does not clear it (DEC-1700).
   */
  readonly flexible?: boolean | undefined;
}

/** Ingredient as stored: the input plus the values of the whole quantity, computed from the food. */
export interface Ingredient extends IngredientInput {
  /** Only when marked; an ingredient without calories never is. */
  readonly flexible?: true;
  readonly name: string;
  readonly measureName: string;
  readonly baseAmount: number;
  readonly baseUnit: 'g' | 'mL';
  readonly values: Macros;
  readonly nutrients: Readonly<Record<string, number>>;
  /** Allergens of the food, for the warning that names the ingredient (RF-ALI-RESTRICAO-005 C02). */
  readonly allergens: ReadonlyArray<string>;
}

export interface Recipe extends RecipeSnapshot {
  readonly familyId: string;
  readonly servings: number;
  readonly meals: ReadonlyArray<Meal>;
  readonly ingredients: ReadonlyArray<Ingredient>;
  /** Nutrients that some ingredient does not inform: the serving's sum is partial (RN-ALI-RECEITA-010). */
  readonly partialNutrients: ReadonlyArray<string>;
  readonly instructions: string | null;
  readonly prepMinutes: number | null;
  /** Only in a copy of an app recipe: which one it came from (RN-ALI-RECEITA-012). */
  readonly fromBaseRecipeId?: string;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

/** Recipe of the app (operators only; RN-ALI-RECEITA-011): the families read it and copy it. */
export interface BaseRecipe {
  readonly recipeId: string;
  /** The en-US name; `names` has the pt-BR one. */
  readonly name: string;
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
  readonly servings: number;
  readonly meals: ReadonlyArray<Meal>;
  readonly ingredients: ReadonlyArray<IngredientInput>;
  readonly active: boolean;
}

export interface RecipeFields {
  readonly name: string;
  readonly servings: number;
  readonly meals: ReadonlyArray<string>;
  readonly ingredients: ReadonlyArray<IngredientInput>;
  readonly instructions?: string | null | undefined;
  readonly prepMinutes?: number | null | undefined;
}

export type RecipeChanges = Partial<RecipeFields>;

/** A food as the recipe reads it (family copy, composite included, or base item). */
export type IngredientFood = FoodValues & { readonly foodId: string; readonly composition?: Composition };

const fail = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

const checkName = (name: string): string => {
  const trimmed = name.trim();
  if (trimmed.length === 0 || trimmed.length > RECIPE_NAME_MAX) fail('invalid-name', `The name has 1 to ${RECIPE_NAME_MAX} characters.`);
  return trimmed;
};

/** 1 to 50 servings, for a recipe and for a composite food (RN-ALI-RECEITA-002, RN-ALI-ALIMENTO-023). */
export const checkServings = (servings: number): number => {
  if (!Number.isInteger(servings) || servings < 1 || servings > SERVINGS_MAX) fail('invalid-servings', `The ingredients make 1 to ${SERVINGS_MAX} servings.`);
  return servings;
};

/** RN-ALI-RECEITA-002: at least one meal; kept in the day's order. */
const checkMeals = (meals: ReadonlyArray<string>): Meal[] => {
  if (meals.length === 0) fail('meal-required', 'Mark at least one meal.');
  if (meals.some((m) => !(MEALS as readonly string[]).includes(m))) fail('invalid-meal', 'Unknown meal.');
  return MEALS.filter((m) => meals.includes(m));
};

const checkPrep = (minutes: number | null | undefined): number | null => {
  if (minutes === undefined || minutes === null) return null;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > PREP_MAX) fail('invalid-prep-time', `The preparation time goes from 1 to ${PREP_MAX} minutes.`);
  return minutes;
};

const checkInstructions = (text: string | null | undefined): string | null => {
  const trimmed = text?.trim() ?? '';
  if (trimmed.length > INSTRUCTIONS_MAX) fail('invalid-instructions', `The method has up to ${INSTRUCTIONS_MAX} characters.`);
  return trimmed.length === 0 ? null : trimmed;
};

/** RN-ALI-RECEITA-003: 1 to 60 ingredients, quantity above 0, the same food only once. */
const checkIngredientInputs = (inputs: ReadonlyArray<IngredientInput>): void => {
  if (inputs.length === 0) fail('ingredient-required', 'Add at least one ingredient.');
  if (inputs.length > INGREDIENTS_MAX) fail('invalid-ingredients', `A recipe has up to ${INGREDIENTS_MAX} ingredients.`);
  const seen = new Set<string>();
  for (const input of inputs) {
    if (seen.has(input.foodId)) fail('duplicate-ingredient', 'The same food appears only once in a recipe.');
    seen.add(input.foodId);
    if (!(input.quantity > 0) || input.quantity > INGREDIENT_QUANTITY_MAX) fail('invalid-quantity', `The quantity goes from more than 0 to ${INGREDIENT_QUANTITY_MAX}.`);
  }
};

/** RN-ALI-RECEITA-003, RF-ALI-RECEITA-008: the food in one of its measures, converted to g or mL. */
export function ingredientOf(food: IngredientFood, input: IngredientInput): Ingredient {
  const computed = computeFromBasis(foodBasis(food), input.measureId, round2(input.quantity));
  return {
    foodId: food.foodId,
    measureId: computed.measureId,
    quantity: round2(input.quantity),
    name: food.name,
    measureName: computed.measureName,
    baseAmount: computed.baseAmount as number,
    baseUnit: computed.baseUnit as 'g' | 'mL',
    values: computed.values,
    nutrients: computed.nutrients,
    allergens: [...food.allergens],
    ...(input.flexible && food.per100.kcal > 0 ? { flexible: true } : {}),
  };
}

const sum = (list: ReadonlyArray<Macros>): Macros =>
  list.reduce((acc, m) => ({ kcal: acc.kcal + m.kcal, proteinG: acc.proteinG + m.proteinG, carbsG: acc.carbsG + m.carbsG, fatG: acc.fatG + m.fatG }), {
    kcal: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
  });

const nutrientIdsOf = (ingredients: ReadonlyArray<Ingredient>) => [...new Set(ingredients.flatMap((i) => Object.keys(i.nutrients)))].sort();

/** Nutrients that some ingredient informs and another does not, or that are already partial in a composite one (RN-ALI-RECEITA-010). */
export const partialNutrientsOf = (ingredients: ReadonlyArray<Ingredient>, foods: ReadonlyMap<string, IngredientFood>): string[] =>
  nutrientIdsOf(ingredients).filter((id) => ingredients.some((i) => i.nutrients[id] === undefined || foods.get(i.foodId)?.composition?.partialNutrients.includes(id)));

/**
 * RN-ALI-RECEITA-004, -010: the sum of the ingredients divided by the servings. Nutrients: the sum of what the
 * ingredients inform, marked partial when some ingredient does not inform it.
 */
export function perServingOf(ingredients: ReadonlyArray<Ingredient>, servings: number) {
  const total = sum(ingredients.map((i) => i.values));
  const perServing: Macros = {
    kcal: round1(total.kcal / servings),
    proteinG: round1(total.proteinG / servings),
    carbsG: round1(total.carbsG / servings),
    fatG: round1(total.fatG / servings),
  };
  const ids = nutrientIdsOf(ingredients);
  const nutrientsPerServing = Object.fromEntries(ids.map((id) => [id, round2(ingredients.reduce((acc, i) => acc + (i.nutrients[id] ?? 0), 0) / servings)]));
  return { perServing, nutrientsPerServing };
}

const derived = (ingredients: ReadonlyArray<Ingredient>, servings: number, foods: ReadonlyMap<string, IngredientFood>) => ({
  ...perServingOf(ingredients, servings),
  partialNutrients: partialNutrientsOf(ingredients, foods),
  // The recipe carries the allergens and diets of its foods, for the diary and menu warnings (RN-ALI-RESTRICAO-*).
  allergens: [...new Set(ingredients.flatMap((i) => foods.get(i.foodId)?.allergens ?? []))].sort(),
  notForDiets: [...new Set(ingredients.flatMap((i) => foods.get(i.foodId)?.notForDiets ?? []))].sort(),
});

export const buildIngredients = (inputs: ReadonlyArray<IngredientInput>, foods: ReadonlyMap<string, IngredientFood>, automatic = false): Ingredient[] => {
  // A recomputation the service does on its own (RN-ALI-RECEITA-005) keeps what the recipe already had: a measure that
  // left the food becomes its grams or milliliters, which may pass the limit typed by a person (DEC-338, cr01 ALI-007).
  if (!automatic) checkIngredientInputs(inputs);
  return inputs.map((input) => {
    const food = foods.get(input.foodId);
    if (!food) return fail('food-not-found', 'An ingredient is not in the catalogs.');
    return ingredientOf(food, input);
  });
};

export function newRecipe(input: {
  readonly recipeId: string;
  readonly familyId: string;
  readonly fields: RecipeFields;
  readonly foods: ReadonlyMap<string, IngredientFood>;
  readonly fromBaseRecipeId?: string;
  readonly createdBy: string;
  readonly now: Date;
}): Recipe {
  const { fields } = input;
  const servings = checkServings(fields.servings);
  const ingredients = buildIngredients(fields.ingredients, input.foods);
  return {
    recipeId: input.recipeId,
    familyId: input.familyId,
    name: checkName(fields.name),
    servings,
    meals: checkMeals(fields.meals),
    ingredients,
    ...derived(ingredients, servings, input.foods),
    instructions: checkInstructions(fields.instructions),
    prepMinutes: checkPrep(fields.prepMinutes),
    ...(input.fromBaseRecipeId ? { fromBaseRecipeId: input.fromBaseRecipeId } : {}),
    createdBy: input.createdBy,
    createdAt: input.now.toISOString(),
    updatedAt: input.now.toISOString(),
    version: 1,
  };
}

/**
 * RF-ALI-RECEITA-004: changes what was sent and recomputes the values from the current foods (RN-ALI-RECEITA-005).
 * `foods` holds the food of every ingredient of the result.
 */
export function updateRecipe(recipe: Recipe, changes: RecipeChanges, foods: ReadonlyMap<string, IngredientFood>, now: Date, automatic = false): Recipe {
  const servings = changes.servings === undefined ? recipe.servings : checkServings(changes.servings);
  const marked = new Set(recipe.ingredients.filter((i) => i.flexible).map((i) => i.foodId));
  const inputs = (changes.ingredients ?? recipe.ingredients).map(({ foodId, measureId, quantity, flexible = marked.has(foodId) }) => ({ foodId, measureId, quantity, flexible }));
  const ingredients = buildIngredients(inputs, foods, automatic);
  return {
    ...recipe,
    name: changes.name === undefined ? recipe.name : checkName(changes.name),
    servings,
    meals: changes.meals === undefined ? recipe.meals : checkMeals(changes.meals),
    ingredients,
    ...derived(ingredients, servings, foods),
    instructions: changes.instructions === undefined ? recipe.instructions : checkInstructions(changes.instructions),
    prepMinutes: changes.prepMinutes === undefined ? recipe.prepMinutes : checkPrep(changes.prepMinutes),
    updatedAt: now.toISOString(),
    version: recipe.version + 1,
  };
}

/** The ingredients as they were typed; a measure the food no longer has keeps the amount it stood for, in grams or milliliters. */
export const inputsWithMeasures = (ingredients: ReadonlyArray<Ingredient>, foods: ReadonlyMap<string, IngredientFood>): IngredientInput[] =>
  ingredients.map(({ foodId, measureId, quantity, baseAmount, baseUnit }) => {
    const food = foods.get(foodId);
    return !food || foodBasis(food).measures.some((m) => m.measureId === measureId)
      ? { foodId, measureId, quantity }
      : { foodId, measureId: baseUnit === 'mL' ? 'milliliter' : 'gram', quantity: baseAmount };
  });

/** RN-ALI-RECEITA-005: a food of the family changed; the recipes that use it are recomputed with the current foods. */
export const recomputeRecipe = (recipe: Recipe, foods: ReadonlyMap<string, IngredientFood>, now: Date): Recipe =>
  updateRecipe(recipe, { ingredients: inputsWithMeasures(recipe.ingredients, foods) }, foods, now, true);

export const usesFood = (made: Pick<Recipe, 'ingredients'>, foodId: string) => made.ingredients.some((i) => i.foodId === foodId);

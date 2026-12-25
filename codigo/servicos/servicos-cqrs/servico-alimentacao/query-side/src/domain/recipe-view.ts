// Recipes as QRY-GetRecipe and QRY-SearchRecipes show them (RF-ALI-RECEITA-001, -002, -006, -009). The record is the
// command side's copy (values already derived from the ingredients, RN-ALI-RECEITA-004); here only the shape changes.

import type { Macros } from './food-view.ts';
import { normalize, searchText } from './food-view.ts';
import { authorOf } from './team.ts';

export type Meal = 'breakfast' | 'lunch' | 'afternoon_snack' | 'dinner' | 'late_snack';

export interface RecipeRecord {
  readonly recipeId: string;
  readonly familyId: string;
  readonly name: string;
  readonly servings: number;
  readonly meals: ReadonlyArray<Meal>;
  readonly ingredients: ReadonlyArray<{
    readonly foodId: string;
    readonly measureId: string;
    readonly quantity: number;
    readonly name: string;
    readonly measureName: string;
    readonly baseAmount: number;
    readonly baseUnit: 'g' | 'mL';
    readonly values: Macros;
    readonly nutrients: Readonly<Record<string, number>>;
    readonly allergens?: ReadonlyArray<string>;
    readonly flexible?: boolean;
  }>;
  readonly perServing: Macros;
  readonly nutrientsPerServing: Readonly<Record<string, number>>;
  readonly partialNutrients: ReadonlyArray<string>;
  readonly instructions: string | null;
  readonly prepMinutes: number | null;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly createdBy: string;
  /** Only in a copy of an app recipe: which one it came from (RN-ALI-RECEITA-012). */
  readonly fromBaseRecipeId?: string;
}

/**
 * QRY-GetRecipe. Each ingredient shows the recipe's quantity and the values of that whole quantity (the screen
 * divides by the servings for "por porção", RN-ALI-RECEITA-010); `measureId` lets the edit form keep the measure.
 */
/** The ingredients of a recipe or of a composite food, as the app shows and edits them. */
export const ingredientLines = (ingredients: RecipeRecord['ingredients']) =>
  ingredients.map((i) => ({
    foodId: i.foodId,
    measureId: i.measureId,
    name: i.name,
    measureName: i.measureName,
    quantity: i.quantity,
    values: i.values,
    baseAmount: i.baseAmount,
    baseUnit: i.baseUnit,
    allergens: [...(i.allergens ?? [])],
  }));

export const recipeDetail = (r: RecipeRecord) => ({
  recipeId: r.recipeId,
  name: r.name,
  servings: r.servings,
  meals: [...r.meals],
  ingredients: ingredientLines(r.ingredients).map((line, n) => ({ ...line, flexible: r.ingredients[n]!.flexible ?? false })),
  perServing: r.perServing,
  nutrientsPerServing: r.nutrientsPerServing,
  partialNutrients: [...r.partialNutrients],
  ...(r.instructions ? { instructions: r.instructions } : {}),
  ...(r.prepMinutes ? { prepMinutes: r.prepMinutes } : {}),
  allergens: [...r.allergens],
  notForDiets: [...r.notForDiets],
  createdBy: authorOf(r.createdBy),
});

export const recipeItem = (r: RecipeRecord) => ({
  recipeId: r.recipeId,
  name: r.name,
  perServing: r.perServing,
  servings: r.servings,
  meals: [...r.meals],
  ...(r.prepMinutes ? { prepMinutes: r.prepMinutes } : {}),
  allergens: [...r.allergens],
});

/** RN-ALI-RECEITA-008: by name, ignoring case and accents; no meal means every meal. */
export const recipeMatches = (r: RecipeRecord, needle: string, meal: Meal | undefined) =>
  (needle === '' || searchText(r.name).includes(needle)) && (meal === undefined || r.meals.includes(meal));

export const byRecipeName = (a: RecipeRecord, b: RecipeRecord) => normalize(a.name).localeCompare(normalize(b.name), 'pt-BR');

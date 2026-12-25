// Recipes of the app as QRY-SearchBaseRecipes and QRY-GetBaseRecipe show them (RF-ALI-RECEITA-010, RN-ALI-RECEITA-011):
// the values are computed from the base foods, as in a family recipe (RN-ALI-RECEITA-004). The address of the original
// recipe is internal data and is not even part of this view.

import { nameIn, normalize, scale, searchText, type BaseFoodView, type Locale, type Macros } from './food-view.ts';
import type { Meal } from './recipe-view.ts';

export interface BaseRecipeView {
  readonly recipeId: string;
  readonly name: string;
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
  readonly servings: number;
  readonly meals: ReadonlyArray<Meal>;
  /** In grams or milliliters, the unit of each food. */
  readonly ingredients: ReadonlyArray<{ readonly foodId: string; readonly measureId: 'gram' | 'milliliter'; readonly quantity: number }>;
  readonly active: boolean;
}

export type BaseFoods = ReadonlyMap<string, BaseFoodView>;

const round1 = (n: number) => Math.round(n * 10) / 10;

export const baseRecipeName = (r: BaseRecipeView, locale: Locale | undefined) => (locale === 'pt-BR' ? r.names?.['pt-BR'] : undefined) ?? r.name;

export const foodsOf = (recipes: ReadonlyArray<BaseRecipeView>) => [...new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.foodId)))];

/** A recipe whose food is not in the catalog has no values to show, so it is left out. */
export const hasFoods = (r: BaseRecipeView, foods: BaseFoods) => r.ingredients.every((i) => foods.has(i.foodId));

export const baseRecipeMatches = (r: BaseRecipeView, needle: string, meal: Meal | undefined, locale: Locale | undefined) =>
  (needle === '' || searchText(baseRecipeName(r, locale)).includes(needle)) && (meal === undefined || r.meals.includes(meal));

export const byBaseRecipeName = (locale: Locale | undefined) => (a: BaseRecipeView, b: BaseRecipeView) =>
  normalize(baseRecipeName(a, locale)).localeCompare(normalize(baseRecipeName(b, locale)), 'pt-BR');

const ingredientsOf = (r: BaseRecipeView, foods: BaseFoods, locale: Locale | undefined) =>
  r.ingredients.map(({ foodId, measureId, quantity }) => {
    const food = foods.get(foodId)!;
    return {
      foodId,
      measureId,
      name: nameIn(food, locale),
      measureName: measureId,
      quantity,
      values: scale(food.per100, quantity),
      baseAmount: quantity,
      baseUnit: measureId === 'milliliter' ? ('mL' as const) : ('g' as const),
      allergens: [...food.allergens],
    };
  });

const perServing = (values: ReadonlyArray<Macros>, servings: number): Macros => {
  const of = (key: keyof Macros) => round1(values.reduce((sum, v) => sum + v[key], 0) / servings);
  return { kcal: of('kcal'), proteinG: of('proteinG'), carbsG: of('carbsG'), fatG: of('fatG') };
};

export const baseRecipeDetail = (r: BaseRecipeView, foods: BaseFoods, locale: Locale | undefined, familyRecipeId: string | null) => {
  const ingredients = ingredientsOf(r, foods, locale);
  return {
    baseRecipeId: r.recipeId,
    name: baseRecipeName(r, locale),
    servings: r.servings,
    meals: [...r.meals],
    ingredients,
    perServing: perServing(ingredients.map((i) => i.values), r.servings),
    allergens: [...new Set(ingredients.flatMap((i) => i.allergens))].sort(),
    familyRecipeId,
  };
};

export const baseRecipeItem = (r: BaseRecipeView, foods: BaseFoods, locale: Locale | undefined, familyRecipeId: string | null) => {
  const { ingredients: _, ...item } = baseRecipeDetail(r, foods, locale, familyRecipeId);
  return item;
};

// The ingredients of a dish on its way to the diary, or already there (RN-ALI-DIARIO-021, -022): how much of each one
// the member ate and what that is worth. It only adds up; the service calculates again when the entry is saved
// (ADR-0092).

import type { FoodDetail, FoodIngredient, Macros } from './food.ts';
import { UNIVERSAL_MEASURES } from './reference-names.generated.ts';

/** The food's own measure the recipe uses ("grande", "fatia"): the amount is told in it. */
export interface IngredientMeasure {
  readonly measureId: string;
  readonly measureName: string;
  readonly baseAmount: number;
}

export interface DishIngredient {
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly measure?: IngredientMeasure;
  readonly flexible: boolean;
  /** What the recipe takes for this portion, in g or mL: the mark of the bar. */
  readonly recipeAmount: number;
  /** What was eaten; 0 when it was taken out. */
  readonly amount: number;
  /** Calories and macros of `recipeAmount`. */
  readonly recipeValues: Macros;
}

/** `portion` is what the ingredients are for: the servings of a recipe, or the g or mL of a composite food. */
export interface Dish {
  readonly portion: number;
  readonly ingredients: readonly DishIngredient[];
}

export interface IngredientAmount {
  readonly foodId: string;
  readonly amount: number;
}

const cents = (n: number) => Math.round(n * 100) / 100;
const times = (m: Macros, k: number): Macros => ({ kcal: m.kcal * k, proteinG: m.proteinG * k, carbsG: m.carbsG * k, fatG: m.fatG * k });

/** Measures of the kitchen have no whole piece to count: the amount stays in g or mL, as in the service. */
const KITCHEN = /x[ií]cara|colher|concha|escumadeira|cup|spoon|ladle/i;
const ownMeasure = (i: FoodIngredient): { measure?: IngredientMeasure } =>
  UNIVERSAL_MEASURES.some((m) => m.id === i.measureId) || i.measureName === 'serving' || KITCHEN.test(i.measureName)
    ? {}
    : { measure: { measureId: i.measureId, measureName: i.measureName, baseAmount: i.baseAmount / i.quantity } };

const oneServing = (ingredients: readonly (FoodIngredient & { readonly flexible?: boolean })[], servings: number): DishIngredient[] =>
  ingredients.map((i) => ({
    foodId: i.foodId,
    name: i.name,
    unit: i.baseUnit,
    ...ownMeasure(i),
    flexible: i.flexible ?? false,
    recipeAmount: i.baseAmount / servings,
    amount: i.baseAmount / servings,
    recipeValues: times(i.values, 1 / servings),
  }));

/** One serving of a recipe; null without its ingredients (the search does not bring them). */
export const dishOfRecipe = (recipe: { readonly servings?: number; readonly ingredients?: readonly (FoodIngredient & { readonly flexible?: boolean })[] }): Dish | null =>
  recipe.ingredients?.length && recipe.servings ? { portion: 1, ingredients: oneServing(recipe.ingredients, recipe.servings) } : null;

/** One serving of a composite food; null in a simple one. */
export const dishOfFood = (food: Pick<FoodDetail, 'composition'>): Dish | null =>
  food.composition?.ingredients.length ? { portion: food.composition.servingAmount, ingredients: oneServing(food.composition.ingredients, food.composition.servings) } : null;

/** Another portion multiplies every ingredient, the changed ones too; what was taken out stays out. */
export function dishAt(dish: Dish, portion: number): Dish {
  if (portion === dish.portion) return dish;
  const k = portion / dish.portion;
  return { portion, ingredients: dish.ingredients.map((i) => ({ ...i, recipeAmount: i.recipeAmount * k, amount: i.amount * k, recipeValues: times(i.recipeValues, k) })) };
}

/** A pinch may round to 0 g in the recipe: it counts as it is there. */
export const isEaten = (i: Pick<DishIngredient, 'amount' | 'recipeAmount'>) => i.amount > 0 || i.recipeAmount === 0;

export const valuesOf = (i: DishIngredient): Macros => (i.recipeAmount > 0 ? times(i.recipeValues, i.amount / i.recipeAmount) : i.recipeValues);

export const dishValues = (dish: Dish): Macros =>
  dish.ingredients.map(valuesOf).reduce((a, b) => ({ kcal: a.kcal + b.kcal, proteinG: a.proteinG + b.proteinG, carbsG: a.carbsG + b.carbsG, fatG: a.fatG + b.fatG }), { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });

/** The dish with these amounts, or null when nothing would be left in it (RN-ALI-DIARIO-022). */
export function withAmounts(dish: Dish, amounts: readonly IngredientAmount[]): Dish | null {
  const ingredients = dish.ingredients.map((i) => ({ ...i, amount: amounts.find((a) => a.foodId === i.foodId)?.amount ?? i.amount }));
  return ingredients.some(isEaten) ? { ...dish, ingredients } : null;
}

export const isChanged = (i: DishIngredient) => cents(i.amount) !== cents(i.recipeAmount);

/** "Voltar à receita": the ingredients that are not flexible, each back to the recipe's amount. */
export const backToRecipe = (dish: Dish): Dish => ({ ...dish, ingredients: dish.ingredients.map((i) => (i.flexible ? i : { ...i, amount: i.recipeAmount })) });

/** What to send: the ingredients that differ from what the service would record on its own, which is `start` at this portion. */
export function changedAmounts(dish: Dish, start: Dish): IngredientAmount[] {
  const before = dishAt(start, dish.portion).ingredients;
  return dish.ingredients.flatMap((i, n) => (cents(i.amount) === cents(before[n]!.amount) ? [] : [{ foodId: i.foodId, amount: cents(i.amount) }]));
}

/** 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure (RN-ALI-DIARIO-022). */
export function ingredientBar({ recipeAmount, measure }: Pick<DishIngredient, 'recipeAmount' | 'measure'>) {
  const step = measure ? measure.baseAmount / 4 : 5;
  return { min: 0, max: Math.max(1, Math.ceil((recipeAmount * 3) / step - 1e-6)) * step, step, mark: cents(recipeAmount) };
}

const SHOWN = 4;

/** RN-ALI-DIARIO-021: the ones eaten, most calories first; the first `shown` are the 4 with most, always with the flexible ones. */
export function listedIngredients(all: readonly DishIngredient[]): { readonly list: readonly DishIngredient[]; readonly shown: number } {
  const byKcal = all.filter(isEaten).sort((a, b) => valuesOf(b).kcal - valuesOf(a).kcal);
  if (byKcal.length <= SHOWN) return { list: byKcal, shown: byKcal.length };
  const room = Math.max(0, SHOWN - byKcal.filter((i) => i.flexible).length);
  const others = byKcal.filter((i) => !i.flexible).slice(0, room);
  const first = byKcal.filter((i) => i.flexible || others.includes(i));
  return { list: [...first, ...byKcal.filter((i) => !first.includes(i))], shown: first.length };
}

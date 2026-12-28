// "Ajustar refeição" with the bars (RF-ALI-CARDAPIO-015, RN-ALI-CARDAPIO-020): what each member eats of the dish and what
// that does to the day. It only adds up; the service calculates again when it is saved (ADR-0092).

import { SERVING_MAX, SERVING_MIN, servingOf, type FlexibleIngredient, type Macros, type MenuMeal } from './menu.ts';

/** What one member eats of the dish: the serving and the g or mL of each flexible ingredient, by `foodId`. */
export interface Portion {
  readonly servings: number;
  readonly amounts: Readonly<Record<string, number>>;
}

export interface BarScale {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly mark: number;
}

const NONE: Macros = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
const combine = (a: Macros, b: Macros, factor = 1): Macros => ({ kcal: a.kcal + b.kcal * factor, proteinG: a.proteinG + b.proteinG * factor, carbsG: a.carbsG + b.carbsG * factor, fatG: a.fatG + b.fatG * factor });
/** The service stores amounts with two decimals. */
const cents = (n: number) => Math.round(n * 100) / 100;

export const portionOf = (meal: MenuMeal, memberId: string): Portion => {
  const servings = servingOf(meal, memberId);
  return {
    servings,
    amounts: Object.fromEntries((meal.flexibleIngredients ?? []).map((i) => [i.foodId, i.members.find((m) => m.memberId === memberId)?.amount ?? cents(i.amountPerServing * servings)])),
  };
};

/** What the amount of an ingredient is worth; null in a menu from before the values were kept. */
export function ingredientValues(meal: MenuMeal, foodId: string, amount: number): Macros | null {
  const ingredient = meal.ingredients?.find((i) => i.foodId === foodId);
  return ingredient && ingredient.amountPerServing > 0 ? combine(NONE, ingredient.values, amount / ingredient.amountPerServing) : null;
}

/** The recipe's values for the serving, plus what each flexible ingredient has more or less than the recipe gives. */
export function valuesOf(meal: MenuMeal, portion: Portion): Macros {
  return (meal.flexibleIngredients ?? []).reduce((sum, i) => {
    const extra = ingredientValues(meal, i.foodId, (portion.amounts[i.foodId] ?? 0) - i.amountPerServing * portion.servings);
    return extra ? combine(sum, extra) : sum;
  }, combine(NONE, meal.perServing, portion.servings));
}

/** The day of the member with this portion in place of the one the day was added up with. */
export const dayWith = (day: Macros, meal: MenuMeal, from: Portion, to: Portion): Macros => combine(combine(day, valuesOf(meal, from), -1), valuesOf(meal, to));

/** Another serving: the flexible ingredients follow it, in the same proportion (prototype Cardapio, `refeicaoFlexivel`). */
export const withServings = (portion: Portion, servings: number): Portion => ({
  servings,
  amounts: Object.fromEntries(Object.entries(portion.amounts).map(([foodId, amount]) => [foodId, cents((amount * servings) / portion.servings)])),
});
export const withAmount = (portion: Portion, foodId: string, amount: number): Portion => ({ ...portion, amounts: { ...portion.amounts, [foodId]: cents(amount) } });

export const samePortion = (a: Portion, b: Portion): boolean => a.servings === b.servings && Object.keys(a.amounts).every((foodId) => a.amounts[foodId] === b.amounts[foodId]);

/** Set by hand and saved: "Voltar ao calculado" has something to undo. */
export const isManual = (meal: MenuMeal, memberId: string): boolean =>
  meal.servings.some((s) => s.memberId === memberId && s.manual) || (meal.flexibleIngredients ?? []).some((i) => i.members.some((m) => m.memberId === memberId && m.manual));

export const SERVING_BAR: BarScale = { min: SERVING_MIN, max: SERVING_MAX, step: 0.25, mark: 1 };

/** 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure. The mark follows the serving. */
export function ingredientBar({ amountPerServing, measure }: Pick<FlexibleIngredient, 'amountPerServing' | 'measure'>, servings: number): BarScale {
  const mark = amountPerServing * servings;
  const step = measure ? measure.baseAmount / 4 : 5;
  return { min: 0, max: Math.ceil((mark * 3) / step - 1e-6) * step, step, mark: cents(mark) };
}

// A meal of the menu made of several foods and recipes (RF-ALI-CARDAPIO-021, RN-ALI-CARDAPIO-026, ADR-0096). The amounts the
// family picked are one serving of the plate; each member eats a number of servings of it, and every item follows that
// number, except the recipes with flexible ingredients and what someone set by hand. Pure rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { QUANTITY_MAX, checkQuantity, computeFromBasis, universalMeasures, type PlannedFood, type RecipeSnapshot } from './diary.ts';
import { eatenOf } from './flexible.ts';
import { round1, type Locale, type Macros } from './food.ts';
import type { MemberServing, MenuMeal } from './menu.ts';

/** RN-ALI-CARDAPIO-026: items in a meal and in the whole week. */
export const MEAL_ITEMS_MAX = 10;
export const WEEK_ITEMS_MAX = 150;
/** RN-ALI-CARDAPIO-026 (c): 5 g or 5 mL, or a quarter of any other measure. */
const BASE_STEP = 5;
const MEASURE_STEP = 0.25;
/** Contract limit of `recipeName`. */
const NAME_MAX = 120;

/** What a member eats of one item, in its measure (servings, in a recipe). */
export interface ItemServing extends Pick<MemberServing, 'memberId' | 'manual' | 'ingredientAmounts' | 'manualIngredients'> {
  readonly quantity: number;
}

/** An item as someone picked it: `quantity` of its measure in one serving of the plate (servings, in a recipe). */
export interface PlateItem {
  readonly recipe: RecipeSnapshot;
  readonly quantity: number;
}

export interface MenuItem extends PlateItem {
  readonly servings: ReadonlyArray<ItemServing>;
}

/** A dish of a meal with what each member eats of it, whether the meal has one dish or several items. */
export interface MealPart {
  readonly recipe: RecipeSnapshot;
  readonly servings: ReadonlyArray<MemberServing>;
}

const fail = (code: string, message: string, status = 422): never => {
  throw new DomainError(code, message, status);
};

/** How many times one serving of the dish a quantity of it is: a food's serving is the quantity that was picked. */
export const servingsIn = ({ food }: RecipeSnapshot, quantity: number): number => quantity / (food?.quantity ?? 1);

export const asServing = (recipe: RecipeSnapshot, { quantity, ...rest }: ItemServing): MemberServing => ({ ...rest, servings: servingsIn(recipe, quantity) });

export const partsOfMeal = (meal: MenuMeal): ReadonlyArray<MealPart> =>
  meal.items?.map(({ recipe, servings }) => ({ recipe, servings: servings.map((s) => asServing(recipe, s)) })) ?? [meal];

const NOTHING: Macros = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
const times = ({ kcal, proteinG, carbsG, fatG }: Macros, k: number): Macros => ({ kcal: kcal * k, proteinG: proteinG * k, carbsG: carbsG * k, fatG: fatG * k });
export const sumOf = (values: ReadonlyArray<Macros>): Macros =>
  values.reduce((a, b) => ({ kcal: a.kcal + b.kcal, proteinG: a.proteinG + b.proteinG, carbsG: a.carbsG + b.carbsG, fatG: a.fatG + b.fatG }), NOTHING);

/** Calories and macros of the member's part of a meal, all its items together; nothing when the meal is not for him. */
export const eatenInMeal = (meal: MenuMeal, memberId: string): Macros =>
  sumOf(
    partsOfMeal(meal).flatMap(({ recipe, servings }) => {
      const mine = servings.find((s) => s.memberId === memberId);
      return mine ? [eatenOf(recipe, mine)] : [];
    }),
  );

export const isFlexible = ({ recipe }: PlateItem): boolean => !!recipe.flexibleIngredients?.length;

/** What an item is worth in one serving of the plate. */
export const itemValues = ({ recipe, quantity }: PlateItem): Macros => times(recipe.perServing, servingsIn(recipe, quantity));

const stepOf = ({ food }: RecipeSnapshot): number => (food?.measureId === 'gram' || food?.measureId === 'milliliter' ? BASE_STEP : MEASURE_STEP);

/** The nearest quantity a person can measure, never less than one step. */
export const measurable = (recipe: RecipeSnapshot, quantity: number): number => {
  const step = stepOf(recipe);
  return Math.min(QUANTITY_MAX, Math.max(step, Math.round(quantity / step) * step));
};

/** What `portion` servings of the plate give of an item; one serving is what was picked, as it was picked. */
export const quantityAt = ({ recipe, quantity }: PlateItem, portion: number): number => (portion === 1 ? quantity : measurable(recipe, quantity * portion));

/** RN-ALI-CARDAPIO-026 (d): up to three names, or two and how many are left, for the clients that show one name a meal. */
export function plateName(names: ReadonlyArray<string>, locale: Locale | undefined): string {
  const inPortuguese = locale !== 'en-US';
  // Only the first letter goes down, and not that of an acronym or of a name in another language.
  const inside = names.map((name, i) => (i > 0 && inPortuguese && !/^\p{Lu}{2}/u.test(name) ? name.charAt(0).toLocaleLowerCase('pt-BR') + name.slice(1) : name));
  const and = inPortuguese ? 'e' : 'and';
  const left = names.length - 2;
  const last = names.length > 3 ? (inPortuguese ? `mais ${left}` : `${left} more`) : inside.at(-1)!;
  const before = names.length > 3 ? inside.slice(0, 2) : inside.slice(0, -1);
  const text = before.length > 0 ? `${before.join(', ')} ${and} ${last}` : last;
  return text.length > NAME_MAX ? `${text.slice(0, NAME_MAX - 1).trimEnd()}…` : text;
}

const union = (lists: ReadonlyArray<ReadonlyArray<string>>) => [...new Set(lists.flat())];

/**
 * The plate as if it were one dish, for the clients that show one a meal: its names together and what one serving of all of
 * it is worth (ADR-0096). The calculations read the items.
 */
export function plateSnapshot(items: ReadonlyArray<PlateItem>, locale: Locale | undefined): RecipeSnapshot {
  const { kcal, proteinG, carbsG, fatG } = sumOf(items.map(itemValues));
  const lead = items.find(({ recipe }) => !recipe.food) ?? items[0]!;
  return {
    recipeId: lead.recipe.recipeId,
    name: plateName(items.map((i) => i.recipe.name), locale),
    perServing: { kcal: round1(kcal), proteinG: round1(proteinG), carbsG: round1(carbsG), fatG: round1(fatG) },
    nutrientsPerServing: {},
    allergens: union(items.map((i) => i.recipe.allergens)),
    notForDiets: union(items.map((i) => i.recipe.notForDiets)),
  };
}

/**
 * The menu is one DynamoDB item of at most 400 KB, so the copy of a food leaves out what can be told again: the measures every
 * food has and the nutrients of the serving. `wholeFood` gives the measures back.
 */
const compact = (recipe: RecipeSnapshot): RecipeSnapshot => {
  const { food } = recipe;
  if (!food) return recipe;
  const universal = universalMeasures(food.basis.unit);
  const measures = food.basis.measures.filter((m) => m.measureId === food.measureId || !universal.some((u) => u.measureId === m.measureId));
  return { ...recipe, nutrientsPerServing: {}, food: { ...food, basis: { ...food.basis, measures } } };
};

export const wholeFood = (food: PlannedFood): PlannedFood => {
  const { measures, unit } = food.basis;
  const missing = universalMeasures(unit).filter((u) => !measures.some((m) => m.measureId === u.measureId));
  return { ...food, basis: { ...food.basis, measures: [...measures, ...missing] } };
};

export const hasMeasure = (food: PlannedFood, measureId: string): boolean => wholeFood(food).basis.measures.some((m) => m.measureId === measureId);

const baseAmountOf = ({ recipe, quantity }: PlateItem): number => computeFromBasis(recipe.food!.basis, recipe.food!.measureId, quantity).baseAmount!;

/** The same food picked twice adds up, in the measure it was picked in first (RN-ALI-CARDAPIO-026 a). */
const added = (first: PlateItem, second: PlateItem): PlateItem => {
  const { food } = first.recipe;
  if (!food) return { ...first, quantity: checkQuantity(first.quantity + second.quantity) };
  const oneMeasure = computeFromBasis(food.basis, food.measureId, 1).baseAmount!;
  return picked(first.recipe, first.quantity + baseAmountOf(second) / oneMeasure);
};

/** The food's copy with another serving: what one takes of its ingredients grows with it. */
function resized(recipe: RecipeSnapshot, food: PlannedFood): RecipeSnapshot {
  const amountOf = ({ basis, measureId, quantity }: PlannedFood) => basis.measures.find((m) => m.measureId === measureId)!.baseAmount * quantity;
  const { values } = computeFromBasis(food.basis, food.measureId, food.quantity);
  const k = amountOf(food) / amountOf(recipe.food!);
  const grown = <T extends { readonly amount: number }>(list: ReadonlyArray<T>) => list.map((i) => ({ ...i, amount: i.amount * k }));
  return {
    ...recipe,
    perServing: values,
    food,
    ...(recipe.ingredientsPerServing ? { ingredientsPerServing: grown(recipe.ingredientsPerServing) } : {}),
    ...(recipe.otherIngredients ? { otherIngredients: grown(recipe.otherIngredients).map((i) => ({ ...i, values: times(i.values, k) })) } : {}),
  };
}

/** A dish of the menu in the quantity someone picked, and in another measure of the food when it is not the one it has. */
export function picked(recipe: RecipeSnapshot, quantity: number, measureId = recipe.food?.measureId): PlateItem {
  const start = checkQuantity(quantity);
  const { food } = recipe;
  if (!food || !measureId || (food.quantity === start && food.measureId === measureId)) return { recipe, quantity: start };
  return { recipe: resized(recipe, { ...(measureId === food.measureId ? food : wholeFood(food)), measureId, quantity: start }), quantity: start };
}

/** The items of a plate, ready to be stored: each dish once and no more than a meal takes. */
export function plateOf(chosen: ReadonlyArray<PlateItem>): PlateItem[] {
  const items: PlateItem[] = [];
  for (const item of chosen) {
    const at = items.findIndex((i) => i.recipe.recipeId === item.recipe.recipeId);
    if (at < 0) items.push(item);
    else items[at] = added(items[at]!, item);
  }
  if (items.length === 0) fail('item-required', 'Choose at least one item for this meal.');
  if (items.length > MEAL_ITEMS_MAX) fail('meal-full', `A meal has up to ${MEAL_ITEMS_MAX} items.`);
  return items.map((i) => ({ ...i, recipe: compact(i.recipe) }));
}

/** RN-ALI-CARDAPIO-026: how many items a week has; a meal with one dish counts as one. */
export function assertWeekFits(meals: ReadonlyArray<MenuMeal>): void {
  if (meals.reduce((sum, m) => sum + (m.items?.length ?? 1), 0) > WEEK_ITEMS_MAX) fail('week-full', `A week has up to ${WEEK_ITEMS_MAX} items.`);
}

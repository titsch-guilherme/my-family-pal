// Composite foods of the family (RF-ALI-ALIMENTO-018, RN-ALI-ALIMENTO-020): a food made of other foods. Its serving is
// the sum of the ingredients (milliliters count as grams), divided by the servings they make (RF-ALI-ALIMENTO-021), and has
// a name; values, nutrients, allergens and diets are derived from the ingredients, kept per 100 g and never typed. Pure
// rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { NAME_MAX, checkCategory, cleanText, round2, type FamilyFood, type Macros, type Measure } from './food.ts';
import { buildIngredients, checkServings, inputsWithMeasures, partialNutrientsOf, usesFood, type Ingredient, type IngredientFood, type IngredientInput } from './recipe.ts';
import { stable } from './stable-json.ts';

/** What a composite food is made of; its default measure is the serving. */
export interface Composition {
  readonly servingName: string;
  readonly servingMeasureId: string;
  /** How many servings the ingredients make (RN-ALI-ALIMENTO-023); absent when they make one. */
  readonly servings?: number;
  readonly ingredients: ReadonlyArray<Ingredient>;
  /** Nutrients that some ingredient does not inform: the sum is partial, as in a recipe (RN-ALI-RECEITA-010). */
  readonly partialNutrients: ReadonlyArray<string>;
}

export type CompositeFood = FamilyFood & { readonly composition: Composition };

export interface CompositeChanges {
  readonly name?: string | undefined;
  readonly category?: string | undefined;
  readonly servingName?: string | undefined;
  readonly servings?: number | undefined;
  readonly ingredients?: ReadonlyArray<IngredientInput> | undefined;
}

export const SERVING_NAME_MAX = 40;
/** The largest measure a food can have, in grams (contract of the measures). */
export const SERVING_AMOUNT_MAX = 5000;

const fail = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

export const servingsOf = (composition: Pick<Composition, 'servings'>): number => composition.servings ?? 1;

export const isComposite = (food: FamilyFood): food is CompositeFood => food.composition !== undefined;

const checkServingName = (name: string) => cleanText(name, SERVING_NAME_MAX, 'invalid-serving-name', 'The serving name');

/** The measure says the serving without its "1": the screens write the quantity before it ("1 xícara", "2 xícara"). */
const measureNameOf = (servingName: string) => servingName.replace(/^1\s+/, '');

/** RN-ALI-ALIMENTO-020: everything that comes from the ingredients. `measures` are the ones the food has besides the serving. */
function derive(input: {
  readonly servingName: string;
  readonly servingMeasureId: string;
  readonly servings: number;
  readonly ingredients: ReadonlyArray<Ingredient>;
  readonly foods: ReadonlyMap<string, IngredientFood>;
  readonly measures: ReadonlyArray<Measure>;
}) {
  const { servingName, servingMeasureId, servings, ingredients, foods } = input;
  const amount = round2(ingredients.reduce((sum, i) => sum + i.baseAmount, 0));
  // Summed from the values per 100 of each food, not from the ingredients' rounded values, so the serving is not off by them.
  const per100Of = (value: (food: IngredientFood) => number) => round2(ingredients.reduce((sum, i) => sum + value(foods.get(i.foodId)!) * i.baseAmount, 0) / amount);
  const per100: Macros = { kcal: per100Of((f) => f.per100.kcal), proteinG: per100Of((f) => f.per100.proteinG), carbsG: per100Of((f) => f.per100.carbsG), fatG: per100Of((f) => f.per100.fatG) };
  const nutrientIds = [...new Set(ingredients.flatMap((i) => Object.keys(i.nutrients)))].sort();
  const serving: Measure = { measureId: servingMeasureId, kind: 'serving', name: measureNameOf(servingName), baseAmount: round2(amount / servings) };
  return {
    state: 'solid' as const,
    per100,
    nutrientsPer100: Object.fromEntries(nutrientIds.map((id) => [id, per100Of((f) => f.nutrientsPer100[id] ?? 0)])),
    measures: [serving, ...input.measures.filter((m) => m.measureId !== servingMeasureId)],
    defaultMeasureId: servingMeasureId,
    allergens: [...new Set(ingredients.flatMap((i) => foods.get(i.foodId)!.allergens))].sort(),
    notForDiets: [...new Set(ingredients.flatMap((i) => foods.get(i.foodId)!.notForDiets))].sort(),
    composition: { servingName, servingMeasureId, ...(servings > 1 ? { servings } : {}), ingredients, partialNutrients: partialNutrientsOf(ingredients, foods) },
  };
}

const checkAmount = (food: CompositeFood): CompositeFood => {
  const amount = food.measures[0]!.baseAmount;
  // A hundredth of a very light measure rounds to 0 g, and there are no values per 100 g of nothing.
  if (!(amount > 0)) fail('invalid-quantity', 'A serving must have more than 0 g of the ingredients.');
  if (amount > SERVING_AMOUNT_MAX) fail('serving-too-large', `A serving has at most ${SERVING_AMOUNT_MAX} g of the ingredients.`);
  return food;
};

/** CMD-CreateCompositeFood. */
export function newCompositeFood(input: {
  readonly foodId: string;
  readonly familyId: string;
  readonly name: string;
  readonly category?: string | undefined;
  readonly servingName: string;
  readonly servings?: number | undefined;
  readonly ingredients: ReadonlyArray<IngredientInput>;
  readonly foods: ReadonlyMap<string, IngredientFood>;
  readonly createdBy: string;
  readonly now: Date;
  readonly nextId: () => string;
}): CompositeFood {
  const at = input.now.toISOString();
  return checkAmount({
    foodId: input.foodId,
    familyId: input.familyId,
    name: cleanText(input.name, NAME_MAX, 'invalid-food-name', 'The food name'),
    brand: null,
    barcode: null,
    category: checkCategory(input.category),
    ...derive({
      servingName: checkServingName(input.servingName),
      servingMeasureId: input.nextId(),
      servings: checkServings(input.servings ?? 1),
      ingredients: buildIngredients(input.ingredients, input.foods),
      foods: input.foods,
      measures: [],
    }),
    fromBaseFoodId: null,
    verified: false,
    createdBy: input.createdBy,
    createdAt: at,
    updatedAt: at,
    version: 1,
  });
}

/** CMD-UpdateCompositeFood; the same food comes back when nothing changed. `foods` holds every ingredient of the result. */
export function updateComposite(food: CompositeFood, changes: CompositeChanges, foods: ReadonlyMap<string, IngredientFood>, now: Date): CompositeFood {
  const next = checkAmount({
    ...food,
    name: changes.name === undefined ? food.name : cleanText(changes.name, NAME_MAX, 'invalid-food-name', 'The food name'),
    category: changes.category === undefined ? food.category : checkCategory(changes.category),
    ...derive({
      servingName: changes.servingName === undefined ? food.composition.servingName : checkServingName(changes.servingName),
      servingMeasureId: food.composition.servingMeasureId,
      servings: changes.servings === undefined ? servingsOf(food.composition) : checkServings(changes.servings),
      ingredients: changes.ingredients === undefined ? buildIngredients(inputsWithMeasures(food.composition.ingredients, foods), foods, true) : buildIngredients(changes.ingredients, foods),
      foods,
      measures: food.measures,
    }),
  });
  return stable(next) === stable(food) ? food : { ...next, updatedAt: now.toISOString(), version: food.version + 1 };
}

/** RN-ALI-ALIMENTO-020: an ingredient changed, so the values are computed again; nothing a person typed is checked again. */
export const recomputeComposite = (food: CompositeFood, foods: ReadonlyMap<string, IngredientFood>, now: Date): CompositeFood => ({
  ...food,
  ...derive({ ...food.composition, servings: servingsOf(food.composition), ingredients: buildIngredients(inputsWithMeasures(food.composition.ingredients, foods), foods, true), foods, measures: food.measures }),
  updatedAt: now.toISOString(),
  version: food.version + 1,
});

const compositesOf = (foods: ReadonlyArray<FamilyFood>) => foods.filter(isComposite);

/**
 * Composites made, directly or through others, with a food or with any of a set, each one after the ones it is made with: recomputed in this
 * order, each reads values already computed again.
 */
export function compositesUsing(foodId: string | ReadonlySet<string>, family: ReadonlyArray<FamilyFood>): CompositeFood[] {
  const composites = compositesOf(family);
  const order: CompositeFood[] = [];
  const seen = new Set<string>();
  const visit = (id: string) => {
    for (const c of composites) {
      if (seen.has(c.foodId) || !usesFood(c.composition, id)) continue;
      seen.add(c.foodId);
      visit(c.foodId);
      order.unshift(c);
    }
  };
  for (const id of typeof foodId === 'string' ? [foodId] : foodId) visit(id);
  return order;
}

/** RN-ALI-ALIMENTO-020 "sem ciclo": a food is never made, directly or not, of itself. */
export function assertNoCycle(foodId: string, ingredients: ReadonlyArray<Pick<IngredientInput, 'foodId'>>, family: ReadonlyArray<FamilyFood>): void {
  const inside = new Set([foodId, ...compositesUsing(foodId, family).map((c) => c.foodId)]);
  if (ingredients.some((i) => inside.has(i.foodId))) fail('composite-cycle', 'A composite food cannot be made of itself.');
}

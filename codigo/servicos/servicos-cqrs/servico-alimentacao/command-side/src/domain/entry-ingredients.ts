// The ingredients inside a diary entry (RN-ALI-DIARIO-021, -022): what the dish was made of when it was recorded, in the
// amounts the member ate. Changing one changes only that entry. Pure rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { computeFromBasis, type DiaryEntry, type DishIngredient, type EntryIngredient, type RecipeSnapshot } from './diary.ts';
import type { Composition } from './composite.ts';
import { round1, round2, type FoodValues, type Macros } from './food.ts';
import type { Ingredient } from './recipe.ts';
import { buyingMeasure } from './shopping.ts';

/** An ingredient of one serving of a dish, before it goes into an entry. */
export interface DishPart extends DishIngredient {
  readonly values: Macros;
  readonly nutrients: Readonly<Record<string, number>>;
  readonly flexible: boolean;
}

/** What someone changed in an entry: grams or milliliters in all; 0 takes the ingredient out. */
export interface IngredientChange {
  readonly foodId: string;
  readonly amount: number;
}

const fail = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

const times = (m: Macros, k: number): Macros => ({ kcal: m.kcal * k, proteinG: m.proteinG * k, carbsG: m.carbsG * k, fatG: m.fatG * k });
const timesAll = (n: Readonly<Record<string, number>>, k: number) => Object.fromEntries(Object.entries(n).map(([id, v]) => [id, v * k]));

const scaled = (part: DishPart, k: number): DishPart => ({ ...part, amount: part.amount * k, values: times(part.values, k), nutrients: timesAll(part.nutrients, k) });

/** The ingredients of one serving of a recipe or of a composite food. A composite ingredient is one line. */
export const partsOf = (dish: { readonly servings: number; readonly ingredients: ReadonlyArray<Ingredient> }): DishPart[] =>
  dish.ingredients.map((i) =>
    scaled(
      {
        foodId: i.foodId,
        name: i.name,
        unit: i.baseUnit,
        amount: i.baseAmount,
        measure: buyingMeasure({ measureId: i.measureId, measureName: i.measureName, baseAmount: i.baseAmount / i.quantity }),
        values: i.values,
        nutrients: i.nutrients,
        flexible: i.flexible ?? false,
      },
      1 / dish.servings,
    ),
  );

/** The ingredients of `baseAmount` grams or milliliters of a composite food; none in a simple one. */
export const partsOfFood = (food: Pick<FoodValues, 'measures'> & { readonly composition?: Composition }, baseAmount: number): DishPart[] => {
  if (!food.composition) return [];
  const { servingMeasureId, servings = 1, ingredients } = food.composition;
  const share = baseAmount / food.measures.find((m) => m.measureId === servingMeasureId)!.baseAmount;
  return partsOf({ servings, ingredients }).map((part) => scaled(part, share));
};

/**
 * The ingredients of one serving of a dish of the menu, as it was copied there. The copy does not keep the nutrients of
 * the ones that are not flexible, to fit the week in one item: they come from the recipe of today, while it has them.
 * None in a menu from before the list, unless today's recipe is still worth the same.
 */
export function partsOfPlanned(dish: RecipeSnapshot, today: ReadonlyArray<DishPart>, sameValues: boolean): DishPart[] {
  if (!dish.otherIngredients) return sameValues ? [...today] : [];
  const others = dish.otherIngredients.map((i): DishPart => {
    const now = today.find((t) => t.foodId === i.foodId && t.amount > 0);
    return { ...i, nutrients: now ? timesAll(now.nutrients, i.amount / now.amount) : {}, flexible: false };
  });
  return [...(dish.flexibleIngredients ?? []).map((i): DishPart => ({ ...i, flexible: true })), ...others];
}

/** The entry with the values of the ingredients it has: their sum, rounded only in the total. */
const summed = (entry: DiaryEntry, ingredients: ReadonlyArray<EntryIngredient>): DiaryEntry => {
  // A pinch may round to 0 g in the recipe: it counts as it is there.
  const eaten = (i: EntryIngredient) => (i.recipeAmount > 0 ? i.amount / i.recipeAmount : 1);
  const total = (macro: keyof Macros) => round1(ingredients.reduce((sum, i) => sum + i.values[macro] * eaten(i), 0));
  // The dish may have nutrients that no ingredient of the copy informs, so the changes go on top of the dish's.
  const nutrients: Record<string, number> = { ...computeFromBasis(entry.basis!, entry.measureId!, entry.quantity!).nutrients };
  for (const i of ingredients) {
    for (const [id, value] of Object.entries(i.nutrients)) nutrients[id] = (nutrients[id] ?? 0) + value * (eaten(i) - 1);
  }
  return {
    ...entry,
    values: { kcal: total('kcal'), proteinG: total('proteinG'), carbsG: total('carbsG'), fatG: total('fatG') },
    nutrients: Object.fromEntries(Object.entries(nutrients).map(([id, value]) => [id, Math.max(0, round2(value))])),
    ingredients,
  };
};

/** RN-ALI-DIARIO-022: the entry with these amounts; the ones not named stay. At least one ingredient stays in the dish. */
export function changeIngredients(entry: DiaryEntry, changes: ReadonlyArray<IngredientChange>): DiaryEntry {
  if (!entry.ingredients) return fail('no-ingredients', 'This entry has no list of ingredients.');
  const amounts = new Map(changes.map((c) => [c.foodId, c.amount]));
  for (const foodId of amounts.keys()) {
    if (!entry.ingredients.some((i) => i.foodId === foodId)) fail('ingredient-not-in-dish', 'The dish has no such ingredient.');
  }
  const ingredients = entry.ingredients.map((i) => ({ ...i, amount: amounts.get(i.foodId) ?? i.amount }));
  if (ingredients.every((i) => i.amount === 0)) fail('ingredient-required', 'Keep at least one ingredient, or do not record the dish.');
  return summed(entry, ingredients);
}

/** RN-ALI-DIARIO-021: the entry with the ingredients of the whole portion, `parts` being those of one serving. */
export const withIngredients = (entry: DiaryEntry, parts: ReadonlyArray<DishPart>, servings: number, changes: ReadonlyArray<IngredientChange> = []): DiaryEntry => {
  if (parts.length === 0) return changes.length > 0 ? changeIngredients(entry, changes) : entry;
  const ingredients = parts.map((part): EntryIngredient => {
    const { foodId, name, unit, measure, flexible, amount, values, nutrients } = scaled(part, servings);
    return { foodId, name, unit, measure, flexible, recipeAmount: amount, amount, values, nutrients };
  });
  return changeIngredients({ ...entry, ingredients }, changes);
};

/** Another quantity or measure of the dish multiplies every ingredient, the changed ones too; what was taken out stays out. */
export const rescaleIngredients = (entry: DiaryEntry, before: DiaryEntry): DiaryEntry => {
  if (!before.ingredients) return entry;
  const portion = (e: DiaryEntry) => e.baseAmount ?? e.quantity!;
  const k = portion(entry) / portion(before);
  return summed(entry, before.ingredients.map((i) => ({ ...i, recipeAmount: i.recipeAmount * k, amount: i.amount * k, values: times(i.values, k), nutrients: timesAll(i.nutrients, k) })));
};

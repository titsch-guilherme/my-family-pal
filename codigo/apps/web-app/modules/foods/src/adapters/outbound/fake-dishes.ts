// Ingredients of the example recipes and what the fake keeps of them in a diary entry (RN-ALI-DIARIO-021, -022), as
// servico-alimentacao does. One serving each, in the amounts of the Diario and AdicionarAlimento prototypes.

import { dishAt, dishOfFood, dishValues, valuesOf, withAmounts, type Dish, type DishIngredient, type IngredientAmount } from '../../domain/dish.ts';
import type { FoodIngredient, Macros } from '../../domain/food.ts';
import { FoodsError } from '../../domain/foods-gateway.ts';
import type { StoredEntry } from './fake-diary-data.ts';

type FakeIngredient = FoodIngredient & { readonly flexible: boolean };

const plain = (foodId: string, name: string, amount: number, [kcal, proteinG, carbsG, fatG]: readonly [number, number, number, number], options: { readonly unit?: 'mL'; readonly flexible?: boolean } = {}): FakeIngredient => ({
  foodId,
  name,
  measureId: options.unit ? 'milliliter' : 'gram',
  measureName: options.unit ? 'milliliter' : 'gram',
  quantity: amount,
  baseAmount: amount,
  baseUnit: options.unit ?? 'g',
  values: { kcal, proteinG, carbsG, fatG },
  flexible: options.flexible ?? false,
});

const PER_SERVING: Readonly<Record<string, readonly FakeIngredient[]>> = {
  'receita-frango-ao-curry-com-arroz': [
    plain('alimento-arroz-branco-cru', 'Arroz branco cru', 46, [166.6, 3.2, 36.8, 0.2], { flexible: true }),
    plain('alimento-peito-de-frango', 'Peito de frango', 125, [206.3, 38.8, 0, 4.5], { flexible: true }),
    plain('alimento-creme-de-leite', 'Creme de leite', 50, [100, 0.6, 5.4, 8.4]),
    plain('alimento-leite-de-coco', 'Leite de coco', 50, [95, 0.2, 18, 2.5], { unit: 'mL' }),
    plain('alimento-azeite', 'Azeite', 3, [29.2, 0, 0, 3.2]),
    plain('alimento-cebola', 'Cebola', 44, [18, 0.2, 4.3, 0]),
    plain('alimento-curry-em-po', 'Curry em pó', 1.5, [4.9, 0, 0.5, 0.2]),
  ],
  'receita-omelete-de-legumes': [
    { foodId: 'alimento-ovo', name: 'Ovo', measureId: 'medida-un', measureName: 'un', quantity: 2, baseAmount: 100, baseUnit: 'g', values: { kcal: 155.2, proteinG: 12.6, carbsG: 1.2, fatG: 10.6 }, flexible: false },
    plain('alimento-queijo-minas', 'Queijo minas', 40, [105.6, 7, 1.2, 8]),
    plain('alimento-azeite', 'Azeite', 10, [91.6, 0, 0, 10.4]),
    plain('alimento-legumes', 'Legumes', 100, [57.6, 7.4, 3.6, 2]),
  ],
};

const rounded = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places;
const macros = (m: Macros): Macros => ({ kcal: rounded(m.kcal, 1), proteinG: rounded(m.proteinG, 1), carbsG: rounded(m.carbsG, 1), fatG: rounded(m.fatG, 1) });

/** QRY-GetRecipe: the ingredients of the whole recipe. */
export const recipeIngredients = (recipeId: string, servings: number, withFlexible = true): { ingredients?: readonly FakeIngredient[] } => {
  const one = PER_SERVING[recipeId];
  if (!one) return {};
  const all = (n: number) => rounded(n * servings, 2);
  return { ingredients: one.map((i) => ({ ...i, flexible: withFlexible && i.flexible, quantity: all(i.quantity), baseAmount: all(i.baseAmount), values: { kcal: all(i.values.kcal), proteinG: all(i.values.proteinG), carbsG: all(i.values.carbsG), fatG: all(i.values.fatG) } })) };
};

const recipeDish = (recipeId: string, servings: number): Dish | null => {
  const one = PER_SERVING[recipeId];
  const measureOf = (i: FakeIngredient) => (i.measureName === 'un' ? { measure: { measureId: i.measureId, measureName: i.measureName, baseAmount: i.baseAmount / i.quantity } } : {});
  return one
    ? dishAt({ portion: 1, ingredients: one.map((i): DishIngredient => ({ foodId: i.foodId, name: i.name, unit: i.baseUnit, ...measureOf(i), flexible: i.flexible, recipeAmount: i.baseAmount, amount: i.baseAmount, recipeValues: i.values })) }, servings)
    : null;
};

/** The ingredients as GetFoodDiary returns them. */
const listed = (dish: Dish) =>
  dish.ingredients.map((i) => ({ ...i, recipeAmount: rounded(i.recipeAmount, 2), amount: rounded(i.amount, 2), recipeValues: macros(i.recipeValues), values: macros(valuesOf(i)) }));

/** What the menu has for a member, with the flexible amounts it adjusted; `portion` in servings. */
export function plannedIngredients(recipeId: string, portion: number, adjusted: readonly IngredientAmount[] = []): readonly DishIngredient[] {
  return listed(withAmounts(recipeDish(recipeId, portion)!, adjusted)!);
}

/** One cup of the composite food "Café com leite" (RF-ALI-DIARIO-018 C03; prototype Diario, state `ingredientes`). */
const COFFEE_WITH_MILK: readonly FakeIngredient[] = [
  plain('alimento-acucar', 'Açúcar', 10, [38.7, 0, 10, 0]),
  plain('alimento-leite-integral', 'Leite integral', 50, [31, 1.6, 2.4, 1.7], { unit: 'mL' }),
  plain('alimento-cafe-coado', 'Café coado', 150, [3, 0.2, 0.5, 0], { unit: 'mL' }),
];
export const compositeCoffee = (entry: StoredEntry): StoredEntry =>
  changeIngredients(
    { ...entry, sourceId: 'alimento-cafe-com-leite', baseAmount: 210, baseUnit: 'g', ingredients: COFFEE_WITH_MILK.map((i): DishIngredient => ({ foodId: i.foodId, name: i.name, unit: i.baseUnit, flexible: false, recipeAmount: i.baseAmount, amount: i.baseAmount, recipeValues: i.values })) },
    [],
  );

/** RN-ALI-DIARIO-022: the entry with these amounts; at least one ingredient stays in the dish. */
export function changeIngredients(entry: StoredEntry, changes: readonly IngredientAmount[]): StoredEntry {
  if (!entry.ingredients) {
    if (changes.length > 0) throw new FoodsError('no-ingredients');
    return entry;
  }
  if (changes.some((c) => !entry.ingredients!.some((i) => i.foodId === c.foodId))) throw new FoodsError('ingredient-not-in-dish');
  const dish = withAmounts({ portion: 1, ingredients: entry.ingredients }, changes);
  if (!dish) throw new FoodsError('ingredient-required');
  return { ...entry, values: macros(dishValues(dish)), ingredients: listed(dish) };
}

/** The new entry with what it is made of: the recipe's or the composite food's ingredients, or what the menu had. */
export function withIngredients(entry: StoredEntry, food: Parameters<typeof dishOfFood>[0] | undefined, changes: readonly IngredientAmount[] = [], planned?: Dish): StoredEntry {
  const composite = food ? dishOfFood(food) : null;
  const dish = planned ? dishAt(planned, entry.quantity ?? 1) : composite ? dishAt(composite, entry.baseAmount ?? composite.portion) : entry.sourceId ? recipeDish(entry.sourceId, entry.quantity ?? 1) : null;
  return changeIngredients(dish ? { ...entry, ingredients: listed(dish) } : entry, changes);
}

/** Another quantity multiplies every ingredient; what was taken out stays out. */
export const rescaled = (entry: StoredEntry, before: StoredEntry): StoredEntry => {
  if (!before.ingredients) return entry;
  const portion = (e: StoredEntry) => e.baseAmount ?? e.quantity ?? 1;
  const dish = dishAt({ portion: portion(before), ingredients: before.ingredients }, portion(entry));
  return changeIngredients({ ...entry, ingredients: listed(dish) }, []);
};

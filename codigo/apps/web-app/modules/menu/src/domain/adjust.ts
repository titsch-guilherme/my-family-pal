// "Ajustar refeição" with the bars (RF-ALI-CARDAPIO-015, RN-ALI-CARDAPIO-020): what each member eats of the dish and what
// that does to the day. It only adds up; the service calculates again when it is saved (ADR-0092). In a meal with items
// (RN-ALI-CARDAPIO-026) each one has its amount, and the servings are of the whole plate.

import { itemsOf, QUANTITY_MAX, SERVING_MAX, SERVING_MIN, servingOf, type FlexibleIngredient, type Macros, type MenuIngredient, type MenuItem, type MenuMeal, type PickedItem } from './menu.ts';

/**
 * What one member eats of the meal: the serving and the g or mL of each flexible ingredient, by `foodId`. In a meal with
 * items, also the quantity of each one, by `itemId`, and the ingredients by `flexibleKey`.
 */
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

export const flexibleKey = (itemId: string, foodId: string) => `${itemId}|${foodId}`;

type Measured = Pick<MenuItem, 'quantity' | 'serving'>;
/** 5 g or 5 mL, or a quarter of any other measure (RN-ALI-CARDAPIO-026 c). */
const stepOf = ({ serving }: Pick<MenuItem, 'serving'>) => (serving?.measureId === 'gram' || serving?.measureId === 'milliliter' ? 5 : 0.25);
const measurable = (item: Measured, quantity: number) => Math.min(QUANTITY_MAX, Math.max(stepOf(item), Math.round(quantity / stepOf(item)) * stepOf(item)));
/** What `servings` of the plate give of an item: one is what was picked, as it was picked. */
export const quantityAt = (item: Measured, servings: number) => (servings === 1 ? item.quantity : measurable(item, item.quantity * servings));

/** What the amount of an ingredient is worth; null in a menu from before the values were kept. */
export function ingredientValues(dish: { readonly ingredients?: ReadonlyArray<MenuIngredient> | undefined }, foodId: string, amount: number): Macros | null {
  const ingredient = dish.ingredients?.find((i) => i.foodId === foodId);
  return ingredient && ingredient.amountPerServing > 0 ? combine(NONE, ingredient.values, amount / ingredient.amountPerServing) : null;
}

/** The values of `servings` of a dish, plus what each flexible ingredient has more or less than the recipe gives. */
const dishValues = (dish: Pick<MenuItem, 'perServing' | 'flexibleIngredients' | 'ingredients'>, servings: number, amountOf: (foodId: string) => number | undefined): Macros =>
  (dish.flexibleIngredients ?? []).reduce((sum, i) => {
    const extra = ingredientValues(dish, i.foodId, (amountOf(i.foodId) ?? 0) - i.amountPerServing * servings);
    return extra ? combine(sum, extra) : sum;
  }, combine(NONE, dish.perServing, servings));

/** What the quantity of an item in the portion is worth. */
export const itemValues = (item: MenuItem, { amounts }: Portion): Macros => {
  const quantity = amounts[item.itemId] ?? 0;
  return quantity === 0 ? NONE : dishValues(item, quantity / (item.serving?.quantity ?? 1), (foodId) => amounts[flexibleKey(item.itemId, foodId)]);
};

export const valuesOf = (meal: MenuMeal, portion: Portion): Macros =>
  meal.items ? meal.items.reduce((sum, i) => combine(sum, itemValues(i, portion)), NONE) : dishValues(meal, portion.servings, (foodId) => portion.amounts[foodId]);

export const portionOf = (meal: MenuMeal, memberId: string): Portion => {
  const servings = servingOf(meal, memberId);
  const flexible = (dish: Pick<MenuItem, 'flexibleIngredients'>, given: number, keyOf: (foodId: string) => string) =>
    (dish.flexibleIngredients ?? []).map((i) => [keyOf(i.foodId), i.members.find((m) => m.memberId === memberId)?.amount ?? cents(i.amountPerServing * given)] as const);
  if (!meal.items) return { servings, amounts: Object.fromEntries(flexible(meal, servings, (foodId) => foodId)) };
  return {
    servings,
    amounts: Object.fromEntries(
      meal.items.flatMap((item) => {
        const quantity = item.members.find((m) => m.memberId === memberId)?.quantity ?? quantityAt(item, servings);
        return [[item.itemId, quantity] as const, ...flexible(item, quantity, (foodId) => flexibleKey(item.itemId, foodId))];
      }),
    ),
  };
};

/** The day of the member with this portion in place of the one the day was added up with. */
export const dayWith = (day: Macros, meal: MenuMeal, from: Portion, to: Portion): Macros => combine(combine(day, valuesOf(meal, from), -1), valuesOf(meal, to));

/**
 * Another serving: the flexible ingredients follow it, in the same proportion (prototype Cardapio, `refeicaoFlexivel`), and
 * so do the items of a plate, each in amounts a person can measure (`refeicaoVarios`).
 */
export function withServings(portion: Portion, servings: number, items: ReadonlyArray<MenuItem> = []): Portion {
  const k = servings / portion.servings;
  const quantities = items.map((item) => {
    const now = portion.amounts[item.itemId] ?? 0;
    return [item, now, now === 0 ? 0 : now === quantityAt(item, portion.servings) || now === item.quantity ? quantityAt(item, servings) : measurable(item, now * k)] as const;
  });
  const factorOf = (key: string) => {
    const mine = quantities.find(([item]) => key.startsWith(`${item.itemId}|`));
    return mine ? (mine[1] > 0 ? mine[2] / mine[1] : 1) : k;
  };
  return {
    servings,
    amounts: { ...Object.fromEntries(Object.entries(portion.amounts).map(([key, amount]) => [key, cents(amount * factorOf(key))])), ...Object.fromEntries(quantities.map(([item, , quantity]) => [item.itemId, quantity])) },
  };
}
export const withAmount = (portion: Portion, key: string, amount: number): Portion => ({ ...portion, amounts: { ...portion.amounts, [key]: cents(amount) } });
/** Another quantity of an item: its flexible ingredients follow it. */
export function withQuantity(portion: Portion, item: MenuItem, quantity: number): Portion {
  const now = portion.amounts[item.itemId] ?? 0;
  const amounts = (item.flexibleIngredients ?? []).map((i) => {
    const key = flexibleKey(item.itemId, i.foodId);
    return [key, cents(now > 0 ? ((portion.amounts[key] ?? 0) * quantity) / now : i.amountPerServing * quantity)] as const;
  });
  return { ...portion, amounts: { ...portion.amounts, ...Object.fromEntries(amounts), [item.itemId]: cents(quantity) } };
}

/** The same portion as the other meal says it: a dish alone in servings, or in the quantity of its item in the plate. */
function inFormOf(from: MenuMeal, to: MenuMeal, portion: Portion): Portion | null {
  if (!from.items === !to.items) return portion;
  const entries = Object.entries(portion.amounts);
  if (!from.items) {
    const quantity = cents(portion.servings * (from.serving?.quantity ?? 1));
    return { servings: 1, amounts: { ...Object.fromEntries(entries.map(([foodId, amount]) => [flexibleKey(from.recipeId, foodId), amount])), [from.recipeId]: quantity } };
  }
  // None of the only dish of a meal is not a serving of it.
  const quantity = portion.amounts[to.recipeId] ?? 0;
  if (quantity === 0) return null;
  const own = flexibleKey(to.recipeId, '');
  return {
    servings: Math.min(SERVING_MAX, Math.max(SERVING_MIN, quantity / (to.serving?.quantity ?? 1))),
    amounts: Object.fromEntries(entries.flatMap(([key, amount]) => (key.startsWith(own) ? [[key.slice(own.length), amount] as const] : []))),
  };
}

/**
 * The portion of a member in the meal the service answered with, when it was asked with `before` on screen and it is `now`
 * what is there: only what the person changed while it worked goes on top of `given`, their portion in the answer
 * (DEC-2770). `touched` has the keys of the items and ingredients they changed: the rest may differ only because it followed
 * a bar, rounded at each step of the drag, and then it follows again from the answer.
 */
export function rebased(from: MenuMeal, to: MenuMeal, before: Portion, now: Portion, given: Portion, touched: ReadonlySet<string>): Portion {
  const then = inFormOf(from, to, before);
  const wanted = inFormOf(from, to, now);
  if (!then || !wanted) return given;
  const toPlate = !from.items && !!to.items;
  const own = flexibleKey(to.recipeId, '');
  // The serving of a dish alone is the quantity of its item in the plate.
  const keys = new Set([...touched].map((key) => (toPlate ? flexibleKey(from.recipeId, key) : from.items && !to.items && key.startsWith(own) ? key.slice(own.length) : key)));
  if (toPlate && now.servings !== before.servings) keys.add(from.recipeId);
  let out = wanted.servings === then.servings ? given : withServings(given, wanted.servings, to.items);
  for (const item of to.items ?? []) if (keys.has(item.itemId)) out = withQuantity(out, item, wanted.amounts[item.itemId]!);
  for (const key of keys) if (key in out.amounts && key in wanted.amounts) out = withAmount(out, key, wanted.amounts[key]!);
  return out;
}

export const samePortion = (a: Portion, b: Portion): boolean => a.servings === b.servings && Object.keys(a.amounts).every((key) => a.amounts[key] === b.amounts[key]);

/** Set by hand and saved: "Voltar ao calculado" has something to undo. */
export const isManual = (meal: MenuMeal, memberId: string): boolean => {
  const mine = (list: ReadonlyArray<{ readonly memberId: string; readonly manual?: boolean | undefined }>) => list.some((m) => m.memberId === memberId && m.manual);
  return mine(meal.servings) || [meal, ...(meal.items ?? [])].some((d) => (d.flexibleIngredients ?? []).some((i) => mine(i.members))) || (meal.items ?? []).some((i) => mine(i.members));
};

/** What was set by hand, as CMD-UpdateMenuMeal and the preview of the adjust take it. */
export interface HandChanges {
  readonly servings: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>;
  readonly itemAmounts: ReadonlyArray<{ readonly memberId: string; readonly itemId: string; readonly quantity: number }>;
  readonly ingredientAmounts: ReadonlyArray<{ readonly memberId: string; readonly itemId?: string; readonly foodId: string; readonly amount: number }>;
}
export const NO_CHANGES: HandChanges = { servings: [], itemAmounts: [], ingredientAmounts: [] };

const only = ({ servings, itemAmounts, ingredientAmounts }: HandChanges, fits: (change: { readonly memberId: string; readonly itemId?: string }) => boolean): HandChanges => ({
  servings: servings.filter(fits),
  itemAmounts: itemAmounts.filter(fits),
  ingredientAmounts: ingredientAmounts.filter(fits),
});
export const withoutMember = (changes: HandChanges, memberId: string) => only(changes, (c) => c.memberId !== memberId);

/** The changes of a member after the ones already sent in a preview: another serving of the plate says everything again. */
export function withChanges(sent: HandChanges, memberId: string, next: HandChanges): HandChanges {
  const base = next.servings.length > 0 ? withoutMember(sent, memberId) : sent;
  const key = (c: { readonly memberId: string; readonly itemId?: string; readonly foodId?: string }) => [c.memberId, c.itemId, c.foodId].join('|');
  const join = <T extends Parameters<typeof key>[0]>(before: ReadonlyArray<T>, after: ReadonlyArray<T>): T[] => [...before.filter((b) => !after.some((a) => key(a) === key(b))), ...after];
  return { servings: join(base.servings, next.servings), itemAmounts: join(base.itemAmounts, next.itemAmounts), ingredientAmounts: join(base.ingredientAmounts, next.ingredientAmounts) };
}

/** The changes that still count with these items. What was set of a dish alone is now of that item of the plate. */
export function changesOn(changes: HandChanges, shown: MenuMeal, items: ReadonlyArray<PickedItem>): HandChanges {
  const { recipeId: itemId } = shown;
  const ofPlate = shown.items
    ? changes
    : {
        servings: [],
        itemAmounts: changes.servings.map((s) => ({ memberId: s.memberId, itemId, quantity: cents(s.servings * (shown.serving?.quantity ?? 1)) })),
        ingredientAmounts: changes.ingredientAmounts.map((i) => ({ ...i, itemId })),
      };
  return only(ofPlate, (c) => c.itemId === undefined || items.some((i) => i.itemId === c.itemId));
}

/** Whether the service works the plate out again with these items: every change but one item in the place of another (RN-ALI-CARDAPIO-009). */
export function reworks(meal: MenuMeal, items: ReadonlyArray<PickedItem>): boolean {
  const before = itemsOf(meal);
  const other = items.filter((i, n) => before[n]?.itemId !== i.itemId || before[n]?.quantity !== i.quantity || before[n]?.measureId !== i.measureId);
  return items.length !== before.length || other.length > 1 || other.some((i) => before.some((b) => b.itemId === i.itemId));
}

/**
 * What CMD-UpdateMenuMeal needs to leave the member with `portion`, starting from what the service calculated. With `whole`,
 * everything on the plate is said, for a command in which the service would work out again what is not.
 */
export function changesOf(meal: MenuMeal, memberId: string, calculated: Portion, portion: Portion, whole = false): HandChanges {
  const moved = whole || portion.servings !== calculated.servings;
  // With another serving, the flexible ingredients go as they are on screen: the service does not choose others for them.
  const ingredients = (dish: Pick<MenuItem, 'flexibleIngredients'>, itemId?: string) =>
    (dish.flexibleIngredients ?? []).flatMap(({ foodId }) => {
      const key = itemId ? flexibleKey(itemId, foodId) : foodId;
      const amount = portion.amounts[key]!;
      return moved || amount !== calculated.amounts[key] ? [{ memberId, ...(itemId ? { itemId } : {}), foodId, amount }] : [];
    });
  return {
    servings: moved ? [{ memberId, servings: portion.servings }] : [],
    itemAmounts: (meal.items ?? []).flatMap((item) => {
      const quantity = portion.amounts[item.itemId]!;
      return quantity !== (moved ? quantityAt(item, portion.servings) : calculated.amounts[item.itemId]) ? [{ memberId, itemId: item.itemId, quantity }] : [];
    }),
    // Of an item the member does not eat, the service keeps no ingredient.
    ingredientAmounts: meal.items ? meal.items.flatMap((item) => (portion.amounts[item.itemId]! > 0 ? ingredients(item, item.itemId) : [])) : ingredients(meal),
  };
}

export const SERVING_BAR: BarScale = { min: SERVING_MIN, max: SERVING_MAX, step: 0.25, mark: 1 };

/** 0 to 3 times the picked quantity; the mark is what one serving of the plate has (RN-ALI-CARDAPIO-026 e). */
export const itemBar = (item: Measured): BarScale => {
  const step = stepOf(item);
  return { min: 0, max: Math.min(Math.ceil((item.quantity * 3) / step - 1e-6), Math.floor(QUANTITY_MAX / step)) * step, step, mark: item.quantity };
};

/** 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure. The mark follows the serving. */
export function ingredientBar({ amountPerServing, measure }: Pick<FlexibleIngredient, 'amountPerServing' | 'measure'>, servings: number): BarScale {
  const mark = amountPerServing * servings;
  const step = measure ? measure.baseAmount / 4 : 5;
  return { min: 0, max: Math.ceil((mark * 3) / step - 1e-6) * step, step, mark: cents(mark) };
}

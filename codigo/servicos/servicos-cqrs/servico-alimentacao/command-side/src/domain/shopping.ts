// The family's shopping list (capability lista-de-compras, RN-ALI-COMPRAS-001 to -016): one permanent list, with what
// is to buy, in the family's order, and what was bought. A menu line is a food whose amount is what the approved menus
// ask for minus what was already bought for each week; a written line is free text. Pure rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { addDays } from './dates.ts';
import { computeFromBasis } from './diary.ts';
import { round2 } from './food.ts';
import { partsOfMeal, type MealPart } from './menu-items.ts';
import type { WeeklyMenu } from './menu.ts';
import { CATEGORIES, UNIVERSAL_MEASURES } from './reference-data.ts';

/** One list per family (RN-ALI-COMPRAS-001): its record always has this id. */
export const LIST_ID = 'list';
/** RN-ALI-COMPRAS-016: limit for who writes; the menu's foods go in anyway. */
export const TO_BUY_MAX = 300;
/** RN-ALI-COMPRAS-012: a bought item goes away by itself 30 days after it was checked. */
export const CHECKED_DAYS = 30;
/** Keeps the record well under the 400 KB of a DynamoDB item (DEC-1221): the oldest bought items go first. */
export const CHECKED_MAX = 600;
/** How long "Desfazer" still finds what was removed or cleared (CMD-RestoreShoppingItems). */
export const RESTORE_HOURS = 24;

/** A measure of the food itself ("grande", "caixinha"), when it is one to buy by. */
export interface OwnMeasure {
  readonly measureId: string;
  readonly measureName: string;
  readonly baseAmount: number;
}

/** What the meals of a week ask of one food, in grams or milliliters. */
export interface FoodNeed {
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly amount: number;
  /** The measure every recipe of the week uses for this food, or null (RN-ALI-COMPRAS-006). */
  readonly measure: OwnMeasure | null;
}

interface WeekState {
  /** Day of the first approval: the days before it are not counted (RN-ALI-COMPRAS-003). */
  readonly from: string;
  readonly asked: ReadonlyArray<FoodNeed>;
  /** Amount already bought for the week, per food. Clearing the bought items does not change it. */
  readonly bought: Readonly<Record<string, number>>;
  /** Foods someone removed or rewrote: they do not come back in this week (RN-ALI-COMPRAS-008). */
  readonly dismissed: ReadonlyArray<string>;
}

export interface WrittenItem {
  readonly itemId: string;
  readonly kind: 'written';
  readonly text: string;
  readonly checkedAt?: string;
}

export interface MenuItem {
  readonly itemId: string;
  readonly kind: 'menu';
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly measure: OwnMeasure | null;
  /** Amount per week (Monday): a week that ended takes its amount out of the line (RN-ALI-COMPRAS-009). */
  readonly weeks: Readonly<Record<string, number>>;
  /** Amount of an item unchecked when no menu asks for it anymore: it stays until someone checks or removes it. */
  readonly loose: number;
  readonly checkedAt?: string;
}

export type ShoppingItem = WrittenItem | MenuItem;

interface Removed {
  readonly item: ShoppingItem;
  /** Place in "a comprar"; null for a bought item, whose place is its date. */
  readonly index: number | null;
  readonly at: string;
}

export interface ShoppingList {
  readonly familyId: string;
  readonly weeks: Readonly<Record<string, WeekState>>;
  readonly toBuy: ReadonlyArray<ShoppingItem>;
  /** Last checked first. */
  readonly checked: ReadonlyArray<ShoppingItem>;
  readonly removed: ReadonlyArray<Removed>;
  readonly updatedAt: string;
  readonly version: number;
}

const fail = (code: string, message: string, status = 422): never => {
  throw new DomainError(code, message, status);
};
const notFound = (): never => fail('shopping-item-not-found', 'The item is not on the list.', 404);

const EPSILON = 0.005;
const round4 = (n: number) => Math.round(n * 10_000) / 10_000;
const hoursBefore = (now: Date, hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();

export const weekEnded = (weekStart: string, today: string): boolean => addDays(weekStart, 6) < today;

/** Cups, spoons and ladles measure food in the kitchen, not in the market: those amounts are shown in g or mL. */
const KITCHEN = /x[ií]cara|colher|concha|escumadeira|cup|spoon|ladle/i;

/** The measure of a food to buy by; null for grams, universal measures, the label's serving and kitchen measures. */
export const buyingMeasure = (measure: OwnMeasure): OwnMeasure | null =>
  measure.measureId in UNIVERSAL_MEASURES || measure.measureName === 'serving' || KITCHEN.test(measure.measureName) ? null : measure;

const sameMeasure = (a: OwnMeasure | null, b: OwnMeasure | null) => (a && b && a.measureId === b.measureId && a.baseAmount === b.baseAmount ? a : null);

/** Foods of one dish of a planned meal: the ingredients of the recipe or composite food, or the marked food, times what each member eats. */
const needsOfPart = ({ recipe, servings }: MealPart): FoodNeed[] => {
  const portions = servings.reduce((sum, s) => sum + s.servings, 0);
  if (recipe.food && !recipe.ingredientsPerServing) {
    const { basis, measureId, quantity } = recipe.food;
    const measure = basis.measures.find((m) => m.measureId === measureId)!;
    const amount = (computeFromBasis(basis, measureId, quantity).baseAmount as number) * portions;
    return [{ foodId: recipe.recipeId, name: recipe.name, unit: basis.unit, amount, measure: buyingMeasure({ measureId, measureName: measure.name, baseAmount: measure.baseAmount }) }];
  }
  return (recipe.ingredientsPerServing ?? []).map(({ amount, partOf, ...food }) => {
    // RN-ALI-CARDAPIO-017: a flexible ingredient counts as the menu adjusted it for each member. What came out of a
    // composite one follows it in proportion.
    const whole = partOf === undefined ? amount : (recipe.flexibleIngredients?.find((i) => i.foodId === partOf)?.amount ?? amount);
    const eaten = (s: MealPart['servings'][number]) => {
      const adjusted = s.ingredientAmounts?.[partOf ?? food.foodId];
      return adjusted === undefined ? amount * s.servings : (adjusted * amount) / whole;
    };
    return { ...food, amount: servings.reduce((sum, s) => sum + eaten(s), 0) };
  });
};

/** RN-ALI-COMPRAS-003 to -005: what the menu asks for from `from` on, one entry per food. */
export function needsOf(menu: Pick<WeeklyMenu, 'meals'>, from: string): FoodNeed[] {
  const byFood = new Map<string, FoodNeed>();
  for (const need of menu.meals.filter((m) => m.date >= from).flatMap(partsOfMeal).flatMap(needsOfPart)) {
    const seen = byFood.get(need.foodId);
    byFood.set(need.foodId, seen ? { ...seen, amount: seen.amount + need.amount, measure: sameMeasure(seen.measure, need.measure) } : need);
  }
  return [...byFood.values()].map((n) => ({ ...n, amount: round4(n.amount) }));
}

/** RN-ALI-COMPRAS-006: the amount the app shows, always rounded up. It is also what counts as bought. */
export function shownAmount(amount: number, measure: OwnMeasure | null): number {
  const up = (step: number) => round2(Math.ceil(amount / step - EPSILON) * step);
  if (measure) return up(measure.baseAmount);
  return amount > 1000 ? up(10) : up(5);
}

const totalOf = (item: MenuItem): number => Object.values(item.weeks).reduce((a, b) => a + b, item.loose);

export const emptyList = (familyId: string, now: Date): ShoppingList => ({ familyId, weeks: {}, toBuy: [], checked: [], removed: [], updatedAt: now.toISOString(), version: 0 });

/** Takes out what time took out: ended weeks, bought items of 30 days ago and removals too old to undo. */
export function settle(list: ShoppingList, today: string, now: Date): ShoppingList {
  const alive = Object.entries(list.weeks).filter(([week]) => !weekEnded(week, today));
  const checkedSince = hoursBefore(now, CHECKED_DAYS * 24);
  const removedSince = hoursBefore(now, RESTORE_HOURS);
  return reconcile({
    ...list,
    weeks: Object.fromEntries(alive),
    checked: list.checked.filter((i) => i.checkedAt! > checkedSince).slice(0, CHECKED_MAX),
    removed: list.removed.filter((r) => r.at > removedSince).slice(-CHECKED_MAX),
  });
}

/** RN-ALI-COMPRAS-007: what each week still needs of a food. */
const remaining = (list: ShoppingList, foodId: string): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const [week, state] of Object.entries(list.weeks)) {
    if (state.dismissed.includes(foodId)) continue;
    const left = round4((state.asked.find((n) => n.foodId === foodId)?.amount ?? 0) - (state.bought[foodId] ?? 0));
    if (left > EPSILON) out[week] = left;
  }
  return out;
};

/** Foods of the approved menus without a line yet: who saves the list needs their categories to place them. */
export const newFoods = (list: ShoppingList): FoodNeed[] => {
  const lines = new Set(list.toBuy.flatMap((i) => (i.kind === 'menu' ? [i.foodId] : [])));
  const found = new Map<string, FoodNeed>();
  for (const need of Object.values(list.weeks).flatMap((w) => w.asked)) {
    if (!lines.has(need.foodId) && Object.keys(remaining(list, need.foodId)).length > 0) found.set(need.foodId, need);
  }
  return [...found.values()];
};

/** Recomputes the menu lines in place: they grow, shrink or leave. New foods only come in with `addNewFoods`. */
function reconcile(list: ShoppingList): ShoppingList {
  const asked = Object.values(list.weeks).flatMap((w) => w.asked);
  const toBuy = list.toBuy.flatMap((item): ShoppingItem[] => {
    if (item.kind === 'written') return [item];
    const weeks = remaining(list, item.foodId);
    const needs = asked.filter((n) => n.foodId === item.foodId);
    const measure = needs.length > 0 ? needs.map((n) => n.measure).reduce(sameMeasure) : item.measure;
    const next = { ...item, weeks, measure };
    return totalOf(next) > EPSILON ? [next] : [];
  });
  return { ...list, toBuy };
}

const categoryOrder = (category: string | null | undefined) => {
  const at = (CATEGORIES as readonly string[]).indexOf(category ?? 'other');
  return at < 0 ? CATEGORIES.length : at;
};

/** RN-ALI-COMPRAS-011: the menu's new foods go after what is already there, in the order of the categories. */
export function addNewFoods(list: ShoppingList, categoryOf: (foodId: string) => string | null | undefined, nextId: () => string): ShoppingList {
  const foods = newFoods(list).sort((a, b) => categoryOrder(categoryOf(a.foodId)) - categoryOrder(categoryOf(b.foodId)) || a.name.localeCompare(b.name, 'pt-BR'));
  const lines = foods.map((n): MenuItem => ({ itemId: nextId(), kind: 'menu', foodId: n.foodId, name: n.name, unit: n.unit, measure: n.measure, weeks: {}, loose: 0 }));
  // A line without amount yet: `reconcile` fills it.
  return reconcile({ ...list, toBuy: [...list.toBuy, ...lines] });
}

/** RN-ALI-COMPRAS-003, -007: an approved menu says what its week asks for, from the first approval on. */
export function placeMenu(list: ShoppingList, menu: Pick<WeeklyMenu, 'weekStart' | 'meals'>, today: string): ShoppingList {
  const current = list.weeks[menu.weekStart];
  const from = current?.from ?? (today > menu.weekStart ? today : menu.weekStart);
  const week: WeekState = { bought: {}, dismissed: [], ...current, from, asked: needsOf(menu, from) };
  return reconcile({ ...list, weeks: { ...list.weeks, [menu.weekStart]: week } });
}

/**
 * RN-ALI-COMPRAS-007 after somebody left the family: the weeks already on the list ask for what their approved menus ask
 * for now. A week back to draft stays as it was, and so does one whose menu is from before the list and has no ingredients.
 */
export function followMenus(list: ShoppingList, menus: ReadonlyArray<Pick<WeeklyMenu, 'weekStart' | 'meals' | 'status'>>): ShoppingList {
  const complete = ({ meals }: Pick<WeeklyMenu, 'meals'>) => meals.every((m) => m.items || m.recipe.food || m.recipe.ingredientsPerServing);
  const current = menus.filter((menu) => menu.status === 'approved' && list.weeks[menu.weekStart] && complete(menu));
  return current.reduce((followed, menu) => placeMenu(followed, menu, menu.weekStart), list);
}

const toBuyIndex = (list: ShoppingList, itemId: string): number => {
  const index = list.toBuy.findIndex((i) => i.itemId === itemId);
  return index < 0 ? notFound() : index;
};

const cleanText = (text: string): string => {
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > 120) fail('invalid-text', 'The text has 1 to 120 characters.');
  return trimmed;
};

/** RF-ALI-COMPRAS-004: written items go to the end, up to 300 to buy (RN-ALI-COMPRAS-016). */
export function addItems(list: ShoppingList, texts: ReadonlyArray<string>, nextId: () => string): { readonly list: ShoppingList; readonly itemIds: string[] } {
  if (list.toBuy.length + texts.length > TO_BUY_MAX) fail('shopping-list-full', `The list has up to ${TO_BUY_MAX} items to buy.`, 409);
  const items = texts.map((text): WrittenItem => ({ itemId: nextId(), kind: 'written', text: cleanText(text) }));
  return { list: { ...list, toBuy: [...list.toBuy, ...items] }, itemIds: items.map((i) => i.itemId) };
}

const setDismissed = (list: ShoppingList, item: MenuItem, dismissed: boolean): ShoppingList => ({
  ...list,
  weeks: Object.fromEntries(
    Object.entries(list.weeks).map(([week, state]) => {
      if (!(week in item.weeks)) return [week, state];
      const others = state.dismissed.filter((id) => id !== item.foodId);
      return [week, { ...state, dismissed: dismissed ? [...others, item.foodId] : others }];
    }),
  ),
});

/** RF-ALI-COMPRAS-004: a menu item that someone rewrites becomes a written one, and the food leaves the week. */
export function editItem(list: ShoppingList, itemId: string, text: string): ShoppingList {
  const index = toBuyIndex(list, itemId);
  const item = list.toBuy[index]!;
  const written: WrittenItem = { itemId, kind: 'written', text: cleanText(text) };
  const next = { ...list, toBuy: list.toBuy.with(index, written) };
  return item.kind === 'menu' ? setDismissed(next, item, true) : next;
}

/** RF-ALI-COMPRAS-006: puts the item right before another one, or at the end. */
export function moveItem(list: ShoppingList, itemId: string, beforeItemId: string | null): ShoppingList {
  const item = list.toBuy[toBuyIndex(list, itemId)]!;
  if (beforeItemId === itemId) return list;
  const others = list.toBuy.filter((i) => i !== item);
  const at = beforeItemId === null ? others.length : others.findIndex((i) => i.itemId === beforeItemId);
  if (at < 0) return notFound();
  return { ...list, toBuy: others.toSpliced(at, 0, item) };
}

/** Adds (`sign` 1) or takes back (-1) what an item bought for each week. */
const countBought = (list: ShoppingList, item: MenuItem, sign: 1 | -1): ShoppingList => ({
  ...list,
  weeks: Object.fromEntries(
    Object.entries(list.weeks).map(([week, state]) => {
      const amount = item.weeks[week];
      if (amount === undefined) return [week, state];
      return [week, { ...state, bought: { ...state.bought, [item.foodId]: Math.max(0, round4((state.bought[item.foodId] ?? 0) + sign * amount)) } }];
    }),
  ),
});

/** The line as it was shown: the rounding up goes to its first week, so the menu does not ask for crumbs later. */
const asShown = (item: MenuItem): MenuItem => {
  const total = totalOf(item);
  const extra = round4(shownAmount(total, item.measure) - total);
  const [first] = Object.keys(item.weeks).sort();
  return first ? { ...item, weeks: { ...item.weeks, [first]: round4(item.weeks[first]! + extra) } } : { ...item, loose: round4(item.loose + extra) };
};

const checkOne = (list: ShoppingList, itemId: string, now: Date): ShoppingList => {
  const item = list.toBuy.find((i) => i.itemId === itemId);
  if (!item) return list;
  const bought = { ...(item.kind === 'menu' ? asShown(item) : item), checkedAt: now.toISOString() };
  const next = { ...list, toBuy: list.toBuy.filter((i) => i !== item), checked: [bought, ...list.checked] };
  return bought.kind === 'menu' ? countBought(next, bought, 1) : next;
};

const uncheckOne = (list: ShoppingList, itemId: string): ShoppingList => {
  const found = list.checked.find((i) => i.itemId === itemId);
  if (!found) return list;
  const { checkedAt: _checkedAt, ...item } = found;
  const next = { ...list, checked: list.checked.filter((i) => i !== found) };
  if (item.kind === 'written') return { ...next, toBuy: [...next.toBuy, item] };
  const back = countBought(next, item, -1);
  // One food, one line: with a line already there, the amount goes back to it (RN-ALI-COMPRAS-010).
  const line = back.toBuy.find((i) => i.kind === 'menu' && i.foodId === item.foodId) as MenuItem | undefined;
  const asked = Object.keys(remaining(back, item.foodId)).length > 0;
  const loose = round4((line?.loose ?? 0) + (asked ? item.loose : totalOf(item)));
  const toBuy = line ? back.toBuy.map((i) => (i === line ? { ...line, loose } : i)) : [...back.toBuy, { ...item, loose }];
  return reconcile({ ...back, toBuy });
};

/**
 * RF-ALI-COMPRAS-005: checked items go to the top of the bought ones; unchecked ones go back to the end. An item
 * someone else already moved or removed is skipped; 404 only when none of them is on the list.
 */
export function setChecked(list: ShoppingList, itemIds: ReadonlyArray<string>, checked: boolean, now: Date): ShoppingList {
  const known = new Set([...list.toBuy, ...list.checked].map((i) => i.itemId));
  if (!itemIds.some((id) => known.has(id))) return notFound();
  const next = itemIds.reduce((l, id) => (checked ? checkOne(l, id, now) : uncheckOne(l, id)), list);
  return { ...next, checked: next.checked.slice(0, CHECKED_MAX) };
}

/** RF-ALI-COMPRAS-004: "já tenho em casa": the menu's food does not come back in the week (RN-ALI-COMPRAS-008). */
export function removeItem(list: ShoppingList, itemId: string, now: Date): ShoppingList {
  const at = now.toISOString();
  const bought = list.checked.find((i) => i.itemId === itemId);
  if (bought) return { ...list, checked: list.checked.filter((i) => i !== bought), removed: [...list.removed, { item: bought, index: null, at }] };
  const index = toBuyIndex(list, itemId);
  const item = list.toBuy[index]!;
  const next = { ...list, toBuy: list.toBuy.toSpliced(index, 1), removed: [...list.removed, { item, index, at }] };
  return item.kind === 'menu' ? setDismissed(next, item, true) : next;
}

/** RF-ALI-COMPRAS-007: what was bought still counts for the week, so the menu does not ask for it again. */
export function clearChecked(list: ShoppingList, now: Date): { readonly list: ShoppingList; readonly itemIds: string[] } {
  const at = now.toISOString();
  return {
    list: { ...list, checked: [], removed: [...list.removed, ...list.checked.map((item) => ({ item, index: null, at }))].slice(-CHECKED_MAX) },
    itemIds: list.checked.map((i) => i.itemId),
  };
}

/** "Desfazer": each item goes back to where it was. */
export function restoreItems(list: ShoppingList, itemIds: ReadonlyArray<string>): ShoppingList {
  const back = list.removed.filter((r) => itemIds.includes(r.item.itemId));
  if (back.length === 0) return notFound();
  let next: ShoppingList = { ...list, removed: list.removed.filter((r) => !back.includes(r)) };
  for (const { item, index } of back) {
    if (index === null) {
      next = { ...next, checked: [...next.checked, item].sort((a, b) => b.checkedAt!.localeCompare(a.checkedAt!)) };
      continue;
    }
    if (item.kind === 'menu') next = setDismissed(next, item, false);
    const line = item.kind === 'menu' && next.toBuy.some((i) => i.kind === 'menu' && i.foodId === item.foodId);
    if (!line) next = { ...next, toBuy: next.toBuy.toSpliced(index, 0, item) };
  }
  return reconcile(next);
}

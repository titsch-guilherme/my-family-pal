// Daily foods of a member (RN-ALI-MACRO-017): what he eats every day outside the menu's meals. The menu takes them off his
// target (RN-ALI-CARDAPIO-016). Pure rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { checkQuantity, computeFromBasis, foodBasis } from './diary.ts';
import type { FoodValues, Macros } from './food.ts';

export const DAILY_FOODS_MAX = 20;

export interface DailyFood {
  readonly foodId: string;
  readonly measureId: string;
  /** A measure of the food itself, which it can lose, and not a universal one. */
  readonly ownMeasure: boolean;
  readonly quantity: number;
  /** Grams or milliliters when it was set: what counts if the food loses the measure. */
  readonly baseAmount: number;
}

/** One record per member. It outlives the target and counts again with the next one (RN-ALI-MACRO-017). */
export interface MemberDailyFoods {
  readonly familyId: string;
  readonly memberId: string;
  readonly items: ReadonlyArray<DailyFood>;
  readonly changedBy: string;
  readonly changedAt: string;
  readonly version: number;
}

export function dailyFoodOf(foodId: string, food: FoodValues, amount: { readonly measureId: string; readonly quantity: number }): DailyFood {
  const quantity = checkQuantity(amount.quantity);
  const { measureId, baseAmount } = computeFromBasis(foodBasis(food), amount.measureId, quantity);
  return { foodId, measureId, ownMeasure: food.measures.some((m) => m.measureId === measureId), quantity, baseAmount: baseAmount as number };
}

/** The list with the food set (each food once, in its place) or, without `next`, taken off. */
export function withDailyFood(items: ReadonlyArray<DailyFood>, foodId: string, next: DailyFood | null): ReadonlyArray<DailyFood> {
  if (!next) return items.filter((i) => i.foodId !== foodId);
  if (items.some((i) => i.foodId === foodId)) return items.map((i) => (i.foodId === foodId ? next : i));
  if (items.length >= DAILY_FOODS_MAX) throw new DomainError('too-many-daily-foods', `A member has at most ${DAILY_FOODS_MAX} daily foods.`);
  return [...items, next];
}

/** What the item is worth with the food as it is now. */
export function dailyFoodValues(item: DailyFood, food: FoodValues): Macros {
  const basis = foodBasis(food);
  const amount = basis.measures.some((m) => m.measureId === item.measureId)
    ? computeFromBasis(basis, item.measureId, item.quantity)
    : computeFromBasis(basis, basis.unit === 'mL' ? 'milliliter' : 'gram', item.baseAmount);
  return amount.values;
}

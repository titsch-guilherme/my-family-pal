// The products the families registered, as the operators review them (RF-BKO-CATBASE-006, RN-BKO-CATBASE-009).
import { withoutZeros, type ListedBaseFood } from './base-catalog.ts';
import { normalize, type FoodState, type Macros } from './food-view.ts';

/** The record the command side keeps (`CATALOG#suggestions`): how many families, never which ones. */
export interface StoredSuggestion {
  readonly suggestionId: string;
  readonly state: 'pending' | 'approved' | 'rejected' | 'duplicate';
  readonly values: { readonly name: string; readonly brand: string | null; readonly barcode: string | null; readonly state: FoodState; readonly per100: Macros };
  readonly families: number;
  readonly firstSeenAt: string;
}

const nameKey = ({ name, brand }: { readonly name: string; readonly brand: string | null }): string => [name, brand ?? ''].map(normalize).join('|');

/** Finds the item a suggestion seems to repeat: the same code, or else the same name and brand. */
export const duplicateFinder = (foods: ReadonlyArray<ListedBaseFood>) => {
  const byCode = new Map(foods.flatMap(({ barcode, foodId }) => (barcode === null ? [] : [[withoutZeros(barcode), foodId] as const])));
  const byName = new Map(foods.map((food) => [nameKey(food), food.foodId]));
  return ({ values }: StoredSuggestion): string | null => (values.barcode === null ? undefined : byCode.get(withoutZeros(values.barcode))) ?? byName.get(nameKey(values)) ?? null;
};

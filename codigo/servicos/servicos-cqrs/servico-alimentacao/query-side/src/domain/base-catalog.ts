// What the operators see of the base catalog (RF-BKO-CATBASE-001, -005, -008; RN-BKO-CATBASE-002, -005, -008).
import { normalize, searchText, type BaseFoodView, type FoodState } from './food-view.ts';

/** RN-BKO-CATBASE-002. */
export type BaseOrigin = 'usda' | 'open-food-facts' | 'reviewed-suggestion' | 'team';

export interface ManagedBaseFood extends BaseFoodView {
  readonly origin: BaseOrigin;
  /** 1 until an operator changes the item. */
  readonly version: number;
  readonly updatedAt: string | undefined;
  /** Last time the load wrote the item; `undefined` when an operator created it. */
  readonly loadedAt: string | undefined;
}

/** What the search and its filters use of an item. */
export type ListedBaseFood = Omit<ManagedBaseFood, 'nutrientsPer100' | 'measures' | 'defaultMeasureId' | 'allergens' | 'notForDiets'>;

/** The load names the dataset (`usda-foundation`); the backoffice, the origin itself. */
export const originOf = (source: string | undefined): BaseOrigin => {
  if (source?.startsWith('usda')) return 'usda';
  return source === 'open-food-facts' || source === 'reviewed-suggestion' ? source : 'team';
};

export interface HistoryEntry {
  readonly version: number;
  readonly at: string;
  readonly operatorName: string;
  readonly channel: 'web' | 'api' | 'mcp';
  readonly batchId: string | null;
  readonly reason: string;
  readonly changes: ReadonlyArray<{ readonly field: string; readonly before: unknown; readonly after: unknown }>;
}

export interface BaseFoodFilter {
  /** Name in either language, brand, barcode or id. */
  readonly term?: string | undefined;
  readonly status?: 'active' | 'inactive' | 'any' | undefined;
  readonly verified?: boolean | undefined;
  readonly origin?: BaseOrigin | undefined;
  readonly category?: string | undefined;
}

/** A UPC-A is read with or without the zero that makes it an EAN-13. */
export const withoutZeros = (barcode: string): string => barcode.replace(/^0+/, '');

const found = (food: ListedBaseFood, term: string, words: ReadonlyArray<string>): boolean => {
  if (food.foodId === term || (food.barcode !== null && withoutZeros(food.barcode) === withoutZeros(term))) return true;
  const text = searchText(`${food.name} ${food.names?.['pt-BR'] ?? ''} ${food.brand ?? ''}`);
  return words.length > 0 && words.every((word) => text.includes(word));
};

/** The items that meet every filter, by name. */
export const filterBaseFoods = (foods: ReadonlyArray<ListedBaseFood>, { term, status = 'any', verified, origin, category }: BaseFoodFilter): ListedBaseFood[] => {
  const typed = term?.trim();
  const words = searchText(typed ?? '').split(' ').filter((word) => word !== '');
  return foods
    .filter(
      (food) =>
        (status === 'any' || food.active === (status === 'active')) &&
        (verified === undefined || food.verified === verified) &&
        (origin === undefined || food.origin === origin) &&
        (category === undefined || categoryOf(food) === category) &&
        (typed === undefined || found(food, typed, words)),
    )
    .map((food) => ({ food, key: normalize(food.name) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.food.foodId < b.food.foodId ? -1 : 1))
    .map(({ food }) => food);
};

export const categoryOf = ({ category }: Pick<BaseFoodView, 'category'>): string => category ?? 'other';

/** The same rounding as the correction (`round1`): a value sent back as shown must not count as a change. `toFixed` differs (2.15). */
const rounded = (value: number, decimals: number): number => Math.round(value * 10 ** decimals) / 10 ** decimals;

export interface BaseFoodSummary {
  readonly baseFoodId: string;
  readonly name: string;
  readonly brand: string | null;
  readonly barcode: string | null;
  readonly category: string;
  readonly origin: BaseOrigin;
  readonly status: 'active' | 'inactive';
  readonly verified: boolean;
  readonly energyKcalPer100: number;
  readonly state: FoodState;
  readonly version: number;
}

const statusOf = ({ active }: Pick<BaseFoodView, 'active'>): BaseFoodSummary['status'] => (active ? 'active' : 'inactive');

export const summaryOf = (food: ListedBaseFood): BaseFoodSummary => ({
  baseFoodId: food.foodId,
  name: food.name,
  brand: food.brand,
  barcode: food.barcode,
  category: categoryOf(food),
  origin: food.origin,
  status: statusOf(food),
  verified: food.verified,
  energyKcalPer100: rounded(food.per100.kcal, 1),
  state: food.state,
  version: food.version,
});

/** The item with every field, in the precision the operators correct it. */
export const detailOf = (food: ManagedBaseFood) => ({
  baseFoodId: food.foodId,
  origin: food.origin,
  status: statusOf(food),
  verified: food.verified,
  version: food.version,
  ...(food.updatedAt === undefined ? {} : { updatedAt: food.updatedAt }),
  name: food.name,
  ...(food.brand === null ? {} : { brand: food.brand }),
  ...(food.barcode === null ? {} : { barcode: food.barcode }),
  state: food.state,
  category: categoryOf(food),
  basis: { kind: 'per100' as const },
  values: {
    kcal: rounded(food.per100.kcal, 1),
    proteinG: rounded(food.per100.proteinG, 1),
    carbsG: rounded(food.per100.carbsG, 1),
    fatG: rounded(food.per100.fatG, 1),
  },
  nutrients: Object.fromEntries(Object.entries(food.nutrientsPer100).map(([id, value]) => [id, rounded(value, 2)])),
  measures: food.measures.map(({ measureId, kind, name, baseAmount }) => ({ measureId, kind, ...(name ? { name } : {}), baseAmount: rounded(baseAmount, 2) })),
  allergens: food.allergens,
  notForDiets: food.notForDiets,
});

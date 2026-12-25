// The export of the base catalog (RF-BKO-CATBASE-001): the items a search finds, in the file of a batch, so what the operator
// edits in a spreadsheet goes back as one.
import { MODEL_COLUMNS } from './batch-file.ts';
import type { BaseItem, BaseOrigin } from './base-catalog.ts';
import { toCsv } from './csv.ts';
import { round1, round2 } from './food.ts';

/** The filters of `QRY-AdminSearchBaseFoods`. */
export interface BaseItemFilter {
  /** Name in either language, brand, barcode or id. */
  readonly term?: string | undefined;
  readonly status?: 'active' | 'inactive' | 'any' | undefined;
  readonly verified?: boolean | undefined;
  readonly origin?: BaseOrigin | undefined;
  readonly category?: string | undefined;
}

/** The load names the dataset (`usda-foundation`); the backoffice, the origin itself. */
export const originOf = (source: string | undefined): BaseOrigin => {
  if (source?.startsWith('usda')) return 'usda';
  return source === 'open-food-facts' || source === 'reviewed-suggestion' ? source : 'team';
};

const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
/** Punctuation is a word break. */
const searchText = (text: string): string => plain(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** A UPC-A is read with or without the zero that makes it an EAN-13. */
const withoutZeros = (barcode: string): string => barcode.replace(/^0+/, '');

/**
 * What the operator sees in the list is what the file has: same items and same order as `filterBaseFoods`, in the query side's
 * `base-catalog.ts`. The two sides share no code (ADR-0003), so a change here goes there too.
 */
export function filterItems(items: ReadonlyArray<BaseItem>, { term, status = 'any', verified, origin, category }: BaseItemFilter): BaseItem[] {
  const typed = term?.trim();
  const words = searchText(typed ?? '').split(' ').filter((word) => word !== '');
  const found = (item: BaseItem, wanted: string): boolean => {
    if (item.foodId === wanted || (item.barcode !== null && withoutZeros(item.barcode) === withoutZeros(wanted))) return true;
    const text = searchText(`${item.name} ${item.names?.['pt-BR'] ?? ''} ${item.brand ?? ''}`);
    return words.length > 0 && words.every((word) => text.includes(word));
  };
  return items
    .filter(
      (item) =>
        (status === 'any' || item.active === (status === 'active')) &&
        (verified === undefined || item.verified === verified) &&
        (origin === undefined || originOf(item.source) === origin) &&
        (category === undefined || (item.category ?? 'other') === category) &&
        (typed === undefined || found(item, typed)),
    )
    .map((item) => ({ item, key: plain(item.name) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.item.foodId < b.item.foodId ? -1 : 1))
    .map(({ item }) => item);
}

const cellsOf = (item: BaseItem): Readonly<Record<string, string>> => ({
  op: 'update',
  baseFoodId: item.foodId,
  barcode: item.barcode ?? '',
  origin: originOf(item.source),
  name: item.name,
  brand: item.brand ?? '',
  state: item.state,
  category: item.category ?? '',
  status: item.active ? 'active' : 'inactive',
  kcal: String(round1(item.per100.kcal)),
  proteinG: String(round1(item.per100.proteinG)),
  carbsG: String(round1(item.per100.carbsG)),
  fatG: String(round1(item.per100.fatG)),
  ...Object.fromEntries(Object.entries(item.nutrientsPer100).map(([id, value]) => [`nutrients.${id}`, String(round2(value))])),
  measures: item.measures.map(({ kind, baseAmount, name }) => [kind, round2(baseAmount), ...(name ? [name] : [])].join('=')).join(' | '),
  allergens: item.allergens.join(' | '),
  notForDiets: item.notForDiets.join(' | '),
});

/** One `update` per item: a row nobody edits is a line without changes. */
export const exportOf = (items: ReadonlyArray<BaseItem>): string =>
  toCsv([
    MODEL_COLUMNS,
    ...items.map((item) => {
      const cells = cellsOf(item);
      return MODEL_COLUMNS.map((column) => cells[column] ?? '');
    }),
  ]);

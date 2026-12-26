// Read views of the food catalog (QRY-SearchFoods, QRY-GetFood, QRY-LookupFoodByBarcode). The shapes mirror the
// write model of the command side (family foods) and the base catalog items, as stored.

import { ingredientLines, type RecipeRecord } from './recipe-view.ts';
import { authorOf } from './team.ts';

export type FoodState = 'solid' | 'liquid';
export type Source = 'base' | 'family';
/** Where the data of a base item came from (ADR-0046): the detail credits it, and so does the family's copy. */
export type DataSource = 'usda' | 'open-food-facts';
/** Id of a branded product of Open Food Facts: this and its 14-digit code (RN-ALI-ALIMENTO-022). */
export const BRANDED_PREFIX = 'off-';
/** The id is made of the code, in any of its lengths. */
export const brandedIdOf = (barcode: string): string => `${BRANDED_PREFIX}${barcode.padStart(14, '0')}`;
/** Language of the names of base items (ADR-0075 option D), as in GetExercise. */
export type Locale = 'pt-BR' | 'en-US';

export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

export interface Measure {
  readonly measureId: string;
  readonly kind: string;
  readonly name?: string | undefined;
  readonly baseAmount: number;
}

export interface FoodValues {
  readonly foodId: string;
  readonly name: string;
  readonly brand: string | null;
  readonly barcode: string | null;
  readonly state: FoodState;
  readonly category: string | null;
  readonly per100: Macros;
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly measures: ReadonlyArray<Measure>;
  readonly defaultMeasureId: string | null;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly verified: boolean;
}

export interface BaseFoodView extends FoodValues {
  readonly active: boolean;
  /** The pt-BR name of a base item (machine translation, `translation: machine`); `name` is the en-US one. */
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
}

/** The name of a food in the app language: a base item's pt-BR name when it has one; a family food has only its own. */
export const nameIn = (food: FoodValues & { readonly names?: BaseFoodView['names'] }, locale: Locale | undefined): string =>
  (locale === 'pt-BR' ? food.names?.['pt-BR'] : undefined) ?? food.name;

/** What a composite food is made of (RN-ALI-ALIMENTO-020); its default measure is the serving. */
export interface Composition {
  readonly servingName: string;
  readonly servingMeasureId: string;
  /** Absent when the ingredients make one serving (RN-ALI-ALIMENTO-023). */
  readonly servings?: number;
  readonly ingredients: RecipeRecord['ingredients'];
  readonly partialNutrients: ReadonlyArray<string>;
}

export interface FamilyFoodView extends FoodValues {
  readonly familyId: string;
  readonly fromBaseFoodId: string | null;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly version: number;
  readonly composition?: Composition;
}

export const MIN_SEARCH_LENGTH = 2;

/** RN-ALI-ALIMENTO-007: case and accents are ignored. */
export const normalize = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * A name or a search text as the search compares them: normalized, with punctuation as a word break. "arroz," and
 * "arroz, branco" search as "arroz" and "arroz branco", as the base catalog index already does word by word.
 */
export const searchText = (text: string): string => normalize(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const matches = (food: FoodValues & { readonly names?: BaseFoodView['names'] }, needle: string): boolean =>
  searchText(food.name).includes(needle) ||
  (food.names?.['pt-BR'] !== undefined && searchText(food.names['pt-BR']).includes(needle)) ||
  (food.brand !== null && searchText(food.brand).includes(needle));

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

/** RN-ALI-ALIMENTO-016: share of calories per macro (4/4/9), largest remainder so they add up to 100; 0 when no macro has calories. */
export function calorieSplit(per: Macros): { carbs: number; protein: number; fat: number } {
  const kcal = [per.carbsG * 4, per.proteinG * 4, per.fatG * 9];
  const total = kcal[0]! + kcal[1]! + kcal[2]!;
  if (total <= 0) return { carbs: 0, protein: 0, fat: 0 };
  const raw = kcal.map((k) => (k / total) * 100);
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i]! += 1;
    left -= 1;
  }
  return { carbs: floors[0]!, protein: floors[1]!, fat: floors[2]! };
}

export const defaultMeasureOf = (food: FoodValues): Measure | undefined =>
  food.measures.find((m) => m.measureId === food.defaultMeasureId);

export const scale = (per100: Macros, amount: number): Macros => ({
  kcal: round1((per100.kcal * amount) / 100),
  proteinG: round1((per100.proteinG * amount) / 100),
  carbsG: round1((per100.carbsG * amount) / 100),
  fatG: round1((per100.fatG * amount) / 100),
});

/** Line of the search results (QRY-SearchFoods): values for one default measure, or 100 g/mL. */
export function searchItem(food: FoodValues, source: Source, locale?: Locale) {
  const measure = defaultMeasureOf(food);
  const amount = measure?.baseAmount ?? 100;
  return {
    foodId: food.foodId,
    source,
    name: nameIn(food, locale),
    brand: food.brand,
    verified: source === 'base' ? food.verified : food.verified,
    ...(measure ? { defaultMeasure: measure.name ?? measure.kind, defaultQuantity: 1 } : {}),
    perDefault: scale(food.per100, amount),
    baseAmount: round2(amount),
    baseUnit: food.state === 'liquid' ? ('mL' as const) : ('g' as const),
    ...nutrientsFor(food.nutrientsPer100, amount),
  };
}

/** Optional nutrients of the default measure ("Fibras 2 g" on the list line), only those the food informs. */
function nutrientsFor(per100: Readonly<Record<string, number>> | undefined, amount: number) {
  const entries = Object.entries(per100 ?? {});
  if (entries.length === 0) return {};
  return { nutrients: Object.fromEntries(entries.map(([id, value]) => [id, round2((value * amount) / 100)])) };
}

const compositionOf = ({ servingName, servingMeasureId, servings = 1, ingredients, partialNutrients }: Composition, food: FoodValues) => ({
  servingName,
  servingAmount: food.measures.find((m) => m.measureId === servingMeasureId)!.baseAmount,
  servings,
  ingredients: ingredientLines(ingredients),
  partialNutrients: [...partialNutrients],
});

/** The source by the id of the base item, which a copy keeps for good, even edited (RN-ALI-ALIMENTO-022 f). */
export const dataSourceOf = (baseFoodId: string | null): DataSource | undefined =>
  baseFoodId?.startsWith(BRANDED_PREFIX) ? 'open-food-facts' : baseFoodId?.startsWith('usda-') ? 'usda' : undefined;

/** QRY-GetFood. */
export function foodDetail(food: FoodValues, source: Source, menuMeals: ReadonlyArray<string>, family?: FamilyFoodView, locale?: Locale) {
  const dataSource = dataSourceOf(family ? family.fromBaseFoodId : food.foodId);
  return {
    foodId: food.foodId,
    source,
    ...(dataSource ? { dataSource } : {}),
    name: nameIn(food, locale),
    brand: food.brand,
    state: food.state,
    category: food.category,
    per100: food.per100,
    nutrientsPer100: food.nutrientsPer100,
    measures: food.measures.map((m) => ({ measureId: m.measureId, kind: m.kind, ...(m.name ? { name: m.name } : {}), baseAmount: m.baseAmount })),
    defaultMeasureId: food.defaultMeasureId,
    split: calorieSplit(food.per100),
    allergens: [...food.allergens],
    notForDiets: [...food.notForDiets],
    verified: food.verified,
    barcode: food.barcode,
    menuMeals: [...menuMeals],
    ...(family ? { createdBy: authorOf(family.createdBy), createdAt: family.createdAt } : {}),
    ...(family?.composition ? { composition: compositionOf(family.composition, family) } : {}),
  };
}

export type SearchItem = ReturnType<typeof searchItem>;
export type FoodDetail = ReturnType<typeof foodDetail>;

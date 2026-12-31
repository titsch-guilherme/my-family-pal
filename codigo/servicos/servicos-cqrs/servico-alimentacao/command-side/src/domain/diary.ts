// Food diary (capability diario-alimentar, RF-ALI-DIARIO-*). Pure rules: a diary belongs to one member and one local
// day; an entry copies the calories, macros and nutrients at the moment it is recorded (RN-ALI-DIARIO-001), together
// with the basis needed to recompute them when the quantity or the measure changes (RN-ALI-DIARIO-006), so editing
// or deleting the food or the recipe later never changes past entries.

import { DomainError } from '@mfp/service-kit/errors';
import { round1, round2, type FoodState, type FoodValues, type Macros } from './food.ts';
import { UNIVERSAL_MEASURES } from './reference-data.ts';

/** The five meals of RN-INI-RESUMO-003, always shown by the diary (RN-ALI-DIARIO-002). */
export const MEALS = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'] as const;
export type Meal = (typeof MEALS)[number];

export type EntryKind = 'food' | 'recipe' | 'quick' | 'planned';

/** One measure the entry can be expressed in, frozen with the entry. */
export interface FrozenMeasure {
  readonly measureId: string;
  /** Custom name of the measure, or its kind / universal id (the client translates known ids). */
  readonly name: string;
  readonly baseAmount: number;
}

/** What the entry recomputes from (copied when recorded). */
export type EntryBasis =
  | {
      readonly kind: 'food';
      readonly unit: 'g' | 'mL';
      readonly per100: Macros;
      readonly nutrientsPer100: Readonly<Record<string, number>>;
      readonly measures: ReadonlyArray<FrozenMeasure>;
    }
  | {
      readonly kind: 'recipe';
      readonly perServing: Macros;
      readonly nutrientsPerServing: Readonly<Record<string, number>>;
    };

/** An ingredient of the entry. `values` and `nutrients` are those of `recipeAmount`. */
export interface EntryIngredient {
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly measure: DishIngredient['measure'];
  readonly flexible: boolean;
  /** Grams or milliliters the recipe has in this portion. */
  readonly recipeAmount: number;
  /** What the member ate; 0 when it was taken out, kept so it can go back (RN-ALI-DIARIO-022). */
  readonly amount: number;
  readonly values: Macros;
  readonly nutrients: Readonly<Record<string, number>>;
}

export interface DiaryEntry {
  readonly entryId: string;
  readonly familyId: string;
  readonly memberId: string;
  readonly date: string;
  readonly meal: Meal;
  readonly kind: EntryKind;
  /** Food or recipe it came from; null for quick calories. */
  readonly sourceId: string | null;
  readonly name: string;
  readonly quantity: number | null;
  readonly measureId: string | null;
  readonly measureName: string | null;
  readonly baseAmount: number | null;
  readonly baseUnit: 'g' | 'mL' | null;
  readonly values: Macros;
  readonly nutrients: Readonly<Record<string, number>>;
  /** Allergens and diets of the source, copied too, for the warnings of the day. */
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly basis: EntryBasis | null;
  /**
   * What the dish was made of (RN-ALI-DIARIO-021), for a recipe or a composite food. Absent in a simple food, in quick
   * calories and in the entries from before it.
   */
  readonly ingredients?: ReadonlyArray<EntryIngredient>;
  /** "Comi o planejado" (RN-ALI-DIARIO-007): the menu meal it came from. */
  readonly menuRef: { readonly menuId: string; readonly meal: Meal } | null;
  readonly recordedBy: string;
  readonly recordedAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

/** A food planned as a dish (RF-ALI-ALIMENTO-019): one serving is `quantity` of `measureId`, its default measure. */
export interface PlannedFood {
  readonly measureId: string;
  readonly quantity: number;
  readonly basis: Extract<EntryBasis, { kind: 'food' }>;
}

/**
 * A recipe as the menu and the diary copy it: values of one serving (RN-ALI-RECEITA-006). With `food`, the dish is a
 * food marked for the meal, and `recipeId` is the food's id.
 */
export interface RecipeSnapshot {
  readonly recipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  readonly nutrientsPerServing: Readonly<Record<string, number>>;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly food?: PlannedFood;
  /**
   * What one serving takes of each ingredient, for the shopping list (RN-ALI-COMPRAS-004). Only in the menu, and absent
   * in the menus from before the list. In a planned food, only when it is a composite one (RN-ALI-ALIMENTO-020).
   */
  readonly ingredientsPerServing?: ReadonlyArray<DishIngredient>;
  /** The ingredients whose amount the menu may change for each member (RN-ALI-CARDAPIO-017). Only in the menu. */
  readonly flexibleIngredients?: ReadonlyArray<FlexibleIngredient>;
  /** The other ingredients of one serving, for the diary (RN-ALI-DIARIO-021). Only in the menu, and absent in the older ones. */
  readonly otherIngredients?: ReadonlyArray<DishIngredient & { readonly values: Macros }>;
}

export interface DishIngredient {
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  /** Grams or milliliters in one serving. */
  readonly amount: number;
  readonly measure: { readonly measureId: string; readonly measureName: string; readonly baseAmount: number } | null;
  /** The composite ingredient of the recipe it came out of: it follows that one when the menu adjusts it. */
  readonly partOf?: string;
}

/** A flexible ingredient of the recipe, with what its amount in one serving is worth. */
export interface FlexibleIngredient extends DishIngredient {
  readonly values: Macros;
  readonly nutrients: Readonly<Record<string, number>>;
}

export const QUANTITY_MAX = 9999;
export const ITEMS_MAX = 20;
export const SERVING_MEASURE = 'serving';
export const QUICK_DEFAULT_NAME = 'Calorias rápidas';

const fail = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

export const assertMeal = (meal: string): Meal => {
  if (!(MEALS as readonly string[]).includes(meal)) fail('invalid-meal', 'Unknown meal.');
  return meal as Meal;
};

/** RN-ALI-DIARIO-006: greater than 0, up to 9,999, two decimals. */
export const checkQuantity = (quantity: number | undefined): number => {
  if (quantity === undefined || !(quantity > 0) || quantity > QUANTITY_MAX) fail('invalid-quantity', `The quantity goes from more than 0 to ${QUANTITY_MAX}.`);
  return round2(quantity as number);
};

const scale = (m: Macros, k: number): Macros => ({
  kcal: round1(m.kcal * k),
  proteinG: round1(m.proteinG * k),
  carbsG: round1(m.carbsG * k),
  fatG: round1(m.fatG * k),
});

const scaleAll = (n: Readonly<Record<string, number>>, k: number): Record<string, number> =>
  Object.fromEntries(Object.entries(n).map(([id, v]) => [id, round2(v * k)]));

/** The measures every food of the unit has, grams or milliliters first. */
export const universalMeasures = (unit: 'g' | 'mL') =>
  Object.entries(UNIVERSAL_MEASURES)
    .filter(([, m]) => m.unit === unit)
    .map(([measureId, m]) => ({ measureId, name: measureId, baseAmount: m.baseAmount }));

/** Measures a food can be recorded in: its own, plus the universal ones of its unit (grams or milliliters first). */
export const foodBasis = (food: Pick<FoodValues, 'state' | 'per100' | 'nutrientsPer100' | 'measures'>): Extract<EntryBasis, { kind: 'food' }> => {
  const unit = unitOf(food.state);
  const own = food.measures.map((m) => ({ measureId: m.measureId, name: m.name ?? m.kind, baseAmount: m.baseAmount }));
  return { kind: 'food', unit, per100: food.per100, nutrientsPer100: food.nutrientsPer100, measures: [...own, ...universalMeasures(unit)] };
};

const unitOf = (state: FoodState): 'g' | 'mL' => (state === 'liquid' ? 'mL' : 'g');

/** Values of `quantity` × `measureId` from a frozen basis (RN-ALI-DIARIO-001, -006). */
export const computeFromBasis = (basis: EntryBasis, measureId: string, quantity: number) => {
  if (basis.kind === 'recipe') {
    if (measureId !== SERVING_MEASURE) fail('invalid-measure', 'A recipe is recorded in servings.');
    return {
      measureId: SERVING_MEASURE,
      measureName: SERVING_MEASURE,
      baseAmount: null,
      baseUnit: null,
      values: scale(basis.perServing, quantity),
      nutrients: scaleAll(basis.nutrientsPerServing, quantity),
    };
  }
  const measure = basis.measures.find((m) => m.measureId === measureId);
  if (!measure) return fail('invalid-measure', 'This measure does not belong to the food.');
  const amount = measure.baseAmount * quantity;
  return {
    measureId: measure.measureId,
    measureName: measure.name,
    baseAmount: round2(amount),
    baseUnit: basis.unit,
    values: scale(basis.per100, amount / 100),
    nutrients: scaleAll(basis.nutrientsPer100, amount / 100),
  };
};

interface EntryContext {
  readonly entryId: string;
  readonly familyId: string;
  readonly memberId: string;
  readonly date: string;
  readonly meal: Meal;
  readonly recordedBy: string;
  readonly now: Date;
}

const stamp = (ctx: EntryContext) => ({
  entryId: ctx.entryId,
  familyId: ctx.familyId,
  memberId: ctx.memberId,
  date: ctx.date,
  meal: ctx.meal,
  recordedBy: ctx.recordedBy,
  recordedAt: ctx.now.toISOString(),
  updatedAt: ctx.now.toISOString(),
  version: 1,
});

/** The food's default measure and how much of it is one: 1, or 100 g / 100 mL when the food has no measure of its own. */
const defaultPortion = (food: FoodValues, unit: 'g' | 'mL') => {
  const measureId = food.defaultMeasureId ?? (unit === 'mL' ? 'milliliter' : 'gram');
  return { measureId, quantity: defaultQuantity(measureId) };
};
const defaultQuantity = (measureId: string) => (measureId === 'gram' || measureId === 'milliliter' ? 100 : 1);

/** One serving of a food as a dish of the menu, in its default measure (RN-ALI-ALIMENTO-021). */
export function foodSnapshot(food: FoodValues & { readonly foodId: string }): RecipeSnapshot {
  const basis = foodBasis(food);
  const portion = defaultPortion(food, basis.unit);
  const { values, nutrients } = computeFromBasis(basis, portion.measureId, portion.quantity);
  return { recipeId: food.foodId, name: food.name, perServing: values, nutrientsPerServing: nutrients, allergens: [...food.allergens], notForDiets: [...food.notForDiets], food: { ...portion, basis } };
}

/** Entry of a food of the catalog (RF-ALI-DIARIO-003): default measure of the food when none is given. */
export function foodEntry(
  ctx: EntryContext,
  food: FoodValues & { readonly foodId: string },
  input: { readonly measureId?: string | undefined; readonly quantity?: number | undefined },
): DiaryEntry {
  const basis = foodBasis(food);
  const measureId = input.measureId ?? defaultPortion(food, basis.unit).measureId;
  // Without a quantity: one of the measure, or 100 g / 100 mL.
  const quantity = checkQuantity(input.quantity ?? defaultQuantity(measureId));
  const computed = computeFromBasis(basis, measureId, quantity);
  return {
    ...stamp(ctx),
    kind: 'food',
    sourceId: food.foodId,
    name: food.name,
    quantity,
    ...computed,
    allergens: [...food.allergens],
    notForDiets: [...food.notForDiets],
    basis,
    menuRef: null,
  };
}

/** Entry of a family recipe (RF-ALI-DIARIO-005): servings. */
export function recipeEntry(
  ctx: EntryContext,
  recipe: RecipeSnapshot,
  servings: number | undefined,
  menuRef: DiaryEntry['menuRef'] = null,
): DiaryEntry {
  const basis: EntryBasis = { kind: 'recipe', perServing: recipe.perServing, nutrientsPerServing: recipe.nutrientsPerServing };
  const quantity = checkQuantity(servings ?? 1);
  return {
    ...stamp(ctx),
    kind: menuRef ? 'planned' : 'recipe',
    sourceId: recipe.recipeId,
    name: recipe.name,
    quantity,
    ...computeFromBasis(basis, SERVING_MEASURE, quantity),
    allergens: [...recipe.allergens],
    notForDiets: [...recipe.notForDiets],
    basis,
    menuRef,
  };
}

/** "Comi o planejado" (RN-ALI-DIARIO-007): the dish of the menu, a recipe in servings or a food in its measure. */
export function plannedEntry(ctx: EntryContext, dish: RecipeSnapshot, servings: number, menuRef: NonNullable<DiaryEntry['menuRef']>): DiaryEntry {
  if (!dish.food) return recipeEntry(ctx, dish, servings, menuRef);
  const { basis, measureId } = dish.food;
  const quantity = checkQuantity(servings * dish.food.quantity);
  return {
    ...stamp(ctx),
    kind: 'food',
    sourceId: dish.recipeId,
    name: dish.name,
    quantity,
    ...computeFromBasis(basis, measureId, quantity),
    allergens: [...dish.allergens],
    notForDiets: [...dish.notForDiets],
    basis,
    menuRef,
  };
}

export interface QuickInput {
  readonly quickName?: string | undefined;
  readonly quick?: Partial<Macros> | undefined;
}

/** Limits of quick calories (RN-ALI-DIARIO-011): 1 to 5,000 whole kcal; each macro, 0 to 500 g; name up to 60. */
const checkQuickValues = ({ kcal, proteinG, carbsG, fatG }: Macros): Macros => {
  if (!Number.isInteger(kcal) || kcal < 1 || kcal > 5000) fail('invalid-quick-kcal', 'Quick calories go from 1 to 5,000 whole kcal.');
  const macro = (v: number) => {
    if (v < 0 || v > 500) fail('invalid-quick-macro', 'Each macro goes from 0 to 500 g.');
    return round1(v);
  };
  return { kcal, proteinG: macro(proteinG), carbsG: macro(carbsG), fatG: macro(fatG) };
};

const checkQuickName = (text: string): string => {
  const name = text.trim().replace(/\s+/g, ' ');
  if (name.length === 0 || name.length > 60) fail('invalid-quick-name', 'The description has up to 60 characters.');
  return name;
};

/** Quick calories (RF-ALI-DIARIO-007): only the calories are required. */
export function quickEntry(ctx: EntryContext, input: QuickInput): DiaryEntry {
  const values = checkQuickValues({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, ...input.quick });
  return {
    ...stamp(ctx),
    kind: 'quick',
    sourceId: null,
    name: input.quickName === undefined ? QUICK_DEFAULT_NAME : checkQuickName(input.quickName),
    quantity: null,
    measureId: null,
    measureName: null,
    baseAmount: null,
    baseUnit: null,
    values,
    nutrients: {},
    allergens: [],
    notForDiets: [],
    basis: null,
    menuRef: null,
  };
}

/**
 * CMD-UpdateDiaryEntry (RF-ALI-DIARIO-008): quantity, measure or meal; values recomputed from the frozen basis. The caller
 * brings the ingredients along (`rescaleIngredients`). Quick calories have no basis: each value changes on its own, and
 * nothing is recomputed (RN-ALI-DIARIO-023).
 */
export function updateEntry(
  entry: DiaryEntry,
  changes: {
    readonly meal?: string | undefined;
    readonly measureId?: string | undefined;
    readonly quantity?: number | undefined;
    readonly quick?: Partial<Macros> | undefined;
    /** null: back to the default name. */
    readonly quickName?: string | null | undefined;
  },
  now: Date,
): DiaryEntry {
  const meal = changes.meal === undefined ? entry.meal : assertMeal(changes.meal);
  let recomputed = {};
  if (changes.quantity !== undefined || changes.measureId !== undefined) {
    if (!entry.basis) fail('not-editable', 'Quick calories have no quantity or measure.');
    const quantity = changes.quantity === undefined ? (entry.quantity as number) : checkQuantity(changes.quantity);
    const measureId = changes.measureId ?? (entry.measureId as string);
    recomputed = { quantity, ...computeFromBasis(entry.basis as EntryBasis, measureId, quantity) };
  }
  if (entry.kind !== 'quick' && (changes.quick !== undefined || changes.quickName !== undefined)) fail('not-quick-calories', 'Only quick calories have their values and name changed.');
  const quick = {
    ...(changes.quick ? { values: checkQuickValues({ ...entry.values, ...changes.quick }) } : {}),
    ...(changes.quickName === undefined ? {} : { name: changes.quickName === null ? QUICK_DEFAULT_NAME : checkQuickName(changes.quickName) }),
  };
  return { ...entry, meal, ...recomputed, ...quick, updatedAt: now.toISOString(), version: entry.version + 1 };
}

/** RN-ALI-DIARIO-010: a copy keeps the source values and becomes a new entry of the target day and meal. */
export function copyEntry(source: DiaryEntry, ctx: EntryContext): DiaryEntry {
  return { ...source, ...stamp(ctx), menuRef: null, kind: source.kind === 'planned' ? 'recipe' : source.kind };
}

/** Key of an entry in the write model: listing a member's day is a prefix query. */
export const entryKey = (memberId: string, date: string, entryId: string) => `${memberId}#${date}#${entryId}`;
export const dayPrefix = (memberId: string, date: string) => `${memberId}#${date}#`;

/** Warnings of RN-ALI-DIARIO-012 for the member's restrictions: `allergen:<id>` and `diet:<id>` (the client words them). */
export function restrictionWarnings(
  item: { readonly allergens: ReadonlyArray<string>; readonly notForDiets: ReadonlyArray<string> },
  restrictions: { readonly excludedAllergens: ReadonlyArray<string>; readonly diet: string | null } | undefined,
): string[] {
  if (!restrictions) return [];
  const allergens = item.allergens.filter((a) => restrictions.excludedAllergens.includes(a)).map((a) => `allergen:${a}`);
  const diet = restrictions.diet && item.notForDiets.includes(restrictions.diet) ? [`diet:${restrictions.diet}`] : [];
  return [...allergens, ...diet];
}

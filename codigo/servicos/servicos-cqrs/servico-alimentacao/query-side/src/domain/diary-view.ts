// Views of a member's data (diary, targets, restrictions, favorites), built from the records the command side keeps
// and the projector mirrors. Pure: GetFoodDiary's totals, meal ranges and partial nutrients (RN-ALI-DIARIO-003,
// -004, -013, -015, -017).

export const MEALS = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'] as const;
export type Meal = (typeof MEALS)[number];

export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

/** Diary entry as the command side stores it (only what the views use). */
export interface DiaryEntryRecord {
  readonly entryId: string;
  readonly familyId: string;
  readonly memberId: string;
  readonly date: string;
  readonly meal: Meal;
  readonly kind: 'food' | 'recipe' | 'quick' | 'planned';
  readonly sourceId: string | null;
  readonly name: string;
  readonly quantity: number | null;
  readonly measureId: string | null;
  readonly measureName: string | null;
  readonly baseAmount: number | null;
  readonly baseUnit: 'g' | 'mL' | null;
  readonly values: Macros;
  readonly nutrients: Readonly<Record<string, number>>;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  /** RN-ALI-DIARIO-021: values and nutrients are those of `recipeAmount`; absent in records before it. */
  readonly ingredients?: ReadonlyArray<{
    readonly foodId: string;
    readonly name: string;
    readonly unit: 'g' | 'mL';
    readonly measure: { readonly measureId: string; readonly measureName: string; readonly baseAmount: number } | null;
    readonly flexible: boolean;
    readonly recipeAmount: number;
    readonly amount: number;
    readonly values: Macros;
    readonly nutrients?: Readonly<Record<string, number>>;
  }>;
  readonly recordedBy: string;
  readonly recordedAt: string;
  /** "Comi o planejado" (RN-ALI-DIARIO-007): the menu meal it came from; absent in records before it. */
  readonly menuRef?: { readonly menuId: string; readonly meal: Meal } | null;
}

export interface Targets {
  readonly kcal: number | null;
  readonly proteinG: number | null;
  readonly carbsG: number | null;
  readonly fatG: number | null;
  readonly mode: 'grams' | 'percent';
  readonly percent: { readonly carbs: number; readonly protein: number; readonly fat: number } | null;
  readonly origin: 'manual' | 'suggested' | 'default_split';
}

export interface MemberTargetsRecord {
  readonly memberId: string;
  /** null after a removal (the record stays, with a new version). */
  readonly targets: Targets | null;
  readonly changedBy: string;
  readonly changedAt: string;
}

export interface TargetsVersionRecord {
  readonly memberId: string;
  readonly targets: Targets | null;
  readonly changedBy: string;
  readonly changedAt: string;
}

/** What the member eats every day outside the menu (RN-ALI-MACRO-017), as the command side keeps it. */
export interface DailyFoodsRecord {
  readonly memberId: string;
  readonly items: ReadonlyArray<{ readonly foodId: string; readonly measureId: string; readonly ownMeasure: boolean; readonly quantity: number; readonly baseAmount: number }>;
}

export interface RestrictionsRecord {
  readonly memberId: string;
  readonly diet: string | null;
  readonly restrictions: ReadonlyArray<string>;
  readonly excludedAllergens: ReadonlyArray<string>;
}

export interface FavoriteRecord {
  readonly memberId: string;
  readonly itemKind: 'food' | 'recipe';
  readonly itemId: string;
  /** false after unmarking (the record stays, with a new version). */
  readonly favorite: boolean;
  readonly at: string;
  /** `family` since DEC-1563; absent in the records each member had before it. */
  readonly scope?: 'family';
}

/**
 * The favorites of the family, last marked first (RN-ALI-DIARIO-009, DEC-1563). The family's record of an item decides;
 * while there is none, the item is a favorite if any member had marked it before favorites became the family's.
 */
export function familyFavorites(records: ReadonlyArray<FavoriteRecord>): FavoriteRecord[] {
  const byItem = new Map<string, FavoriteRecord>();
  for (const r of records) {
    const key = `${r.itemKind}#${r.itemId}`;
    const kept = byItem.get(key);
    if (r.scope !== 'family' && (kept?.scope === 'family' || !r.favorite)) continue;
    if (r.scope === 'family' || !kept || r.at > kept.at) byItem.set(key, r);
  }
  return [...byItem.values()].filter((r) => r.favorite).sort((a, b) => b.at.localeCompare(a.at));
}

/**
 * Share of each meal in the calorie target (catalogo-de-objetivos-nutricionais, `mealDistribution`): two
 * distributions, chosen by the family's use of the late-night snack in the menu (RN-ALI-CARDAPIO-003).
 */
export const MEAL_DISTRIBUTION: Readonly<Record<'withoutLateNightSnack' | 'withLateNightSnack', Readonly<Record<Meal, number>>>> = {
  withoutLateNightSnack: { breakfast: 25, lunch: 35, afternoon_snack: 10, dinner: 30, late_snack: 0 },
  withLateNightSnack: { breakfast: 25, lunch: 30, afternoon_snack: 10, dinner: 25, late_snack: 10 },
};
export const TOLERANCE_POINTS = 5;

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const round10 = (n: number) => Math.round(n / 10) * 10;

/** Calorie target that counts (RN-ALI-DIARIO-003): the informed one, or 4/4/9 when the three macros exist. */
export const effectiveKcal = (t: Targets | null | undefined): number | null => {
  if (!t) return null;
  if (t.kcal !== null) return t.kcal;
  if (t.proteinG === null || t.carbsG === null || t.fatG === null) return null;
  return 4 * t.proteinG + 4 * t.carbsG + 9 * t.fatG;
};

export const sumMacros = (items: ReadonlyArray<{ readonly values: Macros }>): Macros => {
  const total = items.reduce((acc, e) => ({ kcal: acc.kcal + e.values.kcal, proteinG: acc.proteinG + e.values.proteinG, carbsG: acc.carbsG + e.values.carbsG, fatG: acc.fatG + e.values.fatG }), {
    kcal: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
  });
  return { kcal: round1(total.kcal), proteinG: round1(total.proteinG), carbsG: round1(total.carbsG), fatG: round1(total.fatG) };
};

/** RN-ALI-DIARIO-004 and -017: range = target × (share ± tolerance), to 10 kcal; no range without a calorie target or share. */
export function mealSummaries(entries: ReadonlyArray<DiaryEntryRecord>, targetKcal: number | null, withLateSnack: boolean) {
  const shares = MEAL_DISTRIBUTION[withLateSnack ? 'withLateNightSnack' : 'withoutLateNightSnack'];
  return MEALS.map((meal) => {
    const totalKcal = sumMacros(entries.filter((e) => e.meal === meal)).kcal;
    const share = shares[meal];
    if (targetKcal === null || share === 0) return { meal, totalKcal, range: null, status: null };
    const range = {
      minKcal: round10((targetKcal * Math.max(0, share - TOLERANCE_POINTS)) / 100),
      maxKcal: round10((targetKcal * (share + TOLERANCE_POINTS)) / 100),
    };
    const status = totalKcal < range.minKcal ? 'below' : totalKcal > range.maxKcal ? 'above' : 'within';
    return { meal, totalKcal, range, status };
  });
}

/** RN-ALI-DIARIO-013: each nutrient summed over the entries that inform it; partial when some entry does not. */
export function dayNutrients(entries: ReadonlyArray<DiaryEntryRecord>) {
  const ids = [...new Set(entries.flatMap((e) => Object.keys(e.nutrients)))].sort();
  const nutrients: Record<string, number> = {};
  const partialNutrients: string[] = [];
  for (const id of ids) {
    nutrients[id] = round2(entries.reduce((acc, e) => acc + (e.nutrients[id] ?? 0), 0));
    if (entries.some((e) => e.nutrients[id] === undefined)) partialNutrients.push(id);
  }
  return { nutrients, partialNutrients };
}

/** Warnings of an entry for the member's current restrictions: `allergen:<id>` and `diet:<id>` (the client words them). */
export function warningsOf(entry: DiaryEntryRecord, restrictions: RestrictionsRecord | undefined): string[] {
  if (!restrictions) return [];
  const allergens = entry.allergens.filter((a) => restrictions.excludedAllergens.includes(a)).map((a) => `allergen:${a}`);
  const diet = restrictions.diet && entry.notForDiets.includes(restrictions.diet) ? [`diet:${restrictions.diet}`] : [];
  return [...allergens, ...diet].slice(0, 5);
}

const scaled = (m: Macros, k: number): Macros => ({ kcal: round1(m.kcal * k), proteinG: round1(m.proteinG * k), carbsG: round1(m.carbsG * k), fatG: round1(m.fatG * k) });

export const ingredientView = ({ foodId, name, unit, measure, flexible, recipeAmount, amount, values }: NonNullable<DiaryEntryRecord['ingredients']>[number]) => ({
  foodId,
  name,
  unit,
  ...(measure ? { measure } : {}),
  flexible,
  recipeAmount: round2(recipeAmount),
  amount: round2(amount),
  recipeValues: scaled(values, 1),
  values: scaled(values, recipeAmount > 0 ? amount / recipeAmount : 1),
});

/** What the dish of an entry is worth without the changes to its ingredients, which are only of that entry (RN-ALI-DIARIO-022). */
export function wholeDish({ values, nutrients, ingredients }: DiaryEntryRecord): Pick<DiaryEntryRecord, 'values' | 'nutrients'> {
  const changed = (ingredients ?? []).filter((i) => i.recipeAmount > 0 && i.amount !== i.recipeAmount);
  if (changed.length === 0) return { values, nutrients };
  const back = (value: number, of: (i: (typeof changed)[number]) => number) => round1(Math.max(0, changed.reduce((sum, i) => sum + of(i) * (1 - i.amount / i.recipeAmount), value)));
  return {
    values: {
      kcal: back(values.kcal, (i) => i.values.kcal),
      proteinG: back(values.proteinG, (i) => i.values.proteinG),
      carbsG: back(values.carbsG, (i) => i.values.carbsG),
      fatG: back(values.fatG, (i) => i.values.fatG),
    },
    nutrients: Object.fromEntries(Object.entries(nutrients).map(([id, value]) => [id, back(value, (i) => i.nutrients?.[id] ?? 0)])),
  };
}

/** The entry as GetFoodDiary returns it. */
export function entryView(entry: DiaryEntryRecord, restrictions: RestrictionsRecord | undefined) {
  return {
    entryId: entry.entryId,
    meal: entry.meal,
    kind: entry.kind,
    name: entry.name,
    ...(entry.sourceId !== null ? { sourceId: entry.sourceId } : {}),
    ...(entry.quantity !== null ? { quantity: entry.quantity } : {}),
    ...(entry.measureName !== null ? { measureName: entry.measureName } : {}),
    ...(entry.measureId !== null ? { measureId: entry.measureId } : {}),
    values: entry.values,
    nutrients: entry.nutrients,
    warnings: warningsOf(entry, restrictions),
    recordedBy: entry.recordedBy,
    recordedAt: entry.recordedAt,
    ...(entry.menuRef ? { fromMenu: true } : {}),
    ...(entry.baseAmount !== null ? { baseAmount: entry.baseAmount } : {}),
    ...(entry.baseUnit !== null ? { baseUnit: entry.baseUnit } : {}),
    ...(entry.ingredients ? { ingredients: entry.ingredients.map(ingredientView) } : {}),
  };
}

export const byRecordedAt = (a: DiaryEntryRecord, b: DiaryEntryRecord) => a.recordedAt.localeCompare(b.recordedAt) || a.entryId.localeCompare(b.entryId);

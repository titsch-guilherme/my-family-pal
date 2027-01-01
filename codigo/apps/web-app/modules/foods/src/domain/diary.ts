// Food diary, macro targets and dietary restrictions of a member (codigo/contratos/nutrition: GetFoodDiary,
// ListRecentAndFavoriteItems, GetMemberMacroTargets, GetDietaryRestrictions and their commands). Pure: the meal of
// the hour, day arithmetic and the summary numbers the screens show (RN-ALI-DIARIO-002, -003, -004).

import type { DishIngredient, IngredientAmount } from './dish.ts';
import type { FoodIngredient, Macros } from './food.ts';

export const MEALS = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'] as const;
export type Meal = (typeof MEALS)[number];
export const isMeal = (value: string | null | undefined): value is Meal => MEALS.includes(value as Meal);

export type EntryKind = 'food' | 'recipe' | 'quick' | 'planned';

export interface DiaryEntry {
  readonly entryId: string;
  readonly meal: Meal;
  readonly kind: EntryKind;
  readonly name: string;
  readonly sourceId?: string;
  readonly quantity?: number;
  readonly measureName?: string;
  readonly measureId?: string;
  readonly values: Macros;
  readonly nutrients?: Readonly<Record<string, number>>;
  /** `allergen:<id>` and `diet:<id>` for the member's restrictions today. */
  readonly warnings?: readonly string[];
  readonly recordedBy: string;
  readonly recordedAt: string;
  readonly baseAmount?: number;
  readonly baseUnit?: 'g' | 'mL';
  /** Logged by "Comi o planejado" (RN-ALI-DIARIO-007), also a swapped item of kind food or recipe: "do cardápio". */
  readonly fromMenu?: boolean;
  /** Of a recipe or composite food (RN-ALI-DIARIO-021); absent in the others and in entries from before the list. */
  readonly ingredients?: readonly DishIngredient[];
}

export interface Targets {
  readonly kcal: number | null;
  readonly proteinG: number | null;
  readonly carbsG: number | null;
  readonly fatG: number | null;
  readonly mode: 'grams' | 'percent';
  readonly percent?: { readonly carbs: number; readonly protein: number; readonly fat: number } | null;
  readonly origin?: 'manual' | 'suggested' | 'default_split';
}

export interface MealSummary {
  readonly meal: Meal;
  readonly totalKcal: number;
  readonly range: { readonly minKcal: number; readonly maxKcal: number } | null;
  readonly status: 'below' | 'within' | 'above' | null;
}

/** Meal of the approved menu on a future day, with the member's portion (not an entry). */
export interface PlannedMeal {
  readonly meal: Meal;
  /** With `itemKind: food`, a food the family marked for the meal, and its id (RF-ALI-ALIMENTO-019, DEC-1185). */
  readonly itemKind?: 'recipe' | 'food';
  readonly recipeId: string;
  readonly recipeName: string;
  /** Servings of the member; one of a food is its `serving`. */
  readonly portion: number;
  readonly kcal: number;
  readonly serving?: FoodServing;
  /** What the member has of each ingredient in the menu; absent in a simple food and in the older menus. */
  readonly ingredients?: readonly DishIngredient[];
  /** The foods and recipes of a meal with several (RN-ALI-CARDAPIO-026): each one in its measure. */
  readonly items?: readonly PlannedItem[];
}

export interface PlannedItem {
  readonly itemId: string;
  readonly name: string;
  readonly itemKind: 'recipe' | 'food';
  readonly serving?: FoodServing;
  /** What the member has of it, in its measure; servings, of a recipe. */
  readonly quantity: number;
  readonly kcal: number;
  readonly ingredients?: readonly DishIngredient[];
}

/** A dish or an item to eat, as one line: `portion` of an item is in its own measure. */
export interface PlannedLine extends PlannedMeal {
  readonly itemId?: string;
}
/** Each thing the member has in the planned meal; an item with nothing for them is left out. */
export const plannedLines = (plan: PlannedMeal): readonly PlannedLine[] =>
  plan.items
    ?.filter((i) => i.quantity > 0)
    .map(({ itemId, name, itemKind, quantity, kcal, serving, ingredients }) => ({
      meal: plan.meal,
      itemKind,
      itemId,
      recipeId: itemId,
      recipeName: name,
      portion: quantity,
      kcal,
      ...(serving ? { serving: { ...serving, quantity: 1, baseAmount: serving.baseAmount / serving.quantity } } : {}),
      ...(ingredients ? { ingredients } : {}),
    })) ?? [plan];

/** What one serving of a food of the menu is: its default measure ("1 xícara", "100 g"). */
export interface FoodServing {
  readonly quantity: number;
  readonly measureId: string;
  readonly measureName: string;
  readonly baseAmount: number;
  readonly baseUnit: 'g' | 'mL';
}

export interface FoodDiary {
  readonly date: string;
  readonly entries: readonly DiaryEntry[];
  readonly totals: Macros;
  readonly targets: Targets | null;
  readonly remainingKcal: number | null;
  readonly meals: readonly MealSummary[];
  readonly nutrients?: Readonly<Record<string, number>>;
  readonly partialNutrients?: readonly string[];
  readonly estimated?: boolean;
  readonly plannedMeals?: readonly PlannedMeal[];
}

export interface QuickItem {
  readonly itemKind: 'food' | 'recipe';
  readonly itemId: string;
  readonly name: string;
  readonly values: Macros;
  readonly verified?: boolean;
  readonly lastQuantity?: number;
  readonly lastMeasureId?: string;
  readonly measureName?: string;
  readonly baseAmount?: number;
  readonly baseUnit?: 'g' | 'mL';
  readonly nutrients?: Readonly<Record<string, number>>;
}

/** A family recipe in the diary search (QRY-SearchRecipes, QRY-GetRecipe): recorded by servings (RF-ALI-DIARIO-005). */
export interface RecipeHit {
  readonly recipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  readonly servings?: number;
  readonly allergens?: readonly string[];
  /** Diets an ingredient does not fit; only when it is opened (QRY-GetRecipe). */
  readonly notForDiets?: readonly string[];
  /** The meals it is for; only when it is opened (QRY-GetRecipe). */
  readonly meals?: readonly Meal[];
  /** Of the whole recipe; only when it is opened (QRY-GetRecipe). */
  readonly ingredients?: readonly (FoodIngredient & { readonly flexible?: boolean })[];
}

export interface RecentAndFavorites {
  readonly recent: readonly QuickItem[];
  readonly favorites: readonly QuickItem[];
}

export interface TargetsHistoryItem {
  readonly targets: Targets;
  readonly changedBy: string;
  readonly changedAt: string;
}

/** Foods the member eats every day outside the menu, which takes them off the target (RN-ALI-MACRO-017). */
export interface DailyFoods {
  readonly totals: Macros;
  readonly items: readonly DailyFood[];
}

export interface DailyFood extends FoodIngredient {
  /** Made of other foods (RF-ALI-ALIMENTO-018). */
  readonly composite: boolean;
}

export interface MemberTargets {
  readonly targets: Targets | null;
  /** RN-ALI-MACRO-016: the weight moved 2 kg or more since the suggested target was calculated. */
  readonly staleSuggestion: boolean;
  /** Weight used by the suggested target in force and the latest weight record (RF-ALI-MACRO-012). */
  readonly suggestionWeightKg?: number | null;
  readonly currentWeightKg?: number | null;
  /** Target of the active weight goal, for the note of a suggested target ("a partir do objetivo"). */
  readonly weightGoalTargetKg?: number | null;
  readonly history?: readonly TargetsHistoryItem[];
  /** Only with a target and at least one food. */
  readonly dailyFoods?: DailyFoods;
}

export type WeightGoal = 'lose' | 'maintain' | 'gain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type ProfileField = 'weight' | 'height' | 'sex' | 'birthDate';

/** QRY-CalculateSuggestedMacroTargets params: without goal and level, the query only returns `prefill`. */
export interface SuggestionParams {
  readonly goal?: WeightGoal;
  readonly activityLevel?: ActivityLevel;
  readonly pacePercentPerWeek?: number;
  readonly restingKcal?: number;
  readonly weightKg?: number;
  readonly targetWeightKg?: number;
  readonly heightCm?: number;
  readonly sex?: 'male' | 'female';
  readonly birthDate?: string;
}

/** What the health area already knows of the member (DEC-744), so the screen asks only the rest (C03). */
export interface SuggestionPrefill {
  readonly goal: WeightGoal | null;
  readonly currentWeightKg: number | null;
  readonly targetWeightKg: number | null;
  readonly hasWeightGoal: boolean;
  readonly activityLevel: ActivityLevel | null;
  readonly restingKcal: number | null;
}

export interface Suggestion {
  readonly suggested?: Targets;
  readonly explanation?: { readonly bmrKcal: number; readonly factor: number; readonly adjustmentKcal: number; readonly floorApplied: boolean; readonly maintenanceKcal?: number };
  readonly missingProfile: readonly ProfileField[];
  readonly prefill?: SuggestionPrefill;
  readonly problem?: 'target-not-below-current' | 'target-not-above-current' | null;
}

/** What "Usar esta meta" writes in the health area first (RN-ALI-MACRO-014, -015): only what was missing there. */
export interface SuggestionHealthWrites {
  readonly weightKg?: number;
  readonly weightGoal?: { readonly initialKg: number; readonly targetKg: number; readonly title: string };
  readonly profile?: { readonly heightCm?: number; readonly sex?: 'male' | 'female'; readonly birthDate?: string; readonly activityLevel?: ActivityLevel; readonly restingEnergyKcal?: number };
}

export interface DietaryRestrictions {
  readonly diet: string | null;
  readonly restrictions: readonly string[];
  readonly excludedAllergens: readonly string[];
}

/** "Trocar" in "Registrar <refeição>" (RN-ALI-DIARIO-020): what the member ate in place of the planned item. */
export interface PlannedReplacement {
  readonly kind: 'food' | 'recipe';
  readonly foodId?: string;
  readonly recipeId?: string;
  readonly measureId?: string;
  readonly quantity: number;
}

/**
 * RN-ALI-DIARIO-020: the quantity of the new item that keeps the calories of the swapped one (its kcal over the kcal of
 * one unit of the new item's measure), rounded to the measure's step (0.25 serving or unit; 5 g or 5 mL) and never
 * below one step. Without calories on either side, `fallback` (the new item's default measure).
 */
export function swapQuantity(previousKcal: number, kcalPerUnit: number, step: number, fallback: number): number {
  if (!(previousKcal > 0) || !(kcalPerUnit > 0)) return fallback;
  const steps = Math.round(previousKcal / kcalPerUnit / step);
  return Math.round(Math.max(1, steps) * step * 100) / 100;
}

/** Step of the quantity of a measure (RN-ALI-DIARIO-020): 5 for grams and milliliters, 0.25 for the others. */
export const quantityStep = (measureId: string | undefined) => (measureId === 'gram' || measureId === 'milliliter' ? 5 : 0.25);

export interface LogItem {
  readonly kind: 'food' | 'recipe' | 'quick';
  readonly foodId?: string;
  readonly recipeId?: string;
  readonly measureId?: string;
  readonly quantity?: number;
  readonly quickName?: string;
  readonly quick?: Macros;
  /** The ingredients changed or taken out, in g or mL of the whole portion; the others follow the recipe (RN-ALI-DIARIO-022). */
  readonly ingredientAmounts?: readonly IngredientAmount[];
}

/** UpdateDiaryEntry: only what changes. `quick` and `quickName` are of quick calories alone (RN-ALI-DIARIO-023). */
export interface DiaryChanges {
  readonly meal?: Meal;
  readonly measureId?: string;
  readonly quantity?: number;
  readonly ingredientAmounts?: readonly IngredientAmount[];
  readonly quick?: Partial<Macros>;
  /** Null goes back to the default description. */
  readonly quickName?: string | null;
}

/** SetMemberMacroTargets `targets`: grams are stored; percent is only the editing mode (RN-ALI-MACRO-011). */
export interface TargetsInput {
  readonly mode: 'grams' | 'percent';
  readonly kcal: number | null;
  readonly proteinG: number | null;
  readonly carbsG: number | null;
  readonly fatG: number | null;
  readonly percent?: { readonly carbs: number; readonly protein: number; readonly fat: number } | null;
  readonly origin?: 'manual' | 'suggested' | 'default_split';
}

/* --------------------------------------------------------------------------------------------- days */

const pad = (n: number) => String(n).padStart(2, '0');
/** Local date of the device (RN-ALI-DIARIO-001: the diary day is the local day of who records). */
export const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isDate = (s: string | null | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
export const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * Meal of the hour (RN-ALI-DIARIO-002 over the windows of RN-INI-RESUMO-003): breakfast 4:01–11:00, lunch
 * 11:01–14:00, afternoon snack 14:01–17:00, dinner 17:01–22:00, late-night snack 22:01–4:00. Another day opens on
 * breakfast.
 */
export function mealOfHour(now: Date, date: string): Meal {
  if (date !== localDate(now)) return 'breakfast';
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes > 4 * 60 && minutes <= 11 * 60) return 'breakfast';
  if (minutes > 11 * 60 && minutes <= 14 * 60) return 'lunch';
  if (minutes > 14 * 60 && minutes <= 17 * 60) return 'afternoon_snack';
  if (minutes > 17 * 60 && minutes <= 22 * 60) return 'dinner';
  return 'late_snack';
}

/** Calorie target that counts (RN-ALI-DIARIO-003): the informed one, or 4/4/9 when the three macros exist. */
export const effectiveKcal = (t: Targets | null | undefined): number | null => {
  if (!t) return null;
  if (t.kcal !== null && t.kcal !== undefined) return t.kcal;
  if (t.proteinG === null || t.carbsG === null || t.fatG === null) return null;
  return 4 * t.proteinG + 4 * t.carbsG + 9 * t.fatG;
};

/** Grams of each macro from calories and a % split (RN-ALI-MACRO-011): carbs and protein /4, fat /9. */
export const gramsFromPercent = (kcal: number, p: { readonly carbs: number; readonly protein: number; readonly fat: number }) => ({
  carbsG: Math.round((kcal * p.carbs) / 100 / 4),
  proteinG: Math.round((kcal * p.protein) / 100 / 4),
  fatG: Math.round((kcal * p.fat) / 100 / 9),
});

/** Split of the "Manter peso" goal (catalogo-de-objetivos-nutricionais), used when the member has no weight goal. */
export const DEFAULT_SPLIT = { carbs: 50, protein: 20, fat: 30 } as const;

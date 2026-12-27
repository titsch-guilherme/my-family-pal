// Recipes of the family in the web-app (capability catalogo-de-receitas, RF-ALI-RECEITA-*). Pure rules and the
// shapes of the nutrition contracts (QRY-SearchRecipes, QRY-GetRecipe, CMD-CreateRecipe...); no React, HTTP or browser.

export type Meal = 'breakfast' | 'lunch' | 'afternoon_snack' | 'dinner' | 'late_snack';
export const MEALS: readonly Meal[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'];

/** The three choices of the form and the list chips (RN-ALI-RECEITA-002, revision r02 of module 02). */
export type MealGroup = 'breakfast' | 'lunchAndDinner' | 'snacks';
export const MEAL_GROUPS: readonly MealGroup[] = ['breakfast', 'lunchAndDinner', 'snacks'];
const GROUP_MEALS: Record<MealGroup, readonly Meal[]> = {
  breakfast: ['breakfast'],
  lunchAndDinner: ['lunch', 'dinner'],
  snacks: ['afternoon_snack', 'late_snack'],
};

/** EAN/UPC as the contract takes it: 8 to 14 digits (QRY-LookupFoodByBarcode). */
export const isBarcode = (text: string) => /^[0-9]{8,14}$/.test(text);

export const mealsOfGroups = (groups: readonly MealGroup[]): Meal[] => MEALS.filter((m) => groups.some((g) => GROUP_MEALS[g].includes(m)));
export const groupsOfMeals = (meals: readonly Meal[]): MealGroup[] => MEAL_GROUPS.filter((g) => GROUP_MEALS[g].some((m) => meals.includes(m)));
/** The meal the search filters by for a chip (the service filters by one meal). */
export const groupMeal = (group: MealGroup): Meal => GROUP_MEALS[group][0]!;

export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

export interface RecipeSummary {
  readonly recipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  readonly servings?: number;
  readonly meals?: readonly Meal[];
  readonly prepMinutes?: number;
  readonly allergens?: readonly string[];
}

/** A recipe of the app (base recipe catalog, RN-ALI-RECEITA-011), as QRY-SearchBaseRecipes lists it. */
export interface AppRecipeSummary {
  readonly baseRecipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  readonly servings: number;
  readonly meals: readonly Meal[];
  readonly allergens: readonly string[];
  /** The family recipe copied from it, while the family has one (RN-ALI-RECEITA-012). */
  readonly familyRecipeId: string | null;
}

/** QRY-GetBaseRecipe: read only, no preparation (DEC-521). */
export interface AppRecipeDetail extends AppRecipeSummary {
  readonly ingredients: readonly RecipeIngredient[];
}

export interface RecipeIngredient {
  readonly foodId: string;
  readonly measureId?: string;
  readonly name: string;
  readonly measureName?: string;
  readonly quantity: number;
  /** Values of the whole quantity in the recipe. */
  readonly values: Macros;
  readonly baseAmount?: number;
  readonly baseUnit?: 'g' | 'mL';
  readonly allergens?: readonly string[];
  /** The menu may change its amount to reach each member's target (RN-ALI-RECEITA-014). */
  readonly flexible?: boolean;
}

export interface RecipeDetail {
  readonly recipeId: string;
  readonly name: string;
  readonly servings: number;
  readonly meals?: readonly Meal[];
  readonly ingredients: readonly RecipeIngredient[];
  readonly perServing: Macros;
  readonly nutrientsPerServing?: Readonly<Record<string, number>>;
  readonly partialNutrients?: readonly string[];
  readonly instructions?: string;
  readonly prepMinutes?: number;
  readonly allergens?: readonly string[];
  readonly notForDiets?: readonly string[];
  readonly createdBy?: string;
  /** Mondays of the weeks not over yet whose menu uses the recipe (RF-ALI-RECEITA-004 C02, -005 C02). */
  readonly menuWeeks?: readonly string[];
}

export interface IngredientInput {
  readonly foodId: string;
  readonly measureId: string;
  readonly quantity: number;
  readonly flexible?: boolean;
}

export interface RecipeInput {
  readonly name: string;
  readonly servings: number;
  readonly meals: readonly Meal[];
  readonly ingredients: readonly IngredientInput[];
  readonly instructions?: string;
  readonly prepMinutes?: number;
}

/* ------------------------------------------------------------------------------------------ foods */

export type FoodState = 'solid' | 'liquid';

export interface Measure {
  readonly measureId: string;
  readonly kind: string;
  readonly name?: string;
  readonly baseAmount: number;
}

/** Line of QRY-SearchFoods, as the ingredient search shows it. */
export interface FoodSummary {
  readonly foodId: string;
  readonly source: 'base' | 'family';
  readonly name: string;
  readonly verified: boolean;
  readonly perDefault: Macros;
  readonly baseAmount?: number;
  readonly baseUnit?: 'g' | 'mL';
}

/** QRY-GetFood: what the ingredient needs (values per 100, measures, allergens). */
export interface FoodDetail {
  readonly foodId: string;
  readonly source: 'base' | 'family';
  readonly name: string;
  readonly state: FoodState;
  readonly per100: Macros;
  readonly nutrientsPer100?: Readonly<Record<string, number>>;
  readonly measures: readonly Measure[];
  readonly defaultMeasureId?: string | null;
  readonly allergens?: readonly string[];
  readonly verified: boolean;
}

/** Who is using the recipes: adults create, edit and delete (RN-ALI-RECEITA-001). */
export interface RecipesContext {
  readonly familyId: string;
  readonly memberId: string;
  readonly displayName: string;
  readonly canEdit: boolean;
}

/** The member's restrictions (QRY-GetDietaryRestrictions), for the warnings (RF-ALI-RESTRICAO-005). */
export interface MemberRestrictions {
  readonly diet: string | null;
  readonly restrictions: readonly string[];
  readonly excludedAllergens: readonly string[];
}

/* ------------------------------------------------------------------------------------------ rules */

export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

const scale = (m: Macros, k: number): Macros => ({ kcal: m.kcal * k, proteinG: m.proteinG * k, carbsG: m.carbsG * k, fatG: m.fatG * k });

export const sumMacros = (list: readonly Macros[]): Macros =>
  list.reduce((a, m) => ({ kcal: a.kcal + m.kcal, proteinG: a.proteinG + m.proteinG, carbsG: a.carbsG + m.carbsG, fatG: a.fatG + m.fatG }), { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });

/** RN-ALI-RECEITA-004: the sum of the ingredients divided by the servings. */
export const perServing = (ingredients: readonly Pick<RecipeIngredient, 'values'>[], servings: number): Macros =>
  scale(sumMacros(ingredients.map((i) => i.values)), servings > 0 ? 1 / servings : 0);

/** RN-ALI-RECEITA-010: an ingredient's share of one serving. */
export const ingredientPerServing = (ingredient: Pick<RecipeIngredient, 'values' | 'baseAmount'>, servings: number) => ({
  values: scale(ingredient.values, 1 / servings),
  baseAmount: ingredient.baseAmount === undefined ? undefined : ingredient.baseAmount / servings,
});

/** Values of `quantity` × measure of a food stored per 100 (RF-ALI-RECEITA-008). */
export function ingredientValues(food: Pick<FoodDetail, 'per100'>, measure: Pick<Measure, 'baseAmount'>, quantity: number) {
  const baseAmount = round2(measure.baseAmount * quantity);
  const k = baseAmount / 100;
  return { baseAmount, values: { kcal: round1(food.per100.kcal * k), proteinG: round1(food.per100.proteinG * k), carbsG: round1(food.per100.carbsG * k), fatG: round1(food.per100.fatG * k) } };
}

export const ENERGY = { carbs: 4, protein: 4, fat: 9 } as const;

/** Share of calories per macro, largest remainder so they add up to 100 (RN-ALI-ALIMENTO-016). */
export function calorieSplit(per: Pick<Macros, 'proteinG' | 'carbsG' | 'fatG'>): { carbs: number; protein: number; fat: number } {
  const kcal = [per.carbsG * ENERGY.carbs, per.proteinG * ENERGY.protein, per.fatG * ENERGY.fat];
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

/** Allergens of the recipe that the member excludes, each with the ingredients that bring it (RF-ALI-RESTRICAO-005 C02). */
export function restrictionConflicts(recipe: Pick<RecipeDetail, 'ingredients' | 'allergens'>, excluded: readonly string[]): { allergen: string; ingredients: string[] }[] {
  const all = recipe.allergens ?? [...new Set(recipe.ingredients.flatMap((i) => i.allergens ?? []))];
  return all
    .filter((a) => excluded.includes(a))
    .map((allergen) => ({ allergen, ingredients: recipe.ingredients.filter((i) => i.allergens?.includes(allergen)).map((i) => i.name) }));
}

/* ------------------------------------------------------------------------------------------ form */

export type FormField = 'name' | 'meals' | 'servings' | 'prepMinutes' | 'ingredients';
export type FormError = 'name' | 'meals' | 'servings' | 'prepMinutes' | 'ingredients';

export interface RecipeForm {
  readonly name: string;
  readonly groups: readonly MealGroup[];
  readonly servings: string;
  readonly prepMinutes: string;
  readonly instructions: string;
  readonly ingredients: readonly RecipeIngredient[];
}

const integer = (text: string) => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : NaN);

/** RN-ALI-RECEITA-002, -003: the errors of the form, field by field; empty when it can be saved. */
export function validateForm(form: RecipeForm): Partial<Record<FormField, FormError>> {
  const errors: Partial<Record<FormField, FormError>> = {};
  const name = form.name.trim();
  if (name.length === 0 || name.length > 80) errors.name = 'name';
  if (form.groups.length === 0) errors.meals = 'meals';
  const servings = integer(form.servings);
  if (!(servings >= 1 && servings <= 50)) errors.servings = 'servings';
  if (form.prepMinutes.trim() !== '') {
    const prep = integer(form.prepMinutes);
    if (!(prep >= 1 && prep <= 600)) errors.prepMinutes = 'prepMinutes';
  }
  if (form.ingredients.length === 0) errors.ingredients = 'ingredients';
  return errors;
}

export function formInput(form: RecipeForm): RecipeInput {
  const instructions = form.instructions.trim();
  const prep = form.prepMinutes.trim();
  return {
    name: form.name.trim(),
    servings: integer(form.servings),
    meals: mealsOfGroups(form.groups),
    ingredients: form.ingredients.map((i) => ({ foodId: i.foodId, measureId: i.measureId ?? (i.baseUnit === 'mL' ? 'milliliter' : 'gram'), quantity: i.quantity, flexible: i.flexible === true })),
    ...(instructions ? { instructions } : {}),
    ...(prep ? { prepMinutes: integer(prep) } : {}),
  };
}

export const formOf = (recipe: RecipeDetail): RecipeForm => ({
  name: recipe.name,
  groups: groupsOfMeals(recipe.meals ?? []),
  servings: String(recipe.servings),
  prepMinutes: recipe.prepMinutes ? String(recipe.prepMinutes) : '',
  instructions: recipe.instructions ?? '',
  ingredients: recipe.ingredients,
});

export const EMPTY_FORM: RecipeForm = { name: '', groups: [], servings: '', prepMinutes: '', instructions: '', ingredients: [] };

export const parseQuantity = (text: string): number | null => {
  const n = Number(text.replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n > 0 && n <= 10000 ? round2(n) : null;
};

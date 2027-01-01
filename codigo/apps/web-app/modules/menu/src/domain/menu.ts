// The family's weekly menu as the screens see it (capability cardapio-semanal; QRY-GetWeeklyMenu and the menu
// commands). Pure: dates, the week's shape and the warning codes the service sends (DEC-104).

export const MEALS = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'] as const;
export type Meal = (typeof MEALS)[number];

export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

export interface MenuServing {
  readonly memberId: string;
  readonly servings: number;
  /** Set by hand (RF-ALI-CARDAPIO-004 C02). */
  readonly manual?: boolean | undefined;
}

/** A food's own measure used in the recipe ("fatia"): the amount moves in quarters of it (RN-ALI-CARDAPIO-017). */
export interface IngredientMeasure {
  readonly measureId: string;
  readonly measureName: string;
  /** In g or mL. */
  readonly baseAmount: number;
}

/** An ingredient of the dish, with what the amount of one serving is worth (RN-ALI-CARDAPIO-020). */
export interface MenuIngredient {
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly measure?: IngredientMeasure | undefined;
  readonly flexible: boolean;
  readonly amountPerServing: number;
  readonly values: Macros;
}

/** A flexible ingredient of the recipe in this meal: what each member eats of it (RN-ALI-CARDAPIO-017, -018). */
export interface FlexibleIngredient {
  readonly foodId: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly measure?: IngredientMeasure | undefined;
  /** What the recipe gives per serving. */
  readonly amountPerServing: number;
  readonly members: ReadonlyArray<{
    readonly memberId: string;
    readonly amount: number;
    /** Different from what the recipe gives for the member's servings. */
    readonly adjusted: boolean;
    /** Set by hand. */
    readonly manual: boolean;
  }>;
  readonly totalAmount: number;
}

/** An item as someone picked it in the search: `quantity` of its measure (servings, of a recipe) is one serving of the plate (RN-ALI-CARDAPIO-026). */
export interface PickedItem {
  readonly itemKind: 'food' | 'recipe';
  readonly itemId: string;
  readonly measureId?: string | undefined;
  readonly quantity: number;
  /** Only on this device; the service has its own. */
  readonly name?: string | undefined;
}

/** An item of a meal, with what each member eats of it, in its measure. */
export interface MenuItem extends Omit<PickedItem, 'measureId'> {
  readonly name: string;
  /** Only of a food: the picked quantity and its measure. */
  readonly serving?: FoodServing | undefined;
  /** Of the picked quantity of a food, or of one serving of a recipe. */
  readonly perServing: Macros;
  readonly members: ReadonlyArray<{ readonly memberId: string; readonly quantity: number; readonly manual?: boolean | undefined }>;
  readonly flexibleIngredients?: ReadonlyArray<FlexibleIngredient> | undefined;
  readonly ingredients?: ReadonlyArray<MenuIngredient> | undefined;
}

/** RN-ALI-CARDAPIO-026: items in a meal. */
export const MEAL_ITEMS_MAX = 10;

export interface MenuMeal {
  readonly date: string;
  readonly meal: Meal;
  /** With `itemKind: food`, a food the family marked for the meal, and its id (RF-ALI-ALIMENTO-019, DEC-1185). */
  readonly itemKind?: 'recipe' | 'food' | undefined;
  readonly recipeId: string;
  readonly recipeName: string;
  readonly servings: ReadonlyArray<MenuServing>;
  readonly perServing: Macros;
  /** Only of a food: its default measure, which is one serving. */
  readonly serving?: FoodServing | undefined;
  /** Absent when the recipe has none. */
  readonly flexibleIngredients?: ReadonlyArray<FlexibleIngredient> | undefined;
  /** Absent for a simple food and in the menus made before the list existed. */
  readonly ingredients?: ReadonlyArray<MenuIngredient> | undefined;
  /** The foods and recipes of a meal made in the search. With it, `servings` and `perServing` are of the whole plate. */
  readonly items?: ReadonlyArray<MenuItem> | undefined;
}

/** What a member eats in a day, the daily foods included (RN-ALI-CARDAPIO-016). */
export interface DayTotal {
  readonly memberId: string;
  readonly date: string;
  readonly values: Macros;
}

/** What one serving of a food of the menu is: "1 xícara", "100 g". */
export interface FoodServing {
  readonly quantity: number;
  readonly measureId: string;
  readonly measureName: string;
  readonly baseAmount: number;
  readonly baseUnit: 'g' | 'mL';
}

export interface Coverage {
  readonly memberId: string;
  readonly date: string;
  readonly percent: { readonly kcal: number; readonly protein?: number; readonly carbs?: number; readonly fat?: number };
}

export interface WeeklyMenu {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly includeLateSnack?: boolean | undefined;
  readonly approvedAt?: string | null | undefined;
  readonly meals: ReadonlyArray<MenuMeal>;
  readonly coverage: ReadonlyArray<Coverage>;
  readonly dayTotals?: ReadonlyArray<DayTotal> | undefined;
  readonly warnings?: ReadonlyArray<string> | undefined;
}

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
}

export interface MenuContext {
  readonly familyId: string;
  readonly memberId: string;
  /** Adults generate, adjust and approve; dependents only view (RN-ALI-CARDAPIO-013). */
  readonly canEdit: boolean;
  /** Active members, in the family's order. */
  readonly members: ReadonlyArray<Member>;
}

/** What the family can put in a meal: a recipe or a food marked for the menu. */
export interface Dish {
  readonly recipeId: string;
  readonly itemKind: 'recipe' | 'food';
  readonly name: string;
  readonly meals: ReadonlyArray<Meal>;
  readonly perServing: Macros;
  /** Restrictions of who eats: `allergen:<x>` or `diet:<y>` (RN-ALI-RESTRICAO-004). */
  readonly warnings: ReadonlyArray<string>;
}

/** Whether the dish is for the meal; a snack also serves the late one (RN-ALI-CARDAPIO-006). */
export const servesMeal = ({ meals }: Pick<Dish, 'meals'>, meal: Meal): boolean => meals.includes(meal) || (meal === 'late_snack' && meals.includes('afternoon_snack'));

/** What was decided for a meal: a dish, null for "Não planejar", or the items picked in the search. */
export interface MealChoice {
  readonly date: string;
  readonly meal: Meal;
  readonly recipeId?: string | null | undefined;
  readonly items?: ReadonlyArray<PickedItem> | undefined;
}

/** A meal of the preview: the amounts of each member, before anything is saved. */
export interface PreviewMeal {
  readonly meal: Meal;
  readonly recipeId: string;
  readonly recipeName: string;
  readonly itemKind?: 'recipe' | 'food' | undefined;
  readonly serving?: FoodServing | undefined;
  readonly items?: ReadonlyArray<PreviewItem> | undefined;
  readonly perServing: Macros;
  readonly warnings: ReadonlyArray<string>;
  readonly servings: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>;
  readonly flexibleIngredients?: ReadonlyArray<PreviewFlexible> | undefined;
}

type PreviewFlexible = Pick<FlexibleIngredient, 'foodId' | 'name' | 'unit' | 'measure' | 'amountPerServing'> & { readonly members: ReadonlyArray<{ readonly memberId: string; readonly amount: number }> };
export interface PreviewItem extends Pick<MenuItem, 'itemKind' | 'itemId' | 'name' | 'quantity' | 'serving' | 'members'> {
  readonly flexibleIngredients?: ReadonlyArray<PreviewFlexible> | undefined;
}

export interface Suggestion {
  readonly recipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  readonly flexibleNames: ReadonlyArray<string>;
}

/** QRY-PreviewMenuDay: a day of the menu being made or adjusted. */
export interface DayPreview {
  readonly date: string;
  readonly partial: boolean;
  readonly meals: ReadonlyArray<PreviewMeal>;
  readonly coverage: ReadonlyArray<Coverage>;
  readonly suggestions: ReadonlyArray<Suggestion>;
  readonly dishes?: ReadonlyArray<Dish> | undefined;
  readonly completed?: ReadonlyArray<MealChoice> | undefined;
  readonly adjusted?: { readonly meal: MenuMeal; readonly dayTotals: ReadonlyArray<DayTotal> } | undefined;
  /** Choices whose dish left the family's catalog: they are open again. With `itemIds`, only those items left. */
  readonly unavailable: ReadonlyArray<{ readonly date: string; readonly meal: Meal; readonly itemIds?: ReadonlyArray<string> | undefined }>;
}

/** The meal as items: one of a single dish, for a meal from the app's choice or from before the items. */
export const itemsOf = (meal: Pick<MenuMeal, 'recipeId' | 'recipeName' | 'itemKind' | 'serving'> & { readonly items?: ReadonlyArray<Pick<MenuItem, 'itemKind' | 'itemId' | 'name' | 'quantity' | 'serving'>> | undefined }): PickedItem[] =>
  (meal.items ?? [{ itemKind: meal.itemKind ?? 'recipe', itemId: meal.recipeId, name: meal.recipeName, quantity: meal.serving?.quantity ?? 1, serving: meal.serving }]).map(({ itemKind, itemId, name, quantity, serving }) => ({
    itemKind,
    itemId,
    name,
    quantity,
    ...(serving ? { measureId: serving.measureId } : {}),
  }));

/** The same food in the same measure adds up; in another one, the service adds them up (RN-ALI-CARDAPIO-026 a). */
export const withItems = (items: ReadonlyArray<PickedItem>, more: ReadonlyArray<PickedItem>): PickedItem[] =>
  more.reduce<PickedItem[]>(
    (all, item) => {
      const at = all.findIndex((i) => i.itemId === item.itemId && i.measureId === item.measureId);
      return at < 0 ? [...all, item] : all.map((i, n) => (n === at ? { ...i, quantity: Math.round((i.quantity + item.quantity) * 100) / 100 } : i));
    },
    [...items],
  );

/** A serving of a recipe alone is that recipe, as the app's own choice is; anything else is a meal with items. */
export const contentOf = (items: ReadonlyArray<PickedItem>): { readonly recipeId: string } | { readonly items: ReadonlyArray<PickedItem> } => {
  const [only, ...others] = items;
  return only?.itemKind === 'recipe' && only.quantity === 1 && others.length === 0 ? { recipeId: only.itemId } : { items };
};

/** What goes to the service. */
export const toSend = (items: ReadonlyArray<PickedItem>): PickedItem[] => items.map(({ name: _name, ...item }) => item);

/** The target of a member; a macro without target is null. */
export interface MacroTargets {
  readonly kcal?: number | null | undefined;
  readonly proteinG: number | null;
  readonly carbsG: number | null;
  readonly fatG: number | null;
}

/** What the adjust screen needs of the recipe in the meal (RN-ALI-RESTRICAO-006). */
export interface RecipeInfo {
  readonly recipeId: string;
  readonly name: string;
  readonly meals: ReadonlyArray<Meal>;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  /** Ingredient names by allergen, for "Contém leite (creme de leite)". */
  readonly allergenSources?: Readonly<Record<string, ReadonlyArray<string>>> | undefined;
}

export interface MemberRestrictions {
  readonly memberId: string;
  readonly diet: string | null;
  readonly restrictions: ReadonlyArray<string>;
  readonly excludedAllergens: ReadonlyArray<string>;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** The client's local date (AAAA-MM-DD): "today" of the screens. */
export const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isDate = (v: string | null | undefined): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
/** Monday of the week of a date (RN-ALI-CARDAPIO-001: Monday to Sunday). */
export const mondayOf = (date: string) => addDays(date, -((weekdayOf(date) + 6) % 7));
export const weekDays = (weekStart: string) => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** Where a week stands from today: past weeks are read-only (RN-ALI-CARDAPIO-011). */
export type WeekPosition = 'past' | 'current' | 'next' | 'later' | 'earlier';
export function weekPosition(weekStart: string, today: string): WeekPosition {
  const diff = daysBetween(mondayOf(today), weekStart) / 7;
  return diff === 0 ? 'current' : diff === 1 ? 'next' : diff === -1 ? 'past' : diff > 1 ? 'later' : 'earlier';
}
export const isPastWeek = (weekStart: string, today: string) => addDays(weekStart, 6) < today;

/** Meals of the menu's day plan (RN-ALI-CARDAPIO-003). */
export const plannedMeals = (menu: Pick<WeeklyMenu, 'includeLateSnack' | 'meals'> | null | undefined): Meal[] =>
  MEALS.filter((m) => m !== 'late_snack' || menu?.includeLateSnack || menu?.meals.some((x) => x.meal === 'late_snack'));

export const mealsOf = (menu: WeeklyMenu | null | undefined, date: string): MenuMeal[] =>
  (menu?.meals ?? []).filter((m) => m.date === date).sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal));

export const servingOf = (meal: MenuMeal, memberId: string): number => meal.servings.find((s) => s.memberId === memberId)?.servings ?? 1;

/** Warning codes of the service (DEC-104), parsed. */
export type MenuWarning =
  | { readonly kind: 'no-targets' }
  | { readonly kind: 'targets-changed'; readonly memberId: string }
  | { readonly kind: 'no-recipes'; readonly meal: Meal }
  | { readonly kind: 'empty-meal'; readonly date: string; readonly meal: Meal }
  | { readonly kind: 'repeated-recipes' }
  | { readonly kind: 'restrictions'; readonly codes: ReadonlyArray<string> }
  | { readonly kind: 'coverage'; readonly memberId: string; readonly date: string; readonly macro: 'kcal' | 'protein' | 'carbs' | 'fat'; readonly percent: number };

export function parseWarning(code: string): MenuWarning | null {
  if (code === 'no-targets') return { kind: 'no-targets' };
  if (code.startsWith('targets-changed:')) {
    const memberId = code.slice('targets-changed:'.length);
    return memberId ? { kind: 'targets-changed', memberId } : null;
  }
  if (code === 'repeated-recipes') return { kind: 'repeated-recipes' };
  if (code.startsWith('no-recipes:')) {
    const meal = code.slice('no-recipes:'.length) as Meal;
    return MEALS.includes(meal) ? { kind: 'no-recipes', meal } : null;
  }
  if (code.startsWith('empty-meal:')) {
    const [, date, meal] = code.split(':');
    return isDate(date) && MEALS.includes(meal as Meal) ? { kind: 'empty-meal', date, meal: meal as Meal } : null;
  }
  if (code.startsWith('restrictions:')) return { kind: 'restrictions', codes: code.slice('restrictions:'.length).split(',').filter(Boolean) };
  if (code.startsWith('coverage:')) {
    const [, memberId, date, macro, percent] = code.split(':');
    if (!memberId || !isDate(date) || !['kcal', 'protein', 'carbs', 'fat'].includes(macro ?? '') || !Number.isFinite(Number(percent))) return null;
    return { kind: 'coverage', memberId, date, macro: macro as 'kcal', percent: Number(percent) };
  }
  return null;
}

/**
 * Whether the target has calories: with only some of the macros there are none to cover (RN-ALI-MACRO-002) and the
 * service sends 0, which is not "0% da meta" (DIV-1309).
 */
export const hasKcalTarget = ({ kcal, protein, carbs, fat }: Coverage['percent']) =>
  kcal > 0 || [0, 3].includes([protein, carbs, fat].filter((p) => p !== undefined).length);

/** RN-ALI-CARDAPIO-005: a macro is met between 90% and 110%. */
export const isMet = (percent: number) => percent >= 90 && percent <= 110;
/** The day's target is met when the calories and every macro of the member's target are (DEC-1954); a target without calories has none to meet. */
export const isTargetMet = ({ percent }: Coverage) => [hasKcalTarget(percent) ? percent.kcal : undefined, percent.protein, percent.carbs, percent.fat].every((p) => p === undefined || isMet(p));

/** Servings move in steps of 0.25 between 0.5 and 3 (RN-ALI-CARDAPIO-004). */
export const SERVING_MIN = 0.5;
export const SERVING_MAX = 3;
export function parseServing(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  if (!Number.isFinite(n) || n < SERVING_MIN || n > SERVING_MAX || Math.round(n * 4) / 4 !== n) return null;
  return n;
}

/** An amount typed by hand has no limit of its own, only what the service stores (RN-ALI-CARDAPIO-018). */
export const AMOUNT_MAX = 10_000;
/** The same for the quantity of an item of the meal (RN-ALI-CARDAPIO-026). */
export const QUANTITY_MAX = 9_999;
export function parseAmount(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= AMOUNT_MAX ? Math.round(n * 100) / 100 : null;
}

/** A step of the menu's first-use guide (QRY-GetMenuSetupGuide, RN-ALI-CARDAPIO-014), in the guide's order. */
export interface MenuGuideStep {
  readonly step: 'targets' | 'breakfast' | 'lunch_dinner' | 'snack';
  readonly done: boolean;
  readonly count: number;
  readonly required: number;
  /** targets: the first adult without a target, whose target the action opens. */
  readonly memberId: string | null;
}

export interface MenuGuide {
  readonly visible: boolean;
  readonly completedSteps: number;
  readonly steps: ReadonlyArray<MenuGuideStep>;
}

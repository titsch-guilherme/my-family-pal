// The family's weekly menu (capability cardapio-semanal, RN-ALI-CARDAPIO-001 to -013). One menu per family and week
// (Monday to Sunday), Draft or Approved; each meal holds one dish, a recipe or a food the family marked for that meal
// (RN-ALI-ALIMENTO-021), or several items (RN-ALI-CARDAPIO-026), copied when they entered the menu (RN-ALI-RECEITA-006), and
// what each member eats. Pure rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { addDays, isDate } from './dates.ts';
import { MEALS, checkQuantity, computeFromBasis, foodSnapshot, restrictionWarnings, type DishIngredient, type FlexibleIngredient, type Meal, type PlannedFood, type RecipeSnapshot } from './diary.ts';
import type { DailyFood } from './daily-foods.ts';
import { round2, type FamilyFood, type FoodValues, type Locale, type Macros } from './food.ts';
import type { Targets } from './member-data.ts';
import type { Ingredient, Recipe } from './recipe.ts';
import { amountEaten, amountsForKcal, dishFor, eatenOf, fitDay, metDistance, type Adjustable } from './flexible.ts';
import { partsOf, partsOfFood, type DishPart } from './entry-ingredients.ts';
import { asServing, assertWeekFits, eatenInMeal, isFlexible, itemValues, measurable, partsOfMeal, plateOf, plateSnapshot, picked, quantityAt, servingsIn, sumOf, type ItemServing, type MealPart, type MenuItem, type PlateItem } from './menu-items.ts';
import { buyingMeasure } from './shopping.ts';

export const PLANNED_MEALS: ReadonlyArray<Meal> = ['breakfast', 'lunch', 'afternoon_snack', 'dinner'];
export const LATE_SNACK: Meal = 'late_snack';
/** RN-ALI-CARDAPIO-004: servings in steps of 0.25 between 0.5 and 3; 1 for a member without a target. */
export const SERVING_MIN = 0.5;
export const SERVING_MAX = 3;
export const SERVING_STEP = 0.25;
/** RN-ALI-CARDAPIO-006: a recipe at most twice a week, unless recipes are lacking. */
export const MAX_USES = 2;
/** Contract limit: room for the 35 meals of a week left empty (RN-ALI-CARDAPIO-022) and what else there is to say. */
export const WARNINGS_MAX = 60;
/** Warning that a member's target changed after the draft was planned (RN-ALI-MACRO-009): `targets-changed:<memberId>`. */
const TARGETS_CHANGED = 'targets-changed:';

/**
 * Share of each meal in the calorie target (catalogo-de-objetivos-nutricionais, `mealDistribution`), the same table
 * the diary uses for its ranges.
 */
export const MEAL_SHARE: Readonly<Record<'withoutLateNightSnack' | 'withLateNightSnack', Readonly<Record<Meal, number>>>> = {
  withoutLateNightSnack: { breakfast: 25, lunch: 35, afternoon_snack: 10, dinner: 30, late_snack: 0 },
  withLateNightSnack: { breakfast: 25, lunch: 30, afternoon_snack: 10, dinner: 25, late_snack: 10 },
};

export interface MemberServing {
  readonly memberId: string;
  readonly servings: number;
  /** Set by hand (RF-ALI-CARDAPIO-004 C02): kept when the meal is recomputed, dropped when the menu is regenerated. */
  readonly manual: boolean;
  /**
   * What the member eats of each flexible ingredient that differs from the recipe, in g or mL (RN-ALI-CARDAPIO-017).
   */
  readonly ingredientAmounts?: Readonly<Record<string, number>>;
  /** Of those, the ones set by hand (RN-ALI-CARDAPIO-018): kept until the menu is regenerated or the recipe is swapped. */
  readonly manualIngredients?: ReadonlyArray<string>;
}

export interface MenuMeal {
  readonly date: string;
  readonly meal: Meal;
  /** The dish of the meal. With `items`, what they are together, for who shows one name a meal. */
  readonly recipe: RecipeSnapshot;
  /** With `items`, the servings of the whole plate. */
  readonly servings: ReadonlyArray<MemberServing>;
  /** The foods and recipes of a meal put together by hand (RN-ALI-CARDAPIO-026); absent in a meal with one dish. */
  readonly items?: ReadonlyArray<MenuItem>;
}

export interface Coverage {
  readonly memberId: string;
  readonly date: string;
  readonly percent: { readonly kcal: number; readonly protein?: number; readonly carbs?: number; readonly fat?: number };
}

/** What a member eats of a flexible ingredient, set by hand (RN-ALI-CARDAPIO-018), in g or mL. */
export interface IngredientAmount {
  readonly memberId: string;
  readonly foodId: string;
  readonly amount: number;
  /** The recipe it is in, in a meal with several items; without it, every one that has the ingredient. */
  readonly itemId?: string | undefined;
}

/** How much a member eats of one item of a meal, set by hand (RN-ALI-CARDAPIO-026 e), in the measure of the item. */
export interface ItemAmount {
  readonly memberId: string;
  readonly itemId: string;
  readonly quantity: number;
}

export interface MenuChange {
  readonly at: string;
  readonly by: string;
  readonly date: string;
  readonly meal: Meal;
}

export interface WeeklyMenu {
  readonly familyId: string;
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly includeLateSnack: boolean;
  readonly meals: ReadonlyArray<MenuMeal>;
  readonly coverage: ReadonlyArray<Coverage>;
  /** What each member eats a day outside the menu, for the total of the day; only who has something (RN-ALI-CARDAPIO-016). */
  readonly dailyTotals?: Readonly<Record<string, Macros>>;
  /** Codes the clients write from the catalog (DEC-104): `no-targets`, `no-recipes:<meal>`, `repeated-recipes`, `empty-meal:<date>:<meal>`, `restrictions:<allergen:x|diet:y>,...`, `coverage:<memberId>:<date>:<macro>:<percent>`. */
  readonly warnings: ReadonlyArray<string>;
  /** Targets used, frozen when the menu is approved (RN-ALI-CARDAPIO-010). */
  readonly approvedTargets: Readonly<Record<string, Targets>> | null;
  /** Daily foods used, by member, frozen like the targets (RN-ALI-CARDAPIO-016). */
  readonly approvedDailyFoods?: Readonly<Record<string, ReadonlyArray<PricedDailyFood>>>;
  readonly approvedAt: string | null;
  readonly approvedBy: string | null;
  /** Changes made after the approval (RN-ALI-CARDAPIO-002: an approved menu stays approved, the change is recorded). */
  readonly changes: ReadonlyArray<MenuChange>;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

/**
 * What is left of a menu the family discarded (RN-ALI-CARDAPIO-025), in the record of its week: nothing of what was planned.
 * It keeps the version, so the next menu of the week goes on from it and no copy of the old one passes the projection.
 */
export interface DiscardedMenu {
  readonly familyId: string;
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'discarded';
  readonly discardedBy: string;
  readonly discardedAt: string;
  readonly version: number;
}

/** A daily food with what it was worth when the menu used it. */
export interface PricedDailyFood extends DailyFood {
  readonly values: Macros;
}

/** A member of the family as the menu sees it: the target, when there is one. */
export interface MenuMember {
  readonly memberId: string;
  readonly targets: Targets | null;
  /** What the member eats every day outside the menu (RN-ALI-CARDAPIO-016). */
  readonly dailyFoods?: ReadonlyArray<PricedDailyFood>;
  /** Diet and excluded allergens (RN-ALI-RESTRICAO-004): the generation leaves out what this member cannot eat. */
  readonly restrictions?: { readonly excludedAllergens: ReadonlyArray<string>; readonly diet: string | null } | undefined;
}

const fail = (code: string, message: string, status = 422): never => {
  throw new DomainError(code, message, status);
};

const round = (n: number) => Math.round(n);
const roundStep = (n: number) => Math.round(n / SERVING_STEP) * SERVING_STEP;
const clamp = (n: number) => Math.min(SERVING_MAX, Math.max(SERVING_MIN, n));

/** The Monday of a week (AAAA-MM-DD); 422 `invalid-week` otherwise. */
export function checkWeekStart(weekStart: string): string {
  if (!isDate(weekStart) || new Date(`${weekStart}T00:00:00.000Z`).getUTCDay() !== 1) fail('invalid-week', 'The week starts on a Monday (AAAA-MM-DD).');
  return weekStart;
}

export const weekDays = (weekStart: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

/** Monday of the week of a date. */
export const mondayOf = (date: string): string => {
  const day = new Date(`${date}T00:00:00.000Z`).getUTCDay();
  return addDays(date, -((day + 6) % 7));
};

/**
 * RN-ALI-CARDAPIO-011: the current and future weeks can be planned; past weeks are read-only. "Today" is the client's
 * day, in the time zone of the request (DEC-333): a week is past when its Sunday is before today.
 */
export function assertNotPast(weekStart: string, today: string): void {
  if (addDays(weekStart, 6) < today) fail('past-week', 'Past weeks are read-only.', 409);
}

/** Calorie target that counts: the informed one, or 4/4/9 when the three macros exist (RN-ALI-DIARIO-003). */
export const effectiveKcal = (t: Targets | null): number | null => {
  if (!t) return null;
  if (t.kcal !== null) return t.kcal;
  if (t.proteinG === null || t.carbsG === null || t.fatG === null) return null;
  return 4 * t.proteinG + 4 * t.carbsG + 9 * t.fatG;
};

/** Same calories and macros, whatever the way they were filled in: the menu plans the same with both. */
export const samePlan = (a: Targets | null | undefined, b: Targets): boolean =>
  !!a && effectiveKcal(a) === effectiveKcal(b) && a.proteinG === b.proteinG && a.carbsG === b.carbsG && a.fatG === b.fatG;

export const dailyTotal = (m: MenuMember, key: keyof Macros): number => (m.dailyFoods ?? []).reduce((sum, f) => sum + f.values[key], 0);

/** RN-ALI-CARDAPIO-016: what is left of a target for the menu's meals. Zero or less gives the minimum serving. */
const leftForMenu = (m: MenuMember, key: 'kcal' | 'proteinG'): number | null => {
  const target = key === 'kcal' ? effectiveKcal(m.targets) : (m.targets?.proteinG ?? null);
  return target === null ? null : target - dailyTotal(m, key);
};

/** What the generation chooses from: a recipe, or a marked food as a recipe of one serving (RN-ALI-ALIMENTO-021). */
export type Dish = Pick<Recipe, 'recipeId' | 'name' | 'servings' | 'meals' | 'prepMinutes' | 'perServing' | 'nutrientsPerServing' | 'allergens' | 'notForDiets'> & {
  readonly ingredients: ReadonlyArray<Ingredient | { readonly foodId: string }>;
  readonly food?: PlannedFood;
  /** What one serving takes of each food to buy, when the dish has composite foods (`withOpenComposites`). */
  readonly toBuy?: ReadonlyArray<DishIngredient>;
  /** The ingredients of one serving of a composite food (RN-ALI-DIARIO-021). */
  readonly parts?: ReadonlyArray<DishPart>;
};

/** Warnings a member dismissed on one version of a menu: they come back when it changes (RN-ALI-CARDAPIO-015). */
export interface DismissedMenuWarnings {
  readonly memberId: string;
  readonly weekStart: string;
  readonly menuId: string;
  readonly menuVersion: number;
  readonly warnings: ReadonlyArray<string>;
  readonly dismissedAt: string;
}

/** Everyone sees every warning, except a dependent, who sees only his own coverage (PQ-028). */
export const seesWarning = (member: { readonly memberId: string; readonly kind: 'adult' | 'dependent' }, code: string): boolean =>
  member.kind === 'adult' || !(code.startsWith('coverage:') || code.startsWith(TARGETS_CHANGED)) || code.startsWith(`coverage:${member.memberId}:`) || code === `${TARGETS_CHANGED}${member.memberId}`;

/** Meals the family marked on a food (RF-ALI-ALIMENTO-019); an empty list is the default, "Não usado". */
export interface FoodMenuMeals {
  readonly foodId: string;
  readonly meals: ReadonlyArray<Meal>;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

/** The marked meals in the order of the day, without repetition. */
export const menuMealsOf = (meals: ReadonlyArray<Meal>): Meal[] => MEALS.filter((m) => meals.includes(m));

/** RN-ALI-ALIMENTO-021: one serving in the default measure, in the marked meals. No preparation time is known. */
export const dishOfFood = (food: FoodValues & Pick<FamilyFood, 'composition'> & { readonly foodId: string }, meals: ReadonlyArray<Meal>): Dish => {
  const snapshot = foodSnapshot(food);
  const { basis, measureId, quantity } = snapshot.food!;
  const parts = partsOfFood(food, computeFromBasis(basis, measureId, quantity).baseAmount!);
  return { ...snapshot, servings: 1, meals, prepMinutes: null, ingredients: [{ foodId: food.foodId }], ...(parts.length > 0 ? { parts } : {}) };
};

/** RN-ALI-RECEITA-007: a recipe with at least one ingredient and one serving, in the meals it applies to. */
export const eligible = (recipe: Dish, meal: Meal): boolean => recipe.ingredients.length > 0 && recipe.servings >= 1 && recipe.meals.includes(meal);

/** What one serving of the recipe takes of each ingredient (RN-ALI-COMPRAS-004). */
export const ingredientsPerServing = (r: Pick<Dish, 'servings' | 'ingredients'>): DishIngredient[] =>
  r.ingredients.flatMap((i) => {
    if (!('baseAmount' in i)) return [];
    const measure = buyingMeasure({ measureId: i.measureId, measureName: i.measureName, baseAmount: i.baseAmount / i.quantity });
    return [{ foodId: i.foodId, name: i.name, unit: i.baseUnit, amount: i.baseAmount / r.servings, measure }];
  });

/** A composite food gives its own ingredients, in proportion, down to the foods that are not made of others. */
const openComposites = (ingredients: ReadonlyArray<DishIngredient>, foods: ReadonlyMap<string, FamilyFood>): DishIngredient[] =>
  ingredients.flatMap((ingredient) => {
    const food = foods.get(ingredient.foodId);
    if (!food?.composition) return [ingredient];
    const { servingMeasureId, servings = 1, ingredients: inside } = food.composition;
    const share = ingredient.amount / food.measures.find((m) => m.measureId === servingMeasureId)!.baseAmount;
    return openComposites(
      ingredientsPerServing({ servings, ingredients: inside }).map((i) => ({ ...i, amount: i.amount * share })),
      foods,
    );
  });

/** The dish with the foods to buy of its composite foods (RN-ALI-COMPRAS-004, DEC-1221 g). `foods` are the family's. */
export function withOpenComposites(dish: Dish, foods: ReadonlyMap<string, FamilyFood>): Dish {
  if (!dish.ingredients.some((i) => foods.get(i.foodId)?.composition)) return dish;
  const { food } = dish;
  const own: DishIngredient[] = food
    ? [{ foodId: dish.recipeId, name: dish.name, unit: food.basis.unit, amount: computeFromBasis(food.basis, food.measureId, food.quantity).baseAmount as number, measure: null }]
    : ingredientsPerServing(dish);
  const partsOf = (whole: DishIngredient) => {
    const parts = openComposites([whole], foods);
    return foods.get(whole.foodId)?.composition ? parts.map((part) => ({ ...part, partOf: whole.foodId })) : parts;
  };
  return { ...dish, toBuy: own.flatMap(partsOf) };
}

const flexibleIngredients = (r: Dish): FlexibleIngredient[] => {
  const share = (n: number) => n / r.servings;
  // Every meal of the week keeps them, and the menu is one DynamoDB item of at most 400 KB: no long fractions.
  const nutrientShare = (n: number) => Number(share(n).toPrecision(4));
  const inServing = new Map(ingredientsPerServing(r).map((i) => [i.foodId, i]));
  return r.ingredients.flatMap((i) => {
    if (!('baseAmount' in i) || !i.flexible) return [];
    const { kcal, proteinG, carbsG, fatG } = i.values;
    return [{
      ...inServing.get(i.foodId)!,
      values: { kcal: share(kcal), proteinG: share(proteinG), carbsG: share(carbsG), fatG: share(fatG) },
      nutrients: Object.fromEntries(Object.entries(i.nutrients).map(([id, n]) => [id, nutrientShare(n)])),
    }];
  });
};

/** The ingredients that are not flexible, without the nutrients: the menu is one DynamoDB item (`partsOfPlanned`). */
const otherIngredients = (r: Dish): Pick<RecipeSnapshot, 'otherIngredients'> => {
  const parts = r.food ? r.parts : partsOf({ servings: r.servings, ingredients: r.ingredients.filter((i) => 'baseAmount' in i) });
  if (!parts) return {};
  return { otherIngredients: parts.filter((p) => !p.flexible).map(({ nutrients: _nutrients, flexible: _flexible, ...part }) => part) };
};

export const snapshotOf = (r: Dish): RecipeSnapshot => ({
  recipeId: r.recipeId,
  name: r.name,
  perServing: r.perServing,
  nutrientsPerServing: r.nutrientsPerServing,
  allergens: r.allergens,
  notForDiets: r.notForDiets,
  ...(r.food ? { food: r.food } : {}),
  ...(r.food && !r.toBuy ? {} : { ingredientsPerServing: r.toBuy ?? ingredientsPerServing(r) }),
  ...(r.ingredients.some((i) => 'baseAmount' in i && i.flexible) ? { flexibleIngredients: flexibleIngredients(r) } : {}),
  ...otherIngredients(r),
});

/**
 * RN-ALI-CARDAPIO-004: the automatic serving of a member with a target is the meal's share of the calorie target over
 * the recipe's calories per serving (by protein when the target has no calories), rounded to 0.25 within 0.5 to 3. The
 * member's daily foods come off the target first (RN-ALI-CARDAPIO-016).
 */
export function autoServing(member: MenuMember, recipe: Pick<RecipeSnapshot, 'perServing'>, meal: Meal, withLateSnack: boolean): number {
  if (!member.targets) return 1;
  const share = MEAL_SHARE[withLateSnack ? 'withLateNightSnack' : 'withoutLateNightSnack'][meal] / 100;
  const kcal = leftForMenu(member, 'kcal');
  if (kcal !== null && recipe.perServing.kcal > 0) return clamp(roundStep((kcal * share) / recipe.perServing.kcal));
  const proteinG = leftForMenu(member, 'proteinG');
  if (proteinG !== null && recipe.perServing.proteinG > 0) return clamp(roundStep((proteinG * share) / recipe.perServing.proteinG));
  return 1;
}

/**
 * Servings of a meal: manual ones kept, the others recomputed with the current targets (RN-ALI-CARDAPIO-009). A recipe
 * with a flexible ingredient stays at one serving: what changes is the ingredient (RN-ALI-CARDAPIO-019).
 */
export function servingsFor(members: ReadonlyArray<MenuMember>, recipe: RecipeSnapshot, meal: Meal, withLateSnack: boolean, keep: ReadonlyArray<MemberServing> = []): MemberServing[] {
  return members.map((m) => {
    const manual = keep.find((s) => s.memberId === m.memberId && s.manual);
    return manual ?? { memberId: m.memberId, servings: recipe.flexibleIngredients?.length ? 1 : autoServing(m, recipe, meal, withLateSnack), manual: false };
  });
}

/** What was picked for a meal: one dish, or several with their quantities (RN-ALI-CARDAPIO-026). */
export type MealDish = Dish | { readonly plate: ReadonlyArray<{ readonly dish: Dish; readonly quantity: number; readonly measureId?: string | undefined }>; readonly locale?: Locale | undefined };

export const dishesIn = (choice: MealDish): ReadonlyArray<Dish> => ('plate' in choice ? choice.plate.map((p) => p.dish) : [choice]);

/**
 * RN-ALI-CARDAPIO-026 (b): the servings of the plate that give the member the meal's part of the target. Only what follows
 * the plate counts on it: the recipes with flexible ingredients stay at one serving, and so does what was set by hand.
 */
function autoPortion(member: MenuMember, items: ReadonlyArray<PlateItem>, meal: Meal, withLateSnack: boolean, fixed: ReadonlyMap<PlateItem, Macros> = new Map()): number {
  if (!member.targets) return 1;
  const moving = items.filter((i) => !isFlexible(i) && !fixed.has(i));
  if (moving.length === 0) return 1;
  const part = MEAL_SHARE[withLateSnack ? 'withLateNightSnack' : 'withoutLateNightSnack'][meal] / 100;
  const plate = sumOf(moving.map(itemValues));
  const still = sumOf(items.filter((i) => !moving.includes(i)).map((i) => fixed.get(i) ?? itemValues(i)));
  for (const key of ['kcal', 'proteinG'] as const) {
    const left = leftForMenu(member, key);
    if (left !== null && plate[key] > 0) return clamp(roundStep((left * part - still[key]) / plate[key]));
  }
  return 1;
}

/** The item as the member eats it with `portion` servings of the plate. Only a portion set by hand moves a flexible recipe. */
const itemServing = (item: PlateItem, { memberId, servings, manual }: MemberServing): ItemServing => ({
  memberId,
  quantity: isFlexible(item) && !manual ? item.quantity : quantityAt(item, servings),
  manual: false,
});

const plateMeal = (slot: Pick<MenuMeal, 'date' | 'meal'>, items: ReadonlyArray<PlateItem>, members: ReadonlyArray<MenuMember>, withLateSnack: boolean, locale: Locale | undefined, recipe = plateSnapshot(items, locale)): MenuMeal => {
  const servings = members.map((m): MemberServing => ({ memberId: m.memberId, servings: autoPortion(m, items, slot.meal, withLateSnack), manual: false }));
  return { date: slot.date, meal: slot.meal, recipe, servings, items: items.map(({ recipe: dish, quantity }) => ({ recipe: dish, quantity, servings: servings.map((s) => itemServing({ recipe: dish, quantity }, s)) })) };
};

/** A meal with what was picked for it, in the amounts calculated for each member. */
export function mealWith(slot: Pick<MenuMeal, 'date' | 'meal'>, choice: MealDish, members: ReadonlyArray<MenuMember>, withLateSnack: boolean): MenuMeal {
  if ('plate' in choice) {
    const items = plateOf(choice.plate.map(({ dish, quantity, measureId }) => picked(snapshotOf(dish), quantity, measureId)));
    return plateMeal(slot, items, members, withLateSnack, choice.locale);
  }
  const recipe = snapshotOf(choice);
  return { date: slot.date, meal: slot.meal, recipe, servings: servingsFor(members, recipe, slot.meal, withLateSnack) };
}

/** RN-ALI-CARDAPIO-009: in a swap, the serving, or the flexible ingredients of one serving, keep the calories the member had. */
const servingForKcal = (recipe: RecipeSnapshot, kcal: number): number =>
  recipe.flexibleIngredients?.length || recipe.perServing.kcal <= 0 ? 1 : clamp(roundStep(kcal / recipe.perServing.kcal));

/** The amounts set by hand that still make sense: the ingredient is still a flexible one of the dish. */
const manualAmounts = ({ recipe }: Pick<MenuMeal, 'recipe'>, { ingredientAmounts, manualIngredients }: MemberServing): Record<string, number> =>
  Object.fromEntries((recipe.flexibleIngredients ?? []).flatMap(({ foodId }) => (manualIngredients?.includes(foodId) ? [[foodId, ingredientAmounts![foodId]!]] : [])));

const withAmounts = ({ memberId, servings, manual }: MemberServing, amounts: Readonly<Record<string, number>>, byHand: ReadonlyArray<string>): MemberServing => ({
  memberId,
  servings,
  manual,
  ...(Object.keys(amounts).length > 0 ? { ingredientAmounts: amounts } : {}),
  ...(byHand.length > 0 ? { manualIngredients: byHand } : {}),
});

/** How a day is fitted, besides the flexible ingredients. */
interface FitOptions {
  /** The servings of the recipes without a flexible ingredient may move too, when the flexible ones are not enough. */
  readonly tuneServings?: boolean;
  /** Where the flexible ingredients of a swapped meal start, by member (RN-ALI-CARDAPIO-009). */
  readonly from?: { readonly meal: Meal; readonly recipeId: string; readonly amounts: ReadonlyMap<string, Readonly<Record<string, number>>> };
}

/** One dish of a meal for one member, while his day is fitted. `item` is the item it is, in a meal with several. */
interface FitPart {
  readonly recipe: RecipeSnapshot;
  readonly item?: PlateItem;
  readonly serving: MemberServing;
  /** Follows the servings of the meal: not a flexible recipe nor what was set by hand. */
  readonly moves: boolean;
  readonly free: ReadonlyArray<Adjustable>;
}

/** The meals of one day with the flexible ingredients of a member fitted to the target; the amounts set by hand stay. */
const fitMemberDay = (meals: ReadonlyArray<MenuMeal>, member: MenuMember, { tuneServings = false, from }: FitOptions): MenuMeal[] => {
  const mine = <T extends { readonly memberId: string }>(servings: ReadonlyArray<T>) => servings.find((s) => s.memberId === member.memberId);
  const partOf = (meal: MenuMeal, recipe: RecipeSnapshot, serving: MemberServing, item?: PlateItem): FitPart => {
    const amounts = manualAmounts({ recipe }, serving);
    const plain = withAmounts(serving, amounts, Object.keys(amounts));
    const starts = from?.meal === meal.meal && from.recipeId === recipe.recipeId && !serving.manual ? from.amounts.get(member.memberId) : undefined;
    const free = (recipe.flexibleIngredients ?? [])
      .filter((i) => !(i.foodId in amounts))
      .map((ingredient): Adjustable => ({ ingredient, amount: amountEaten(ingredient, plain), ...(starts ? { from: starts[ingredient.foodId]! } : {}) }));
    return { recipe, ...(item ? { item } : {}), serving: plain, moves: !recipe.flexibleIngredients?.length && !serving.manual, free };
  };
  const day = meals.map((meal) => {
    const portion = mine(meal.servings);
    const parts = !portion
      ? []
      : meal.items
        ? meal.items.flatMap((item) => {
            const serving = mine(item.servings);
            return serving ? [partOf(meal, item.recipe, asServing(item.recipe, serving), item)] : [];
          })
        : [partOf(meal, meal.recipe, portion)];
    return { meal, portion, parts, eaten: sumOf(parts.map((p) => eatenOf(p.recipe, p.serving))) };
  });
  const free = day.flatMap((d) => d.parts.flatMap((p) => p.free));
  const { targets } = member;
  const goals = targets && { kcal: effectiveKcal(targets), proteinG: targets.proteinG, carbsG: targets.carbsG, fatG: targets.fatG };
  const daily = { kcal: dailyTotal(member, 'kcal'), proteinG: dailyTotal(member, 'proteinG'), carbsG: dailyTotal(member, 'carbsG'), fatG: dailyTotal(member, 'fatG') };
  const fit = (state: ReadonlyArray<{ readonly eaten: Macros }>) =>
    goals ? fitDay(free, sumOf([daily, ...state.map((d) => d.eaten)]), goals) : { amounts: free.map((f) => f.amount), distance: 0 };
  /** The meal with another number of servings: what follows it changes together (RN-ALI-CARDAPIO-026 b). */
  const withPortion = (d: (typeof day)[number], servings: number): (typeof day)[number] => {
    const parts = d.parts.map((p) => (p.moves ? { ...p, serving: { ...p.serving, servings: p.item ? servingsIn(p.recipe, quantityAt(p.item, servings)) : servings } } : p));
    return { ...d, portion: { ...d.portion!, servings }, parts, eaten: sumOf(parts.map((p) => eatenOf(p.recipe, p.serving))) };
  };
  let state = day;
  let fitted = fit(state);
  // RN-ALI-CARDAPIO-019: the servings already count on the flexible ingredients, so they only move when these fall short,
  // a quarter at a time, the one that helps the day the most first.
  while (tuneServings && fitted.distance > 0) {
    const moves = state.flatMap((d, i) => {
      if (!d.portion || d.portion.manual || !d.parts.some((p) => p.moves)) return [];
      const now = d.portion.servings;
      return [now - SERVING_STEP, now + SERVING_STEP].filter((n) => n >= SERVING_MIN && n <= SERVING_MAX).map((n) => state.map((other, j) => (j === i ? withPortion(d, n) : other)));
    });
    const best = moves.map((next) => ({ next, fitted: fit(next) })).reduce<{ next: typeof state; fitted: typeof fitted } | null>((a, b) => (a && a.fitted.distance <= b.fitted.distance ? a : b), null);
    if (!best || best.fitted.distance >= fitted.distance) break;
    ({ next: state, fitted } = best);
  }
  const next = new Map(free.map((f, i) => [f, fitted.amounts[i]!]));
  const settled = ({ serving, free: own }: FitPart): MemberServing => {
    const changed = own.filter((f) => next.get(f) !== f.amount).map((f) => [f.ingredient.foodId, next.get(f)!] as const);
    return withAmounts(serving, { ...serving.ingredientAmounts, ...Object.fromEntries(changed) }, serving.manualIngredients ?? []);
  };
  return state.map(({ meal, portion, parts }) => {
    if (!portion) return meal;
    if (!meal.items) return { ...meal, servings: meal.servings.map((s) => (s.memberId === member.memberId ? settled(parts[0]!) : s)) };
    const items = meal.items.map((item): MenuItem => {
      const part = parts.find((p) => p.item === item);
      if (!part) return item;
      const { servings, ...rest } = settled(part);
      const quantity = servings === part.serving.servings && !part.moves ? mine(item.servings)!.quantity : round2(servings * (item.recipe.food?.quantity ?? 1));
      return { ...item, servings: item.servings.map((s) => (s.memberId === member.memberId ? { ...rest, quantity } : s)) };
    });
    return { ...meal, items, servings: meal.servings.map((s) => (s.memberId === member.memberId ? portion : s)) };
  });
};

const hasFlexible = (meal: MenuMeal): boolean => partsOfMeal(meal).some(({ recipe }) => recipe.flexibleIngredients);

/** RN-ALI-CARDAPIO-017, -019: the flexible ingredients of these days, one day at a time, for every member. */
export const fitDays = (meals: ReadonlyArray<MenuMeal>, members: ReadonlyArray<MenuMember>, dates: ReadonlyArray<string>, options: FitOptions = {}): MenuMeal[] => {
  const byDate = new Map<string, MenuMeal[]>();
  for (const meal of meals) byDate.set(meal.date, [...(byDate.get(meal.date) ?? []), meal]);
  return [...byDate].flatMap(([date, day]) =>
    dates.includes(date) && day.some(hasFlexible) ? members.reduce((fitted, member) => fitMemberDay(fitted, member, options), day) : day,
  );
};

/** RN-ALI-CARDAPIO-005, -016: coverage of each member with a target, per day of the week: the meals and the daily foods. */
export function coverageOf(meals: ReadonlyArray<MenuMeal>, members: ReadonlyArray<MenuMember>, weekStart: string): Coverage[] {
  const out: Coverage[] = [];
  for (const m of members) {
    const t = m.targets;
    if (!t) continue;
    const kcalTarget = effectiveKcal(t);
    for (const date of weekDays(weekStart)) {
      const sum = { kcal: dailyTotal(m, 'kcal'), proteinG: dailyTotal(m, 'proteinG'), carbsG: dailyTotal(m, 'carbsG'), fatG: dailyTotal(m, 'fatG') };
      for (const meal of meals.filter((x) => x.date === date)) {
        const eaten = eatenInMeal(meal, m.memberId);
        sum.kcal += eaten.kcal;
        sum.proteinG += eaten.proteinG;
        sum.carbsG += eaten.carbsG;
        sum.fatG += eaten.fatG;
      }
      const pct = (value: number, target: number | null) => (target ? Math.min(300, round((value / target) * 100)) : undefined);
      const percent = {
        kcal: pct(sum.kcal, kcalTarget) ?? 0,
        ...(t.proteinG !== null ? { protein: pct(sum.proteinG, t.proteinG)! } : {}),
        ...(t.carbsG !== null ? { carbs: pct(sum.carbsG, t.carbsG)! } : {}),
        ...(t.fatG !== null ? { fat: pct(sum.fatG, t.fatG)! } : {}),
      };
      out.push({ memberId: m.memberId, date, percent });
    }
  }
  return out;
}

/** RN-ALI-CARDAPIO-007: per member and day with meals, the macro furthest outside 90-110%, or the calories when every macro is met. */
export function coverageWarnings(coverage: ReadonlyArray<Coverage>, meals: ReadonlyArray<MenuMeal>): string[] {
  const days = new Set(meals.map((m) => m.date));
  const found: Array<{ code: string; distance: number }> = [];
  for (const c of coverage) {
    if (!days.has(c.date)) continue;
    const macros = (['protein', 'carbs', 'fat'] as const).filter((k) => c.percent[k] !== undefined);
    const out = macros.filter((k) => metDistance(c.percent[k]!) > 0);
    // Without a calorie target the calories are 0%, which is not a target missed.
    const calories: Array<readonly [string, number]> = c.percent.kcal > 0 ? [['kcal', c.percent.kcal]] : [];
    const checked = out.length > 0 ? out.map((k) => [k, c.percent[k]!] as const) : calories;
    let worst: readonly [string, number] | null = null;
    let distance = 0;
    for (const [k, p] of checked) {
      const d = metDistance(p);
      if (d > distance) {
        distance = d;
        worst = [k, p];
      }
    }
    if (worst) found.push({ code: `coverage:${c.memberId}:${c.date}:${worst[0]}:${worst[1]}`, distance });
  }
  return found.sort((a, b) => b.distance - a.distance || a.code.localeCompare(b.code)).map((f) => f.code);
}

/** Keeps the general warnings first and the coverage ones after, up to the contract limit. */
const limitWarnings = (general: ReadonlyArray<string>, coverage: ReadonlyArray<string>) => [...general, ...coverage].slice(0, WARNINGS_MAX);

const generalWarnings = (warnings: ReadonlyArray<string>) => warnings.filter((w) => !w.startsWith('coverage:'));

/** Menu with its coverage and coverage warnings recomputed (the general warnings of the generation stay). */
export function withCoverage(menu: WeeklyMenu, members: ReadonlyArray<MenuMember>): WeeklyMenu {
  const coverage = coverageOf(menu.meals, members, menu.weekStart);
  const dailyTotals = Object.fromEntries(
    members.filter((m) => m.dailyFoods?.length).map((m) => [m.memberId, { kcal: dailyTotal(m, 'kcal'), proteinG: dailyTotal(m, 'proteinG'), carbsG: dailyTotal(m, 'carbsG'), fatG: dailyTotal(m, 'fatG') }]),
  );
  const filled = new Set(menu.meals.map((m) => `${EMPTY_MEAL}${m.date}:${m.meal}`));
  const general = generalWarnings(menu.warnings).filter((w) => !filled.has(w));
  return { ...menu, coverage, dailyTotals, warnings: limitWarnings(general, coverageWarnings(coverage, menu.meals)) };
}

/**
 * RN-ALI-MACRO-009: a draft whose members changed target shows the coverage of the current one. The dishes and the servings
 * stay as planned: redoing the week is the family's choice, and a warning tells that the target of `changed` is not the one
 * they were planned with. The warning that nobody has a target follows the change too.
 */
export function recalculateDraft(menu: WeeklyMenu, members: ReadonlyArray<MenuMember>, changed: string, now: Date): WeeklyMenu {
  const notice = `${TARGETS_CHANGED}${changed}`;
  const others = [notice, ...menu.warnings.filter((w) => w !== 'no-targets' && w !== notice)];
  const warnings = members.some((m) => m.targets) ? others : ['no-targets', ...others];
  return withCoverage({ ...menu, warnings, updatedAt: now.toISOString(), version: menu.version + 1 }, members);
}

/** Requests of one generation (RN-IA-CARDAPIO-001, contract `options.constraints`). They do not change anyone's restrictions. */
export type MenuConstraint =
  | { readonly type: 'exclude_category'; readonly categoryId: string }
  | { readonly type: 'exclude_food'; readonly foodId: string }
  | { readonly type: 'pin_recipe'; readonly recipeId: string; readonly weekday: Weekday; readonly meal: Meal }
  | { readonly type: 'max_prep_minutes'; readonly minutes: number; readonly weekdays?: ReadonlyArray<Weekday> | undefined };

export type Weekday = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
export const WEEKDAYS: ReadonlyArray<Weekday> = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

/**
 * Warning of a request that was not met (RN-IA-CARDAPIO-003, DEC-341): `constraint:<index>:<reason>`, the index in
 * `options.constraints`. Reasons: `recipe-not-found`, `recipe-not-eligible` (no ingredient or serving, or the late snack
 * is off), `restricted` (someone cannot eat it: the restrictions win, RN-IA-CARDAPIO-005), `slot-taken` (another pin
 * took the meal), `empty-meal` (the request left a meal without recipes, so it stays empty, RN-ALI-CARDAPIO-007).
 */
export const constraintWarning = (index: number, reason: string) => `constraint:${index}:${reason}`;

/** Foods of a dish, with what its composite foods are made of. */
export const foodIdsOf = (dish: Dish): string[] => [...dish.ingredients, ...(dish.toBuy ?? [])].map((i) => i.foodId);

/** Indexes of the requests of this day that the recipe breaks (exclusions and preparation time). */
const breaks = (recipe: Dish, weekday: Weekday, constraints: ReadonlyArray<MenuConstraint>, categoryOf: (foodId: string) => string | null): number[] =>
  constraints.flatMap((c, i) => {
    if (c.type === 'exclude_food') return foodIdsOf(recipe).includes(c.foodId) ? [i] : [];
    if (c.type === 'exclude_category') return foodIdsOf(recipe).some((id) => categoryOf(id) === c.categoryId) ? [i] : [];
    // A recipe without a preparation time is not refused: nothing says it is over the limit.
    if (c.type === 'max_prep_minutes' && (!c.weekdays || c.weekdays.includes(weekday)))
      return recipe.prepMinutes !== null && recipe.prepMinutes > c.minutes ? [i] : [];
    return [];
  });

/** What was decided before generating, step by step (RF-ALI-CARDAPIO-016). */
export interface WeekPlan {
  /** The dish of each `slotKey`, `null` for a meal that is not planned; the others follow `missing`. */
  readonly chosen: ReadonlyMap<string, MealDish | null>;
  readonly missing: 'complete' | 'empty';
  /** The replaced menu: its days that are over stay as they were, unless someone chose for them. */
  readonly past?: { readonly before: string; readonly meals: ReadonlyArray<MenuMeal> };
}

/** Warning of a meal left without a choice: it goes when the meal gets a dish (RN-ALI-CARDAPIO-022). */
const EMPTY_MEAL = 'empty-meal:';

/**
 * RN-ALI-CARDAPIO-003, -006, -007: fills each planned meal of each day with an eligible dish, a recipe or a marked food
 * ("recipe" below stands for both). Order: the meals of the
 * day, Monday first; for each slot the recipe used the fewest times so far, then the one whose calories per serving are
 * closest to the meal's share of the family's average target, then by name. A recipe goes in at most twice a week;
 * beyond that only when the meal has no other recipe, with a warning. A meal without eligible recipes stays empty.
 */
export function planMeals(input: {
  readonly weekStart: string;
  readonly recipes: ReadonlyArray<Dish>;
  readonly members: ReadonlyArray<MenuMember>;
  readonly includeLateSnack: boolean;
  readonly constraints?: ReadonlyArray<MenuConstraint> | undefined;
  /** Category of a food of the ingredients (for `exclude_category`). */
  readonly categoryOf?: ((foodId: string) => string | null) | undefined;
  readonly plan?: WeekPlan | undefined;
}): { meals: MenuMeal[]; warnings: string[] } {
  const slots = [...PLANNED_MEALS, ...(input.includeLateSnack ? [LATE_SNACK] : [])];
  const withTargets = input.members.filter((m) => effectiveKcal(m.targets) !== null);
  const avgKcal = withTargets.length ? withTargets.reduce((a, m) => a + leftForMenu(m, 'kcal')!, 0) / withTargets.length : 2000;
  const shares = MEAL_SHARE[input.includeLateSnack ? 'withLateNightSnack' : 'withoutLateNightSnack'];
  const uses = new Map<string, number>();
  const meals: MenuMeal[] = [];
  const warnings = new Set<string>();
  const limiting = new Map<string, number>();
  let restricted = false;
  if (!input.members.some((m) => m.targets)) warnings.add('no-targets');
  const byName = [...input.recipes].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR') || a.recipeId.localeCompare(b.recipeId));
  const constraints = input.constraints ?? [];
  const categoryOf = input.categoryOf ?? (() => null);
  const unmet = new Map<number, string>();
  const miss = (i: number, reason: string) => {
    if (!unmet.has(i)) unmet.set(i, reason);
  };
  const { chosen: decided, missing, past } = input.plan ?? { chosen: new Map<string, MealDish | null>(), missing: 'complete' as const, past: undefined };
  const kept = (date: string) => !!past && date < past.before && !slots.some((meal) => decided.has(`${date}|${meal}`));
  if (past) meals.push(...past.meals.filter((m) => kept(m.date)));
  // Pins first (RN-IA-CARDAPIO-001): the recipe asked for that day and meal, if everyone can eat it.
  const pins = new Map<string, Dish>();
  constraints.forEach((c, i) => {
    if (c.type !== 'pin_recipe') return;
    const recipe = input.recipes.find((r) => !r.food && r.recipeId === c.recipeId);
    const key = `${WEEKDAYS.indexOf(c.weekday)}|${c.meal}`;
    if (!recipe) return miss(i, 'recipe-not-found');
    if (recipe.ingredients.length === 0 || recipe.servings < 1 || !slots.includes(c.meal)) return miss(i, 'recipe-not-eligible');
    if (input.members.some((m) => restrictionWarnings(recipe, m.restrictions).length > 0)) return miss(i, 'restricted');
    if (pins.has(key) || decided.has(`${weekDays(input.weekStart)[WEEKDAYS.indexOf(c.weekday)]!}|${c.meal}`)) return miss(i, 'slot-taken');
    pins.set(key, recipe);
  });
  for (const choice of decided.values()) for (const { recipeId } of choice ? dishesIn(choice) : []) uses.set(recipeId, (uses.get(recipeId) ?? 0) + 1);
  for (const recipe of pins.values()) uses.set(recipe.recipeId, (uses.get(recipe.recipeId) ?? 0) + 1);
  for (const [dayIndex, date] of weekDays(input.weekStart).entries()) {
    if (kept(date)) continue;
    const usedToday = new Set(
      slots.flatMap((meal) => {
        const choice = decided.get(`${date}|${meal}`);
        return choice ? dishesIn(choice).map((dish) => dish.recipeId) : [];
      }),
    );
    const weekday = WEEKDAYS[dayIndex]!;
    for (const meal of slots) {
      const choice = decided.get(`${date}|${meal}`);
      if (choice === null) continue;
      const pinned = choice ?? pins.get(`${dayIndex}|${meal}`);
      if (pinned) {
        for (const { recipeId } of dishesIn(pinned)) usedToday.add(recipeId);
        meals.push(mealWith({ date, meal }, pinned, input.members, input.includeLateSnack));
        continue;
      }
      if (missing === 'empty') {
        warnings.add(`${EMPTY_MEAL}${date}:${meal}`);
        continue;
      }
      const forMeal = byName.filter((r) => eligible(r, meal));
      if (forMeal.length === 0) {
        warnings.add(`no-recipes:${meal}`);
        continue;
      }
      // RN-ALI-RESTRICAO-004/-005: only what every member can eat; what limited is counted for the warning.
      const candidates = forMeal.filter((r) => {
        const conflicts = input.members.flatMap((m) => restrictionWarnings(r, m.restrictions));
        for (const c of new Set(conflicts)) limiting.set(c, (limiting.get(c) ?? 0) + 1);
        return conflicts.length === 0;
      });
      if (candidates.length === 0) {
        restricted = true;
        continue;
      }
      // The requests of this generation: a meal they leave without recipes stays empty, with a warning per request.
      const broken = new Map(candidates.map((r) => [r, breaks(r, weekday, constraints, categoryOf)] as const));
      const allowed = candidates.filter((r) => broken.get(r)!.length === 0);
      if (allowed.length === 0) {
        for (const list of broken.values()) for (const i of list) miss(i, 'empty-meal');
        continue;
      }
      const fresh = allowed.filter((r) => (uses.get(r.recipeId) ?? 0) < MAX_USES);
      const pool = fresh.length > 0 ? fresh : allowed;
      if (fresh.length === 0) warnings.add('repeated-recipes');
      const goal = (avgKcal * shares[meal]) / 100;
      const score = (r: Dish) => [(uses.get(r.recipeId) ?? 0) + (usedToday.has(r.recipeId) ? 0.5 : 0), Math.abs(r.perServing.kcal - goal)] as const;
      const chosen = pool.reduce((best, r) => {
        const [u, d] = score(r);
        const [bu, bd] = score(best);
        return u < bu || (u === bu && d < bd) ? r : best;
      });
      uses.set(chosen.recipeId, (uses.get(chosen.recipeId) ?? 0) + 1);
      usedToday.add(chosen.recipeId);
      meals.push(mealWith({ date, meal }, chosen, input.members, input.includeLateSnack));
    }
  }
  if (restricted || (warnings.has('repeated-recipes') && limiting.size > 0)) {
    const top = [...limiting].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([c]) => c);
    warnings.add(`restrictions:${top.join(',')}`.slice(0, 200));
  }
  for (const [i, reason] of [...unmet].sort((a, b) => a[0] - b[0])) warnings.add(constraintWarning(i, reason));
  return { meals, warnings: [...warnings] };
}

export function newMenu(input: {
  readonly familyId: string;
  readonly menuId: string;
  readonly weekStart: string;
  readonly recipes: ReadonlyArray<Dish>;
  readonly members: ReadonlyArray<MenuMember>;
  readonly includeLateSnack: boolean;
  readonly createdBy: string;
  readonly now: Date;
  readonly previousVersion: number;
  readonly constraints?: ReadonlyArray<MenuConstraint> | undefined;
  readonly categoryOf?: ((foodId: string) => string | null) | undefined;
  readonly plan?: WeekPlan | undefined;
}): WeeklyMenu {
  // Any food may be picked by hand (RN-ALI-CARDAPIO-027), also by a family without recipes.
  const chosen = [...(input.plan?.chosen.values() ?? [])].some((choice) => choice !== null);
  if (!chosen && !input.recipes.some((r) => r.ingredients.length > 0 && r.servings >= 1)) fail('no-recipes', 'The family has no recipe or marked food to plan with.');
  const { meals: planned, warnings } = planMeals(input);
  assertWeekFits(planned);
  const old = new Set(input.plan?.past?.meals);
  const toFit = weekDays(input.weekStart).filter((date) => !planned.some((m) => m.date === date && old.has(m)));
  const meals = fitDays(planned, input.members, toFit, { tuneServings: true });
  const at = input.now.toISOString();
  return withCoverage(
    {
      familyId: input.familyId,
      menuId: input.menuId,
      weekStart: input.weekStart,
      status: 'draft',
      includeLateSnack: input.includeLateSnack,
      meals,
      coverage: [],
      warnings,
      approvedTargets: null,
      approvedAt: null,
      approvedBy: null,
      changes: [],
      createdBy: input.createdBy,
      createdAt: at,
      updatedAt: at,
      version: input.previousVersion + 1,
    },
    input.members,
  );
}

const sameSlot = (a: { date: string; meal: Meal }, b: { date: string; meal: Meal }) => a.date === b.date && a.meal === b.meal;
const bySlot = (a: MenuMeal, b: MenuMeal) => a.date.localeCompare(b.date) || PLANNED_MEALS.concat(LATE_SNACK).indexOf(a.meal) - PLANNED_MEALS.concat(LATE_SNACK).indexOf(b.meal);

const inWeek = (menu: WeeklyMenu, date: string) => {
  if (!isDate(date) || date < menu.weekStart || date > addDays(menu.weekStart, 6)) fail('date-outside-week', 'The date is not in this menu week.');
};

/** Records the change when the menu is already approved (RN-ALI-CARDAPIO-002). */
const touch = (menu: WeeklyMenu, slots: ReadonlyArray<{ date: string; meal: Meal }>, by: string, now: Date): Pick<WeeklyMenu, 'changes' | 'updatedAt' | 'version'> => {
  const at = now.toISOString();
  return {
    changes: menu.status === 'approved' ? [...menu.changes, ...slots.map((s) => ({ at, by, date: s.date, meal: s.meal }))].slice(-200) : menu.changes,
    updatedAt: at,
    version: menu.version + 1,
  };
};

const checkServings = (servings: number): number => {
  if (!(servings >= SERVING_MIN && servings <= SERVING_MAX) || roundStep(servings) !== servings) fail('invalid-servings', 'Servings go from 0.5 to 3 in steps of 0.25.');
  return servings;
};

/** What a change of one meal may bring. */
export interface MealUpdate {
  readonly date: string;
  readonly meal: Meal;
  readonly recipe?: RecipeSnapshot;
  readonly servings?: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>;
  readonly ingredientAmounts?: ReadonlyArray<IngredientAmount>;
  readonly recalculate?: ReadonlyArray<string>;
  /** The meal as it should be, item by item (RN-ALI-CARDAPIO-026). */
  readonly items?: ReadonlyArray<PlateItem>;
  readonly itemAmounts?: ReadonlyArray<ItemAmount>;
  /** For the name of the meal in the clients that show one. */
  readonly locale?: Locale | undefined;
}

/**
 * A meal with several items (RN-ALI-CARDAPIO-009, -026). Adding or taking out an item, or another starting quantity, works the
 * plate out again for everyone; one item in the place of another keeps the calories it gave each member, none for who did not
 * eat it, and the others stay. What someone set by hand stays, unless the member goes back to what was calculated or gets another number of
 * servings of the plate, which moves everything on it.
 */
function updatePlate(current: MenuMeal | undefined, input: MealUpdate, members: ReadonlyArray<MenuMember>, withLateSnack: boolean): { readonly meal: MenuMeal; readonly from: FitOptions['from'] } {
  // A meal from before the items is a plate of one, and its portions set by hand are amounts of that item.
  const before: ReadonlyArray<MenuItem> =
    current?.items ??
    (current ? [{ recipe: current.recipe, quantity: current.recipe.food?.quantity ?? 1, servings: current.servings.map(({ servings, ...s }) => ({ ...s, quantity: round2(servings * (current.recipe.food?.quantity ?? 1)) })) }] : []);
  const items = input.items ? plateOf(input.items) : before.map(({ recipe, quantity }) => ({ recipe, quantity }));
  const oldOf = ({ recipe }: PlateItem) => before.find((i) => i.recipe.recipeId === recipe.recipeId);
  const same = (item: PlateItem, old: MenuItem | undefined) => old?.recipe.recipeId === item.recipe.recipeId && old.quantity === item.quantity && old.recipe.food?.measureId === item.recipe.food?.measureId;
  const different = items.filter((item, i) => !same(item, before[i]));
  // One item in the place of another: the plate is the same but for it.
  const swappedIn = items.length === before.length && different.length === 1 && !oldOf(different[0]!) ? different[0] : undefined;
  const swappedOut = swappedIn && before[items.indexOf(swappedIn)];
  const reworked = !current || (!swappedIn && (items.length !== before.length || items.some((item) => !same(item, oldOf(item)))));

  const known = (memberId: string) => members.some((m) => m.memberId === memberId) || fail('member-not-found', 'Member not found in this family.', 404);
  const byHand = new Map((input.servings ?? []).map((s) => [known(s.memberId) && s.memberId, checkServings(s.servings)]));
  for (const { memberId, itemId } of input.itemAmounts ?? []) {
    known(memberId);
    if (!items.some((i) => i.recipe.recipeId === itemId)) fail('item-not-in-meal', 'The meal has no such item.');
  }
  for (const { memberId, foodId, itemId } of input.ingredientAmounts ?? []) {
    known(memberId);
    if (!items.some((i) => (itemId ?? i.recipe.recipeId) === i.recipe.recipeId && i.recipe.flexibleIngredients?.some((f) => f.foodId === foodId))) fail('ingredient-not-flexible', 'Only the flexible ingredients of the recipe change for each member.');
  }

  const plates = members.map((member) => {
    const { memberId } = member;
    const mine = <T extends { readonly memberId: string }>(list: ReadonlyArray<T> | undefined) => list?.find((s) => s.memberId === memberId);
    const portionSet = byHand.get(memberId);
    const again = input.recalculate?.includes(memberId) ?? false;
    const oldPortion = again ? undefined : mine(current?.items && current.servings);
    const set = new Map<PlateItem, number>();
    const kept = new Map<PlateItem, ItemServing>();
    for (const item of items) {
      const amount = input.itemAmounts?.find((a) => a.memberId === memberId && a.itemId === item.recipe.recipeId);
      const old = again ? undefined : mine(oldOf(item)?.servings);
      if (old) kept.set(item, old);
      if (amount) set.set(item, checkAmount(amount.quantity));
      else if (old?.manual && portionSet === undefined && oldOf(item)!.recipe.food?.measureId === item.recipe.food?.measureId) set.set(item, old.quantity);
    }
    const auto = () => autoPortion(member, items, input.meal, withLateSnack, new Map([...set].map(([item, quantity]) => [item, itemValues({ ...item, quantity })])));
    const portion: MemberServing =
      portionSet !== undefined ? { memberId, servings: portionSet, manual: true } : oldPortion && (oldPortion.manual || !reworked) ? oldPortion : { memberId, servings: auto(), manual: false };
    const quantityOf = (item: PlateItem): number => {
      const byItem = set.get(item);
      if (byItem !== undefined) return byItem;
      const old = kept.get(item);
      if (old && !reworked && portionSet === undefined) return old.quantity;
      const left = item === swappedIn && portionSet === undefined ? mine(swappedOut!.servings) : undefined;
      if (left?.quantity === 0) return 0;
      if (left && member.targets && !isFlexible(item) && item.recipe.perServing.kcal > 0) return measurable(item.recipe, (eatenOf(swappedOut!.recipe, asServing(swappedOut!.recipe, left)).kcal / item.recipe.perServing.kcal) * (item.recipe.food?.quantity ?? 1));
      return itemServing(item, portion).quantity;
    };
    return {
      portion,
      servings: items.map((item): ItemServing => {
        const old = kept.get(item);
        const amounts = {
          ...(old ? manualAmounts(item, asServing(item.recipe, old)) : {}),
          ...Object.fromEntries((input.ingredientAmounts ?? []).filter((a) => a.memberId === memberId && (a.itemId ?? item.recipe.recipeId) === item.recipe.recipeId && item.recipe.flexibleIngredients?.some((f) => f.foodId === a.foodId)).map((a) => [a.foodId, a.amount])),
        };
        const quantity = quantityOf(item);
        // Who does not eat the item eats none of its ingredients, not even the amount set by hand before.
        const byItem = quantity === 0 ? [] : Object.keys(amounts);
        return { memberId, quantity, manual: set.has(item), ...(byItem.length > 0 ? { ingredientAmounts: amounts, manualIngredients: byItem } : {}) };
      }),
    };
  });

  const from: FitOptions['from'] =
    swappedIn && isFlexible(swappedIn)
      ? {
          meal: input.meal,
          recipeId: swappedIn.recipe.recipeId,
          amounts: new Map(
            swappedOut!.servings
              .filter((s) => s.quantity > 0 && members.some((m) => m.memberId === s.memberId && m.targets))
              .map((s) => {
                const amounts = amountsForKcal(swappedIn.recipe, eatenOf(swappedOut!.recipe, asServing(swappedOut!.recipe, s)).kcal / swappedIn.quantity);
                return [s.memberId, Object.fromEntries(Object.entries(amounts).map(([foodId, amount]) => [foodId, amount * swappedIn.quantity]))];
              }),
          ),
        }
      : undefined;
  const recipe = input.items || !current ? plateSnapshot(items, input.locale) : current.recipe;
  return {
    meal: { date: input.date, meal: input.meal, recipe, servings: plates.map((p) => p.portion), items: items.map((item, i) => ({ ...item, servings: plates.map((p) => p.servings[i]!) })) },
    from,
  };
}

/** By hand a member may eat none of an item; the rest is as in the diary (RN-ALI-DIARIO-006). */
const checkAmount = (quantity: number): number => (quantity === 0 ? 0 : checkQuantity(quantity));

/**
 * RF-ALI-CARDAPIO-004 / RN-ALI-CARDAPIO-009: changes one meal. With a recipe: the meal uses it (a copy of it now) and
 * the automatic servings are recomputed; with servings: those members' servings become manual; with amounts of flexible
 * ingredients (RN-ALI-CARDAPIO-018): they become manual too; with none of them: the meal leaves the menu. The other
 * flexible ingredients of the day are fitted again. A recipe outside the meals it applies to is allowed (the client asks first).
 * With `items`, or in a meal that has them, see `updatePlate`.
 */
export function updateMeal(
  menu: WeeklyMenu,
  input: MealUpdate,
  members: ReadonlyArray<MenuMember>,
  by: string,
  now: Date,
): WeeklyMenu {
  inWeek(menu, input.date);
  const current = menu.meals.find((m) => sameSlot(m, input));
  let meals: MenuMeal[];
  let from: FitOptions['from'];
  if (input.items || (current && !input.recipe && (input.itemAmounts || (current.items && (input.servings || input.ingredientAmounts || input.recalculate))))) {
    const updated = updatePlate(current, input, members, menu.includeLateSnack);
    from = updated.from;
    meals = [...menu.meals.filter((m) => m !== current), updated.meal].sort(bySlot);
    assertWeekFits(meals);
  } else if (!input.recipe && !input.servings && !input.ingredientAmounts && !input.recalculate) {
    if (!current) fail('meal-not-found', 'The menu has no such meal.', 404);
    meals = menu.meals.filter((m) => m !== current);
  } else {
    const recipe = input.recipe ?? current?.recipe ?? fail('recipe-required', 'Choose a recipe for this meal.');
    const manual: MemberServing[] = (input.servings ?? []).map((s) => {
      if (!members.some((m) => m.memberId === s.memberId)) fail('member-not-found', 'Member not found in this family.', 404);
      return { memberId: s.memberId, servings: checkServings(s.servings), manual: true };
    });
    // "Voltar ao calculado" forgets what was set by hand for these members; another recipe, only the amounts of the old one.
    const kept = (current?.items ? [] : (current?.servings ?? [])).filter((s) => !input.recalculate?.includes(s.memberId));
    const swapped = current !== undefined && (!!current.items || current.recipe.recipeId !== recipe.recipeId);
    const same = swapped ? [] : kept;
    const keep = [...manual, ...kept.filter((s) => s.manual && !manual.some((x) => x.memberId === s.memberId))];
    const had = swapped ? current.servings.filter((s) => members.some((m) => m.memberId === s.memberId && m.targets)) : [];
    for (const { memberId, foodId } of input.ingredientAmounts ?? []) {
      if (!members.some((m) => m.memberId === memberId)) fail('member-not-found', 'Member not found in this family.', 404);
      if (!recipe.flexibleIngredients?.some((i) => i.foodId === foodId)) fail('ingredient-not-flexible', 'Only the flexible ingredients of the recipe change for each member.');
    }
    const servings = servingsFor(members, recipe, input.meal, menu.includeLateSnack, keep).map((auto) => {
      const old = had.find((s) => s.memberId === auto.memberId);
      const serving = old && !auto.manual ? { ...auto, servings: servingForKcal(recipe, eatenInMeal(current!, old.memberId).kcal) } : auto;
      const before = same.find((s) => s.memberId === serving.memberId);
      const amounts = {
        ...(before ? manualAmounts({ recipe }, before) : {}),
        ...Object.fromEntries((input.ingredientAmounts ?? []).filter((a) => a.memberId === serving.memberId).map((a) => [a.foodId, a.amount])),
      };
      return withAmounts(serving, amounts, Object.keys(amounts));
    });
    if (current && swapped && recipe.flexibleIngredients?.length) {
      from = { meal: input.meal, recipeId: recipe.recipeId, amounts: new Map(had.map((s) => [s.memberId, amountsForKcal(recipe, eatenInMeal(current, s.memberId).kcal)])) };
    }
    meals = [...menu.meals.filter((m) => m !== current), { date: input.date, meal: input.meal, recipe, servings }].sort(bySlot);
  }
  return withCoverage({ ...menu, meals: fitDays(meals, members, [input.date], from ? { from } : {}), ...touch(menu, [input], by, now) }, members);
}

/**
 * RF-ALI-CARDAPIO-019 / RN-ALI-CARDAPIO-024: takes every meal of a day out of the menu. The other days stay as they are, and
 * the day has no warning of an empty meal: it was emptied on purpose.
 */
export function clearDay(menu: WeeklyMenu, date: string, members: ReadonlyArray<MenuMember>, by: string, now: Date): { readonly menu: WeeklyMenu; readonly cleared: ReadonlyArray<MenuMeal> } {
  inWeek(menu, date);
  const cleared = menu.meals.filter((m) => m.date === date);
  if (cleared.length === 0) fail('day-already-empty', 'The day has no meals in the menu.');
  const kept = {
    ...menu,
    meals: menu.meals.filter((m) => m.date !== date),
    warnings: menu.warnings.filter((w) => !w.startsWith(`${EMPTY_MEAL}${date}:`)),
    ...touch(menu, cleared, by, now),
  };
  return { menu: withCoverage(kept, members), cleared };
}

/** RF-ALI-CARDAPIO-020: the record of the week after the menu is discarded. */
export const discard = ({ familyId, menuId, weekStart, version }: WeeklyMenu, by: string, now: Date): DiscardedMenu => ({
  familyId,
  menuId,
  weekStart,
  status: 'discarded',
  discardedBy: by,
  discardedAt: now.toISOString(),
  version: version + 1,
});

/** RF-ALI-CARDAPIO-010 / RN-ALI-CARDAPIO-012: copies a meal (recipe and servings) to other slots of the same week. */
export function duplicateMeal(
  menu: WeeklyMenu,
  from: { readonly date: string; readonly meal: Meal },
  to: ReadonlyArray<{ readonly date: string; readonly meal: Meal }>,
  members: ReadonlyArray<MenuMember>,
  by: string,
  now: Date,
): WeeklyMenu {
  inWeek(menu, from.date);
  const source = menu.meals.find((m) => sameSlot(m, from)) ?? fail('meal-not-found', 'The menu has no such meal.', 404);
  for (const t of to) {
    inWeek(menu, t.date);
    if (sameSlot(t, from)) fail('same-meal', 'Choose another meal as the destination.');
  }
  const copies = to.map((t): MenuMeal => ({ date: t.date, meal: t.meal, recipe: source.recipe, servings: source.servings.map((s) => ({ ...s })), ...(source.items ? { items: source.items } : {}) }));
  const meals = [...menu.meals.filter((m) => !to.some((t) => sameSlot(t, m))), ...copies].sort(bySlot);
  assertWeekFits(meals);
  return withCoverage({ ...menu, meals: fitDays(meals, members, to.map((t) => t.date)), ...touch(menu, to, by, now) }, members);
}

/** RF-ALI-CARDAPIO-012: the meals of another week moved to this one, in Draft, servings recomputed with today's targets. */
export function copyOfWeek(
  source: WeeklyMenu,
  input: { readonly familyId: string; readonly menuId: string; readonly weekStart: string; readonly members: ReadonlyArray<MenuMember>; readonly createdBy: string; readonly now: Date; readonly previousVersion: number },
): WeeklyMenu {
  const offset = Math.round((Date.parse(`${input.weekStart}T00:00:00Z`) - Date.parse(`${source.weekStart}T00:00:00Z`)) / 86_400_000);
  const copied = source.meals.map((m): MenuMeal => {
    const slot = { date: addDays(m.date, offset), meal: m.meal };
    if (m.items) return plateMeal(slot, m.items, input.members, source.includeLateSnack, undefined, m.recipe);
    return { ...slot, recipe: m.recipe, servings: servingsFor(input.members, m.recipe, m.meal, source.includeLateSnack) };
  });
  const meals = fitDays(copied, input.members, weekDays(input.weekStart), { tuneServings: true });
  const at = input.now.toISOString();
  return withCoverage(
    {
      familyId: input.familyId,
      menuId: input.menuId,
      weekStart: input.weekStart,
      status: 'draft',
      includeLateSnack: source.includeLateSnack,
      meals,
      coverage: [],
      warnings: input.members.some((m) => m.targets) ? [] : ['no-targets'],
      approvedTargets: null,
      approvedAt: null,
      approvedBy: null,
      changes: [],
      createdBy: input.createdBy,
      createdAt: at,
      updatedAt: at,
      version: input.previousVersion + 1,
    },
    input.members,
  );
}

/** RF-ALI-CARDAPIO-005 / RN-ALI-CARDAPIO-010: Approved, with the targets and coverage of this moment. */
export function approve(menu: WeeklyMenu, members: ReadonlyArray<MenuMember>, by: string, now: Date): WeeklyMenu {
  if (menu.status === 'approved') fail('already-approved', 'The menu is already approved.', 409);
  // Approving accepts the servings as they are: the warnings of a changed target go (RN-ALI-MACRO-009).
  const fresh = withCoverage({ ...menu, warnings: menu.warnings.filter((w) => !w.startsWith(TARGETS_CHANGED)) }, members);
  const withTargets = members.filter((m) => m.targets);
  const approvedTargets = Object.fromEntries(withTargets.map((m) => [m.memberId, m.targets!]));
  const approvedDailyFoods = Object.fromEntries(withTargets.filter((m) => m.dailyFoods?.length).map((m) => [m.memberId, m.dailyFoods!]));
  const at = now.toISOString();
  return { ...fresh, status: 'approved', approvedTargets, approvedDailyFoods, approvedAt: at, approvedBy: by, updatedAt: at, version: menu.version + 1 };
}

/** The member's serving in a planned meal (RF-ALI-DIARIO-006): 1 when the member is not in it. */
export const memberServing = (meal: MenuMeal, memberId: string): number => meal.servings.find((s) => s.memberId === memberId)?.servings ?? 1;

/** The dish of a planned meal as the member eats it, with the amounts the menu adjusted for him (RN-ALI-DIARIO-007). */
export const memberDish = (meal: MealPart, memberId: string): RecipeSnapshot => dishFor(meal.recipe, meal.servings.find((s) => s.memberId === memberId));

/** The menu without what is of a member who is no longer in the family: portions, targets, daily foods and warnings. */
export const menuWithoutMember = (menu: WeeklyMenu, memberId: string): WeeklyMenu => {
  const others = <T extends { readonly memberId: string }>(list: ReadonlyArray<T>): ReadonlyArray<T> => list.filter((entry) => entry.memberId !== memberId);
  const without = <T>(byMember: Readonly<Record<string, T>>): Readonly<Record<string, T>> => Object.fromEntries(Object.entries(byMember).filter(([id]) => id !== memberId));
  const { dailyTotals, approvedDailyFoods } = menu;
  const left: WeeklyMenu = {
    ...menu,
    meals: menu.meals.map((meal) => ({ ...meal, servings: others(meal.servings), ...(meal.items ? { items: meal.items.map((item) => ({ ...item, servings: others(item.servings) })) } : {}) })),
    coverage: others(menu.coverage),
    warnings: menu.warnings.filter((code) => !code.split(':').includes(memberId)),
    approvedTargets: menu.approvedTargets && without(menu.approvedTargets),
    ...(dailyTotals ? { dailyTotals: without(dailyTotals) } : {}),
    ...(approvedDailyFoods ? { approvedDailyFoods: without(approvedDailyFoods) } : {}),
  };
  return JSON.stringify(left) === JSON.stringify(menu) ? menu : { ...left, version: menu.version + 1 };
};

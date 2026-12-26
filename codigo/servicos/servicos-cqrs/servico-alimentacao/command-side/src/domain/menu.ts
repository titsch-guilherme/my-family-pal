// The family's weekly menu (capability cardapio-semanal, RN-ALI-CARDAPIO-001 to -013). One menu per family and week
// (Monday to Sunday), Draft or Approved; each meal holds one dish, a recipe or a food the family marked for that meal
// (RN-ALI-ALIMENTO-021), copied when it entered the menu (RN-ALI-RECEITA-006), and the servings of each member. Pure
// rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { addDays, isDate } from './dates.ts';
import { MEALS, computeFromBasis, foodSnapshot, restrictionWarnings, type DishIngredient, type FlexibleIngredient, type Meal, type PlannedFood, type RecipeSnapshot } from './diary.ts';
import type { DailyFood } from './daily-foods.ts';
import type { FamilyFood, FoodValues, Macros } from './food.ts';
import type { Targets } from './member-data.ts';
import type { Ingredient, Recipe } from './recipe.ts';
import { amountEaten, dishFor, eatenOf, fitToTargets, metDistance, type Adjustable } from './flexible.ts';
import { buyingMeasure } from './shopping.ts';

export const PLANNED_MEALS: ReadonlyArray<Meal> = ['breakfast', 'lunch', 'afternoon_snack', 'dinner'];
export const LATE_SNACK: Meal = 'late_snack';
/** RN-ALI-CARDAPIO-004: servings in steps of 0.25 between 0.5 and 3; 1 for a member without a target. */
export const SERVING_MIN = 0.5;
export const SERVING_MAX = 3;
export const SERVING_STEP = 0.25;
/** RN-ALI-CARDAPIO-006: a recipe at most twice a week, unless recipes are lacking. */
export const MAX_USES = 2;
export const WARNINGS_MAX = 20;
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
  readonly recipe: RecipeSnapshot;
  readonly servings: ReadonlyArray<MemberServing>;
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
  /** Codes the clients write from the catalog (DEC-104): `no-targets`, `no-recipes:<meal>`, `repeated-recipes`, `restrictions:<allergen:x|diet:y>,...`, `coverage:<memberId>:<date>:<macro>:<percent>`. */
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

const dailyTotal = (m: MenuMember, key: keyof Macros): number => (m.dailyFoods ?? []).reduce((sum, f) => sum + f.values[key], 0);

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
export const dishOfFood = (food: FoodValues & { readonly foodId: string }, meals: ReadonlyArray<Meal>): Dish => ({
  ...foodSnapshot(food),
  servings: 1,
  meals,
  prepMinutes: null,
  ingredients: [{ foodId: food.foodId }],
});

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

/** Servings of a meal: manual ones kept, the others recomputed with the current targets (RN-ALI-CARDAPIO-009). */
export function servingsFor(members: ReadonlyArray<MenuMember>, recipe: RecipeSnapshot, meal: Meal, withLateSnack: boolean, keep: ReadonlyArray<MemberServing> = []): MemberServing[] {
  return members.map((m) => {
    const manual = keep.find((s) => s.memberId === m.memberId && s.manual);
    return manual ?? { memberId: m.memberId, servings: autoServing(m, recipe, meal, withLateSnack), manual: false };
  });
}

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

/** The meals of one day with the flexible ingredients of a member fitted to the target; the amounts set by hand stay. */
const fitMemberDay = (meals: ReadonlyArray<MenuMeal>, member: MenuMember): MenuMeal[] => {
  const day = meals.map((meal) => {
    const serving = meal.servings.find((s) => s.memberId === member.memberId);
    if (!serving) return { meal, serving, free: [] as Adjustable[] };
    const amounts = manualAmounts(meal, serving);
    const plain = withAmounts(serving, amounts, Object.keys(amounts));
    const free = (meal.recipe.flexibleIngredients ?? []).filter((i) => !(i.foodId in amounts)).map((ingredient) => ({ ingredient, amount: amountEaten(ingredient, plain) }));
    return { meal, serving: plain, free };
  });
  const total = (key: keyof Macros) => day.reduce((sum, { meal, serving }) => sum + (serving ? eatenOf(meal.recipe, serving)[key] : 0), dailyTotal(member, key));
  const { targets } = member;
  const free = day.flatMap((d) => d.free);
  const fitted = targets
    ? fitToTargets(free, { kcal: total('kcal'), proteinG: total('proteinG'), carbsG: total('carbsG'), fatG: total('fatG') }, { kcal: effectiveKcal(targets), proteinG: targets.proteinG, carbsG: targets.carbsG, fatG: targets.fatG })
    : free.map((f) => f.amount);
  const next = new Map(free.map((f, i) => [f, fitted[i]!]));
  return day.map(({ meal, serving, free: own }) => {
    if (!serving) return meal;
    const changed = own.filter((f) => next.get(f) !== f.amount).map((f) => [f.ingredient.foodId, next.get(f)!] as const);
    const mine = withAmounts(serving, { ...serving.ingredientAmounts, ...Object.fromEntries(changed) }, serving.manualIngredients ?? []);
    return { ...meal, servings: meal.servings.map((s) => (s.memberId === member.memberId ? mine : s)) };
  });
};

/** RN-ALI-CARDAPIO-017: the flexible ingredients of these days, one day at a time, for every member. */
export const fitDays = (meals: ReadonlyArray<MenuMeal>, members: ReadonlyArray<MenuMember>, dates: ReadonlyArray<string>): MenuMeal[] => {
  const byDate = new Map<string, MenuMeal[]>();
  for (const meal of meals) byDate.set(meal.date, [...(byDate.get(meal.date) ?? []), meal]);
  return [...byDate].flatMap(([date, day]) =>
    dates.includes(date) && day.some((m) => m.recipe.flexibleIngredients) ? members.reduce((fitted, member) => fitMemberDay(fitted, member), day) : day,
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
        const serving = meal.servings.find((x) => x.memberId === m.memberId);
        if (!serving) continue;
        const eaten = eatenOf(meal.recipe, serving);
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

/** RN-ALI-CARDAPIO-007: per member and day with meals, the macro furthest outside 90-110%. */
export function coverageWarnings(coverage: ReadonlyArray<Coverage>, meals: ReadonlyArray<MenuMeal>): string[] {
  const days = new Set(meals.map((m) => m.date));
  const found: Array<{ code: string; distance: number }> = [];
  for (const c of coverage) {
    if (!days.has(c.date)) continue;
    const macros = (['protein', 'carbs', 'fat'] as const).filter((k) => c.percent[k] !== undefined);
    const checked: Array<readonly [string, number]> = macros.length > 0 ? macros.map((k) => [k, c.percent[k]!] as const) : [['kcal', c.percent.kcal]];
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

/** Keeps the general warnings first and the coverage ones after, up to 20 (contract limit). */
const limitWarnings = (general: ReadonlyArray<string>, coverage: ReadonlyArray<string>) => [...general, ...coverage].slice(0, WARNINGS_MAX);

const generalWarnings = (warnings: ReadonlyArray<string>) => warnings.filter((w) => !w.startsWith('coverage:'));

/** Menu with its coverage and coverage warnings recomputed (the general warnings of the generation stay). */
export function withCoverage(menu: WeeklyMenu, members: ReadonlyArray<MenuMember>): WeeklyMenu {
  const coverage = coverageOf(menu.meals, members, menu.weekStart);
  return { ...menu, coverage, warnings: limitWarnings(generalWarnings(menu.warnings), coverageWarnings(coverage, menu.meals)) };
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
  // Pins first (RN-IA-CARDAPIO-001): the recipe asked for that day and meal, if everyone can eat it.
  const pins = new Map<string, Dish>();
  constraints.forEach((c, i) => {
    if (c.type !== 'pin_recipe') return;
    const recipe = input.recipes.find((r) => !r.food && r.recipeId === c.recipeId);
    const key = `${WEEKDAYS.indexOf(c.weekday)}|${c.meal}`;
    if (!recipe) return miss(i, 'recipe-not-found');
    if (recipe.ingredients.length === 0 || recipe.servings < 1 || !slots.includes(c.meal)) return miss(i, 'recipe-not-eligible');
    if (input.members.some((m) => restrictionWarnings(recipe, m.restrictions).length > 0)) return miss(i, 'restricted');
    if (pins.has(key)) return miss(i, 'slot-taken');
    pins.set(key, recipe);
  });
  for (const recipe of pins.values()) uses.set(recipe.recipeId, (uses.get(recipe.recipeId) ?? 0) + 1);
  for (const [dayIndex, date] of weekDays(input.weekStart).entries()) {
    const usedToday = new Set<string>();
    const weekday = WEEKDAYS[dayIndex]!;
    for (const meal of slots) {
      const pinned = pins.get(`${dayIndex}|${meal}`);
      if (pinned) {
        usedToday.add(pinned.recipeId);
        const recipe = snapshotOf(pinned);
        meals.push({ date, meal, recipe, servings: servingsFor(input.members, recipe, meal, input.includeLateSnack) });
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
      const recipe = snapshotOf(chosen);
      meals.push({ date, meal, recipe, servings: servingsFor(input.members, recipe, meal, input.includeLateSnack) });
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
}): WeeklyMenu {
  if (!input.recipes.some((r) => r.ingredients.length > 0 && r.servings >= 1)) fail('no-recipes', 'The family has no recipe or marked food to plan with.');
  const { meals: planned, warnings } = planMeals(input);
  const meals = fitDays(planned, input.members, weekDays(input.weekStart));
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

/**
 * RF-ALI-CARDAPIO-004 / RN-ALI-CARDAPIO-009: changes one meal. With a recipe: the meal uses it (a copy of it now) and
 * the automatic servings are recomputed; with servings: those members' servings become manual; with amounts of flexible
 * ingredients (RN-ALI-CARDAPIO-018): they become manual too; with none of them: the meal leaves the menu. The other
 * flexible ingredients of the day are fitted again. A recipe outside the meals it applies to is allowed (the client asks first).
 */
export function updateMeal(
  menu: WeeklyMenu,
  input: { readonly date: string; readonly meal: Meal; readonly recipe?: RecipeSnapshot; readonly servings?: ReadonlyArray<{ memberId: string; servings: number }>; readonly ingredientAmounts?: ReadonlyArray<IngredientAmount> },
  members: ReadonlyArray<MenuMember>,
  by: string,
  now: Date,
): WeeklyMenu {
  inWeek(menu, input.date);
  const current = menu.meals.find((m) => sameSlot(m, input));
  let meals: MenuMeal[];
  if (!input.recipe && !input.servings && !input.ingredientAmounts) {
    if (!current) fail('meal-not-found', 'The menu has no such meal.', 404);
    meals = menu.meals.filter((m) => m !== current);
  } else {
    const recipe = input.recipe ?? current?.recipe ?? fail('recipe-required', 'Choose a recipe for this meal.');
    const manual: MemberServing[] = (input.servings ?? []).map((s) => {
      if (!members.some((m) => m.memberId === s.memberId)) fail('member-not-found', 'Member not found in this family.', 404);
      if (!(s.servings >= SERVING_MIN && s.servings <= SERVING_MAX) || roundStep(s.servings) !== s.servings) fail('invalid-servings', 'Servings go from 0.5 to 3 in steps of 0.25.');
      return { memberId: s.memberId, servings: s.servings, manual: true };
    });
    const keep = [...manual, ...(current?.servings ?? []).filter((s) => s.manual && !manual.some((x) => x.memberId === s.memberId))];
    // Another recipe drops the amounts set by hand, like generating again does.
    const same = current?.recipe.recipeId === recipe.recipeId ? current.servings : [];
    for (const { memberId, foodId } of input.ingredientAmounts ?? []) {
      if (!members.some((m) => m.memberId === memberId)) fail('member-not-found', 'Member not found in this family.', 404);
      if (!recipe.flexibleIngredients?.some((i) => i.foodId === foodId)) fail('ingredient-not-flexible', 'Only the flexible ingredients of the recipe change for each member.');
    }
    const servings = servingsFor(members, recipe, input.meal, menu.includeLateSnack, keep).map((serving) => {
      const before = same.find((s) => s.memberId === serving.memberId);
      const amounts = {
        ...(before ? manualAmounts({ recipe }, before) : {}),
        ...Object.fromEntries((input.ingredientAmounts ?? []).filter((a) => a.memberId === serving.memberId).map((a) => [a.foodId, a.amount])),
      };
      return withAmounts(serving, amounts, Object.keys(amounts));
    });
    meals = [...menu.meals.filter((m) => m !== current), { date: input.date, meal: input.meal, recipe, servings }].sort(bySlot);
  }
  return withCoverage({ ...menu, meals: fitDays(meals, members, [input.date]), ...touch(menu, [input], by, now) }, members);
}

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
  const copies = to.map((t): MenuMeal => ({ date: t.date, meal: t.meal, recipe: source.recipe, servings: source.servings.map((s) => ({ ...s })) }));
  const meals = [...menu.meals.filter((m) => !to.some((t) => sameSlot(t, m))), ...copies].sort(bySlot);
  return withCoverage({ ...menu, meals: fitDays(meals, members, to.map((t) => t.date)), ...touch(menu, to, by, now) }, members);
}

/** RF-ALI-CARDAPIO-012: the meals of another week moved to this one, in Draft, servings recomputed with today's targets. */
export function copyOfWeek(
  source: WeeklyMenu,
  input: { readonly familyId: string; readonly menuId: string; readonly weekStart: string; readonly members: ReadonlyArray<MenuMember>; readonly createdBy: string; readonly now: Date; readonly previousVersion: number },
): WeeklyMenu {
  const offset = Math.round((Date.parse(`${input.weekStart}T00:00:00Z`) - Date.parse(`${source.weekStart}T00:00:00Z`)) / 86_400_000);
  const copied = source.meals.map((m): MenuMeal => ({ date: addDays(m.date, offset), meal: m.meal, recipe: m.recipe, servings: servingsFor(input.members, m.recipe, m.meal, source.includeLateSnack) }));
  const meals = fitDays(copied, input.members, weekDays(input.weekStart));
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
export const memberDish = (meal: MenuMeal, memberId: string): RecipeSnapshot => dishFor(meal.recipe, meal.servings.find((s) => s.memberId === memberId));

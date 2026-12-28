// The menu made step by step (RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021, -022): what was chosen for each day, kept on this
// device until "Criar cardápio". Only ids and dates: the amounts are the service's, calculated again each time.

import { addDays, daysBetween, isPastWeek, MEALS, weekDays, type Dish, type Meal, type MealChoice, type MenuMeal } from './menu.ts';

export interface PlanDraft {
  readonly weekStart: string;
  /** Meals to plan (RN-ALI-CARDAPIO-003). */
  readonly meals: ReadonlyArray<Meal>;
  readonly choices: ReadonlyArray<MealChoice>;
  /** Dishes chosen with their restriction warning on screen: the conflict does not open the meal again. */
  readonly accepted?: ReadonlyArray<string> | undefined;
  /** When it was last changed, ISO date and time. */
  readonly savedAt: string;
}

export const FIRST_MEALS: ReadonlyArray<Meal> = ['breakfast', 'lunch', 'afternoon_snack', 'dinner'];
const KEPT_DAYS = 7;

/** Monday to Sunday; in the current week, from today on. */
export const planDays = (weekStart: string, today: string): string[] => weekDays(weekStart).filter((d) => d >= today);

const inOrder = (meals: ReadonlyArray<Meal>) => MEALS.filter((m) => meals.includes(m));
const isSlot = (c: MealChoice, date: string, meal: Meal) => c.date === date && c.meal === meal;

/** Undefined while the meal is open; null is "Não planejar". */
export const choiceOf = (plan: PlanDraft, date: string, meal: Meal): string | null | undefined => plan.choices.find((c) => isSlot(c, date, meal))?.recipeId;

export const openMeals = (plan: PlanDraft, date: string): Meal[] => inOrder(plan.meals).filter((m) => choiceOf(plan, date, m) === undefined);
export const isDayReady = (plan: PlanDraft, date: string): boolean => openMeals(plan, date).length === 0;
export const missingCount = (plan: PlanDraft, days: ReadonlyArray<string>): number => days.reduce((sum, d) => sum + openMeals(plan, d).length, 0);

export const choose = (plan: PlanDraft, choices: ReadonlyArray<MealChoice>): PlanDraft => ({ ...plan, choices: [...plan.choices.filter((c) => !choices.some((n) => isSlot(c, n.date, n.meal))), ...choices] });
export const reopen = (plan: PlanDraft, slots: ReadonlyArray<{ readonly date: string; readonly meal: Meal }>): PlanDraft => ({ ...plan, choices: plan.choices.filter((c) => !slots.some((s) => isSlot(c, s.date, s.meal))) });

/** The first day still to choose, or null with every day ready. */
export const nextDay = (plan: PlanDraft, days: ReadonlyArray<string>): string | null => days.find((d) => !isDayReady(plan, d)) ?? null;
/** Marks a dish as chosen in spite of its warning. */
export const accept = (plan: PlanDraft, dish: Pick<Dish, 'recipeId' | 'warnings'> | undefined): PlanDraft =>
  !dish || dish.warnings.length === 0 || plan.accepted?.includes(dish.recipeId) ? plan : { ...plan, accepted: [...(plan.accepted ?? []), dish.recipeId] };

/** On coming back to a plan: a dish that left the catalog, or that now conflicts with a restriction, is to choose again. */
export const withCatalog = (plan: PlanDraft, dishes: ReadonlyArray<Pick<Dish, 'recipeId' | 'warnings'>>): PlanDraft => {
  const stays = (id: string) => dishes.some((d) => d.recipeId === id && (d.warnings.length === 0 || plan.accepted?.includes(id)));
  const choices = plan.choices.filter((c) => c.recipeId === null || stays(c.recipeId));
  return choices.length === plan.choices.length ? plan : { ...plan, choices };
};

/** What the service needs to know: the choices of the days ahead, and the meals nobody wants planned as "Não planejar". */
export const choicesToSend = (plan: PlanDraft, days: ReadonlyArray<string>): MealChoice[] => [
  ...plan.choices.filter((c) => days.includes(c.date) && plan.meals.includes(c.meal)),
  ...days.flatMap((date) => FIRST_MEALS.filter((m) => !plan.meals.includes(m)).map((meal) => ({ date, meal, recipeId: null }))),
];

/** A meal of the day before, to bring to another one: dinner first (RN-ALI-CARDAPIO-021). */
export interface CopySource {
  readonly date: string;
  /** Of the menu that exists, not of this plan. */
  readonly fromMenu: boolean;
  readonly meals: ReadonlyArray<{ readonly meal: Meal; readonly recipeId: string }>;
}

/**
 * Where "Copiar de" copies from: the day before in the plan or, on its first day, the last day before it with meals in the
 * menus that exist. Dishes that left the catalog are out; null without anything to copy.
 */
export function copySource(plan: PlanDraft, date: string, days: ReadonlyArray<string>, before: ReadonlyArray<Pick<MenuMeal, 'date' | 'meal' | 'recipeId'>>, exists: (recipeId: string) => boolean): CopySource | null {
  const first = date === days[0];
  const from = first ? before.filter((m) => m.date < date).reduce<string | null>((last, m) => (last === null || m.date > last ? m.date : last), null) : addDays(date, -1);
  if (from === null) return null;
  const chosen = first ? before.filter((m) => m.date === from) : plan.choices.filter((c): c is MealChoice & { recipeId: string } => c.date === from && c.recipeId !== null && plan.meals.includes(c.meal));
  const meals = chosen
    .filter((c) => exists(c.recipeId))
    .map(({ meal, recipeId }) => ({ meal, recipeId }))
    .sort((a, b) => MEALS.indexOf(b.meal) - MEALS.indexOf(a.meal));
  return meals.length > 0 ? { date: from, fromMenu: first, meals } : null;
}

/** "Copiar o dia inteiro": each meal into the same one, only where nothing was chosen yet. */
export const copyWholeDay = (plan: PlanDraft, date: string, source: CopySource): PlanDraft => {
  const open = openMeals(plan, date);
  return choose(plan, source.meals.filter((m) => open.includes(m.meal)).map((m) => ({ date, ...m })));
};

/** Days that already have something else for the meal: repeating asks before changing them. */
export const repeatConflicts = (plan: PlanDraft, meal: Meal, recipeId: string, dates: ReadonlyArray<string>): string[] =>
  dates.filter((d) => {
    const there = choiceOf(plan, d, meal);
    return there !== undefined && there !== recipeId;
  });

/** Kept for 7 days or until the week is over (RN-ALI-CARDAPIO-022). */
export const isPlanAlive = (plan: PlanDraft, today: string): boolean => !isPastWeek(plan.weekStart, today) && daysBetween(plan.savedAt.slice(0, 10), today) < KEPT_DAYS;

/** Reads what was kept, or null when it is not a plan (another version of the app, edited by hand). */
export function parsePlan(text: string | null): PlanDraft | null {
  try {
    const plan = JSON.parse(text ?? 'null') as PlanDraft | null;
    const ok =
      plan !== null &&
      typeof plan.weekStart === 'string' &&
      typeof plan.savedAt === 'string' &&
      Array.isArray(plan.meals) &&
      plan.meals.length > 0 &&
      plan.meals.every((m) => MEALS.includes(m)) &&
      Array.isArray(plan.choices) &&
      (plan.accepted === undefined || Array.isArray(plan.accepted)) &&
      plan.choices.every((c) => typeof c.date === 'string' && MEALS.includes(c.meal) && (c.recipeId === null || typeof c.recipeId === 'string'));
    return ok ? plan : null;
  } catch {
    return null;
  }
}

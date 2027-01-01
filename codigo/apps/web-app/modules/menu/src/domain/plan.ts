// The menu made step by step (RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021, -022): what was chosen for each day, kept on this
// device until "Criar cardápio". Only ids and dates: the amounts are the service's, calculated again each time.

import { addDays, daysBetween, isPastWeek, itemsOf, MEALS, toSend, weekDays, type Dish, type Meal, type MealChoice, type MenuMeal, type PickedItem } from './menu.ts';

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

/** Undefined while the meal is open. */
export const choiceAt = (plan: PlanDraft, date: string, meal: Meal): MealChoice | undefined => plan.choices.find((c) => isSlot(c, date, meal));
/** Whether something is to be eaten, and not "Não planejar". */
export const isPlanned = (choice: MealChoice | undefined): choice is MealChoice => !!choice && !(choice.recipeId === null);
/** The recipes and foods of a choice, by id. */
export const idsOf = (choice: Pick<MealChoice, 'recipeId' | 'items'>): string[] => [...new Set(choice.items?.map((i) => i.itemId) ?? (choice.recipeId ? [choice.recipeId] : []))];
/** The same dish, or the same items in the same quantities. */
const sameChoice = (a: MealChoice | undefined, b: MealChoice | undefined) => {
  const content = (c: MealChoice | undefined) => c && JSON.stringify(c.items ? c.items.map((i) => [i.itemId, i.measureId, i.quantity]) : c.recipeId);
  return content(a) === content(b);
};

export const openMeals = (plan: PlanDraft, date: string): Meal[] => inOrder(plan.meals).filter((m) => !choiceAt(plan, date, m));
export const isDayReady = (plan: PlanDraft, date: string): boolean => openMeals(plan, date).length === 0;
export const missingCount = (plan: PlanDraft, days: ReadonlyArray<string>): number => days.reduce((sum, d) => sum + openMeals(plan, d).length, 0);

export const choose = (plan: PlanDraft, choices: ReadonlyArray<MealChoice>): PlanDraft => ({ ...plan, choices: [...plan.choices.filter((c) => !choices.some((n) => isSlot(c, n.date, n.meal))), ...choices] });
export const reopen = (plan: PlanDraft, slots: ReadonlyArray<{ readonly date: string; readonly meal: Meal }>): PlanDraft => ({ ...plan, choices: plan.choices.filter((c) => !slots.some((s) => isSlot(c, s.date, s.meal))) });

/** The first day still to choose, or null with every day ready. */
export const nextDay = (plan: PlanDraft, days: ReadonlyArray<string>): string | null => days.find((d) => !isDayReady(plan, d)) ?? null;
type Warned = Pick<Dish, 'recipeId' | 'warnings'>;
/** Marks the dishes as chosen in spite of their warnings. */
export const accept = (plan: PlanDraft, ids: ReadonlyArray<string>, dishes: ReadonlyArray<Warned>): PlanDraft => {
  const warned = ids.filter((id) => !plan.accepted?.includes(id) && dishes.some((d) => d.recipeId === id && d.warnings.length > 0));
  return warned.length === 0 ? plan : { ...plan, accepted: [...(plan.accepted ?? []), ...warned] };
};

/** The choice without some of its items, or undefined when nothing is left. */
const without = (choice: MealChoice, gone: (item: PickedItem) => boolean): MealChoice | undefined => {
  const items = choice.items!.filter((i) => !gone(i));
  return items.length === choice.items!.length ? choice : items.length > 0 ? { ...choice, items } : undefined;
};
const eachChoice = (plan: PlanDraft, change: (choice: MealChoice) => MealChoice | undefined): PlanDraft => {
  const choices = plan.choices.flatMap((c) => change(c) ?? []);
  return choices.length === plan.choices.length && choices.every((c, i) => c === plan.choices[i]) ? plan : { ...plan, choices };
};

/** "Tirar": the item leaves the meal, which is to choose again without any. */
export const withoutItem = (plan: PlanDraft, date: string, meal: Meal, itemId: string): PlanDraft => eachChoice(plan, (c) => (isSlot(c, date, meal) && c.items ? without(c, (i) => i.itemId === itemId) : c));

/** What the service says it no longer has (`unavailable`) leaves the plan, if it is still what was chosen in `asked`. */
export const withoutLost = (plan: PlanDraft, lost: ReadonlyArray<{ readonly date: string; readonly meal: Meal; readonly itemIds?: ReadonlyArray<string> | undefined }>, asked = plan): PlanDraft =>
  eachChoice(plan, (c) => {
    const slot = lost.find((s) => isSlot(c, s.date, s.meal));
    if (!slot || !isPlanned(c) || !sameChoice(c, choiceAt(asked, c.date, c.meal))) return c;
    return c.items && slot.itemIds ? without(c, (i) => slot.itemIds!.includes(i.itemId)) : undefined;
  });

/** On coming back to a plan: a dish that left the catalog, or that now conflicts with a restriction, is to choose again. */
export const withCatalog = (plan: PlanDraft, dishes: ReadonlyArray<Warned>): PlanDraft => {
  const dishOf = (id: string) => dishes.find((d) => d.recipeId === id);
  const fits = (dish: Warned) => dish.warnings.length === 0 || !!plan.accepted?.includes(dish.recipeId);
  const stays = (id: string) => {
    const dish = dishOf(id);
    return !!dish && fits(dish);
  };
  // A food nobody marked for the menu is not on the list, and stays.
  return eachChoice(plan, (c) => (c.items ? without(c, ({ itemKind, itemId }) => !(stays(itemId) || (itemKind === 'food' && !dishOf(itemId)))) : !isPlanned(c) || stays(c.recipeId!) ? c : undefined));
};

/** What the service needs to know: the choices of the days ahead, and the meals nobody wants planned as "Não planejar". */
export const choicesToSend = (plan: PlanDraft, days: ReadonlyArray<string>): MealChoice[] => [
  ...plan.choices.filter((c) => days.includes(c.date) && plan.meals.includes(c.meal)).map(({ items, ...c }) => ({ ...c, ...(items ? { items: toSend(items) } : {}) })),
  ...days.flatMap((date) => FIRST_MEALS.filter((m) => !plan.meals.includes(m)).map((meal) => ({ date, meal, recipeId: null }))),
];

/** A meal of the day before, to bring to another one: dinner first (RN-ALI-CARDAPIO-021). */
export interface CopySource {
  readonly date: string;
  /** Of the menu that exists, not of this plan. */
  readonly fromMenu: boolean;
  readonly meals: ReadonlyArray<Pick<MealChoice, 'meal' | 'recipeId' | 'items'>>;
}

/**
 * Where "Copiar de" copies from: the day before in the plan or, on its first day, the last day before it with meals in the
 * menus that exist. Dishes that left the catalog are out; null without anything to copy.
 */
export function copySource(plan: PlanDraft, date: string, days: ReadonlyArray<string>, before: ReadonlyArray<Pick<MenuMeal, 'date' | 'meal' | 'recipeId'> & Partial<MenuMeal>>, exists: (recipeId: string) => boolean): CopySource | null {
  const first = date === days[0];
  const from = first ? before.filter((m) => m.date < date).reduce<string | null>((last, m) => (last === null || m.date > last ? m.date : last), null) : addDays(date, -1);
  if (from === null) return null;
  const chosen: ReadonlyArray<MealChoice> = first
    ? before.filter((m) => m.date === from).map((m) => ({ date: m.date, meal: m.meal, ...(m.items ? { items: itemsOf({ recipeName: '', ...m }) } : { recipeId: m.recipeId }) }))
    : plan.choices.filter((c) => c.date === from && isPlanned(c) && plan.meals.includes(c.meal));
  const meals = chosen
    .flatMap((c) => (c.items ? (without(c, (i) => i.itemKind === 'recipe' && !exists(i.itemId)) ?? []) : exists(c.recipeId!) ? c : []))
    .map(({ date: _from, ...choice }) => choice)
    .sort((a, b) => MEALS.indexOf(b.meal) - MEALS.indexOf(a.meal));
  return meals.length > 0 ? { date: from, fromMenu: first, meals } : null;
}

/** "Copiar o dia inteiro": each meal into the same one, only where nothing was chosen yet. */
export const copyWholeDay = (plan: PlanDraft, date: string, source: CopySource): PlanDraft => {
  const open = openMeals(plan, date);
  return choose(plan, source.meals.filter((m) => open.includes(m.meal)).map((m) => ({ date, ...m })));
};

/** Days that already have something else for the meal: repeating asks before changing them. */
export const repeatConflicts = (plan: PlanDraft, choice: MealChoice, dates: ReadonlyArray<string>): string[] =>
  dates.filter((d) => {
    const there = choiceAt(plan, d, choice.meal);
    return !!there && !sameChoice(there, choice);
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
      plan.choices.every((c) => typeof c.date === 'string' && MEALS.includes(c.meal) && (c.items === undefined ? c.recipeId === null || typeof c.recipeId === 'string' : Array.isArray(c.items) && c.items.length > 0 && c.items.every((i: Partial<PickedItem>) => typeof i.itemId === 'string' && i.quantity! > 0)));
    return ok ? plan : null;
  } catch {
    return null;
  }
}

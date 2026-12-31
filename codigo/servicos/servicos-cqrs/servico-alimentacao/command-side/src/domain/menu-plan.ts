// Planning the week step by step (RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021, -022, ADR-0092): the dishes the family chose
// for some meals, and the preview of one day with them, before anything is stored. Pure rules: no I/O.

import { DomainError } from '@mfp/service-kit/errors';
import { addDays, isDate } from './dates.ts';
import { MEALS, restrictionWarnings, type Meal } from './diary.ts';
import type { Locale } from './food.ts';
import { KCAL_PER_GRAM, metDistance } from './flexible.ts';
import { eatenInMeal } from './menu-items.ts';
import {
  LATE_SNACK,
  MEAL_SHARE,
  PLANNED_MEALS,
  SERVING_MAX,
  SERVING_MIN,
  coverageOf,
  dailyTotal,
  dishesIn,
  effectiveKcal,
  eligible,
  fitDays,
  mealWith,
  mondayOf,
  planMeals,
  type Coverage,
  type Dish,
  type MealDish,
  type MenuMeal,
  type MenuMember,
} from './menu.ts';

/** A food or recipe picked for a meal, with its quantity in one serving of the plate (RN-ALI-CARDAPIO-026 a). */
export interface PickedItem {
  readonly itemKind: 'food' | 'recipe';
  readonly itemId: string;
  /** Only in a food; without it, the food's default measure. */
  readonly measureId?: string | undefined;
  /** Of the measure; servings, in a recipe. */
  readonly quantity: number;
}

/** What the family decided for one meal: a dish, several items, or `recipeId: null` for "Não planejar". */
export interface MealChoice {
  readonly date: string;
  readonly meal: Meal;
  readonly recipeId?: string | null | undefined;
  readonly items?: ReadonlyArray<PickedItem> | undefined;
}

/** The choices with their dishes, by `slotKey`; `null` is a meal nobody plans. */
export type ChosenDishes = ReadonlyMap<string, MealDish | null>;

/** The dish of a picked item; nothing when it left the catalog. */
export type FindItem = (item: PickedItem) => Dish | undefined;

const notPlanned = (c: MealChoice): boolean => !c.items && c.recipeId === null;

export const slotKey = (date: string, meal: Meal): string => `${date}|${meal}`;

/** RN-ALI-CARDAPIO-021: how many suggestions each meal shows. */
export const SUGGESTIONS = 3;
/** Fitting the day with a dish costs about 10 ms for a large family, so only the most promising ones are fitted. */
const SHORTLIST = 8;

const MACROS = ['kcal', 'proteinG', 'carbsG', 'fatG'] as const;

const fail = (code: string, message: string, status = 422): never => {
  throw new DomainError(code, message, status);
};

/** The late-night snack is planned when it was asked for, or when someone chose a dish for it (RN-ALI-CARDAPIO-003). */
export const plansLateSnack = (asked: boolean | undefined, choices: ReadonlyArray<MealChoice>, otherwise = false): boolean =>
  asked ?? (choices.some((c) => c.meal === LATE_SNACK && !notPlanned(c)) || otherwise);

/**
 * The dishes of each choice. A dish with a dietary restriction or made for another meal is accepted: the app warned and the
 * person decided. `missing` receives the choices with something that left the catalog, and what is left of the meal stays;
 * without it, that is an error.
 */
export function chosenDishes(
  choices: ReadonlyArray<MealChoice>,
  dishes: ReadonlyArray<Dish>,
  weekStart: string,
  { findItem, missing, locale }: { readonly findItem?: FindItem | undefined; readonly missing?: (choice: MealChoice, itemIds: ReadonlyArray<string>) => void; readonly locale?: Locale | undefined } = {},
): ChosenDishes {
  const byId = new Map(dishes.map((d) => [d.recipeId, d]));
  const chosen = new Map<string, MealDish | null>();
  const usable = (dish: Dish) => (dish.ingredients.length === 0 || dish.servings < 1 ? fail('recipe-not-eligible', 'The recipe has no ingredient or serving.') : dish);
  const gone = (choice: MealChoice, itemIds: ReadonlyArray<string>) => (missing ? missing(choice, itemIds) : fail('recipe-not-found', 'Recipe or food not found in the family.', 404));
  for (const choice of choices) {
    const { date, meal, recipeId, items } = choice;
    if (!isDate(date) || date < weekStart || date > addDays(weekStart, 6)) fail('date-outside-week', 'The date is not in this menu week.');
    const key = slotKey(date, meal);
    if (chosen.has(key)) fail('repeated-choice', 'Each meal has one choice.');
    if (items) {
      const found = items.map((item) => ({ item, dish: findItem?.(item) }));
      const plate = found.flatMap(({ item, dish }) => (dish ? [{ dish: usable(dish), quantity: item.quantity, measureId: item.measureId }] : []));
      const left = found.filter(({ dish }) => !dish).map(({ item }) => item.itemId);
      if (left.length > 0) gone(choice, left);
      if (plate.length > 0) chosen.set(key, { plate, locale });
      else if (left.length === 0) fail('item-required', 'Choose at least one item for this meal.');
      continue;
    }
    if (recipeId === undefined) fail('choice-without-dish', 'Each choice has a dish, items or `null`.');
    const dish = recipeId === null ? null : byId.get(recipeId!);
    if (dish !== undefined) chosen.set(key, dish && usable(dish));
    else gone(choice, [recipeId!]);
  }
  return chosen;
}

/**
 * "Completar com o app" (RN-ALI-CARDAPIO-021): what was chosen from `from` on and, for the meals still open, the dishes the
 * generator would take. A meal without any possible dish stays open.
 */
export function completeWeek(input: {
  readonly from: string;
  readonly choices: ReadonlyArray<MealChoice>;
  readonly chosen: ChosenDishes;
  readonly dishes: ReadonlyArray<Dish>;
  readonly members: ReadonlyArray<MenuMember>;
  readonly includeLateSnack: boolean;
}): MealChoice[] {
  const { from, chosen, includeLateSnack } = input;
  const weekStart = mondayOf(from);
  // The days that are over are not planned, so their dishes do not count as used.
  const over = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
    .filter((date) => date < from)
    .flatMap((date) => MEALS.map((meal) => [slotKey(date, meal), null] as const));
  const { meals } = planMeals({ weekStart, recipes: input.dishes, members: input.members, includeLateSnack, plan: { chosen: new Map([...over, ...chosen]), missing: 'complete' } });
  const decided = input.choices.flatMap((c): MealChoice[] => {
    if (c.date < from || !(c.items || notPlanned(c))) return [];
    const dishes = c.items && chosen.get(slotKey(c.date, c.meal));
    if (!c.items) return [c];
    // What left the catalog leaves the choice too.
    return dishes ? [{ ...c, items: c.items.filter((i) => dishesIn(dishes).some((dish) => dish.recipeId === i.itemId)) }] : [];
  });
  const other = meals.filter((m) => m.date >= from && !m.items);
  return [...decided, ...other.map(({ date, meal, recipe }) => ({ date, meal, recipeId: recipe.recipeId }))].sort(
    (a, b) => a.date.localeCompare(b.date) || MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal),
  );
}

export interface DayPreview {
  readonly date: string;
  readonly meals: ReadonlyArray<MenuMeal>;
  /** Of the part of the target that falls to the meals already decided, until all of them are (`partial`). */
  readonly coverage: ReadonlyArray<Coverage>;
  readonly partial: boolean;
  readonly suggestions: ReadonlyArray<Dish>;
}

/** RN-ALI-DIARIO-004: the member with the part of the target of the meals decided, the daily foods always whole. */
const withPartOfTarget = (member: MenuMember, part: number): MenuMember => {
  const { targets } = member;
  if (!targets || part >= 1) return member;
  const share = (target: number | null, key: 'kcal' | 'proteinG' | 'carbsG' | 'fatG') => {
    if (target === null) return null;
    const daily = dailyTotal(member, key);
    return daily + part * (target - daily);
  };
  return {
    ...member,
    targets: { ...targets, kcal: share(effectiveKcal(targets), 'kcal'), proteinG: share(targets.proteinG, 'proteinG'), carbsG: share(targets.carbsG, 'carbsG'), fatG: share(targets.fatG, 'fatG') },
  };
};

/**
 * One day of the week being planned: what each member eats of the dishes chosen so far, the same way the menu will have it
 * (RN-ALI-CARDAPIO-004, -017, -019), and the suggestions for one meal still open.
 */
export function previewDay(input: {
  readonly date: string;
  readonly chosen: ChosenDishes;
  readonly dishes: ReadonlyArray<Dish>;
  readonly members: ReadonlyArray<MenuMember>;
  readonly includeLateSnack: boolean;
  /** The meal to suggest dishes for. */
  readonly suggestFor?: Meal | undefined;
}): DayPreview {
  const { date, chosen, members, includeLateSnack } = input;
  const slots = [...PLANNED_MEALS, ...(includeLateSnack ? [LATE_SNACK] : [])];
  const shares = MEAL_SHARE[includeLateSnack ? 'withLateNightSnack' : 'withoutLateNightSnack'];
  const weekStart = mondayOf(date);

  const planned = (meal: Meal, choice: MealDish): MenuMeal => mealWith({ date, meal }, choice, members, includeLateSnack);
  const partOf = (meals: ReadonlyArray<Meal>) => meals.reduce((sum, meal) => sum + shares[meal], 0) / 100;
  const fitted = (meals: ReadonlyArray<MenuMeal>, decided: ReadonlyArray<Meal>) => {
    const part = partOf(decided);
    const scaled = members.map((m) => withPartOfTarget(m, part));
    const day = fitDays(meals, scaled, [date], { tuneServings: true });
    return { day, coverage: coverageOf(day, scaled, weekStart).filter((c) => c.date === date) };
  };

  const decided = slots.filter((meal) => chosen.has(slotKey(date, meal)));
  const own = decided.flatMap((meal) => {
    const dish = chosen.get(slotKey(date, meal));
    return dish ? [planned(meal, dish)] : [];
  });
  const { day, coverage } = fitted(own, decided);

  /** What the meals of `open` still need, on average for who has a target; without targets, a meal's share of 2,000 kcal. */
  const stillMissing = (others: ReadonlyArray<MenuMeal>, open: ReadonlyArray<Meal>) => {
    const part = partOf(open);
    const scaled = members.map((m) => withPartOfTarget(m, part));
    const average = (key: (typeof MACROS)[number]) => {
      const needs = scaled.flatMap((m) => {
        const target = key === 'kcal' ? effectiveKcal(m.targets) : m.targets?.[key];
        if (target === null || target === undefined) return [];
        const eaten = others.reduce((sum, planned) => sum + eatenInMeal(planned, m.memberId)[key], dailyTotal(m, key));
        return [Math.max(0, target - eaten)];
      });
      return needs.length > 0 ? needs.reduce((a, b) => a + b, 0) / needs.length : null;
    };
    const kcal = average('kcal') ?? Math.max(0, 2000 * part - others.reduce((sum, { recipe }) => sum + recipe.perServing.kcal, 0));
    return { kcal, proteinG: average('proteinG'), carbsG: average('carbsG'), fatG: average('fatG') };
  };

  const suggest = (meal: Meal): Dish[] => {
    const uses = new Map<string, number>();
    for (const [key, choice] of chosen) if (choice && key !== slotKey(date, meal)) for (const { recipeId } of dishesIn(choice)) uses.set(recipeId, (uses.get(recipeId) ?? 0) + 1);
    const others = own.filter((m) => m.meal !== meal);
    const open = [...new Set([...decided, meal])];
    const missing = stillMissing(others, open);
    /** How far one serving of the dish, more or less of it, is from what the day still needs. */
    const guess = ({ perServing }: Dish) => {
      const factor = perServing.kcal > 0 ? Math.min(SERVING_MAX, Math.max(SERVING_MIN, missing.kcal / perServing.kcal)) : 1;
      return MACROS.reduce((sum, key) => sum + (missing[key] === null ? 0 : Math.abs(perServing[key] * factor - missing[key]) * (key === 'kcal' ? 1 : KCAL_PER_GRAM[key])), 0);
    };
    const distance = (dish: Dish) => {
      const { coverage: reached } = fitted([...others, planned(meal, dish)], open);
      return reached.flatMap(({ percent }) => Object.values(percent)).reduce((sum, percent) => sum + metDistance(percent), 0);
    };
    // RN-ALI-CARDAPIO-021 (3): first what is not in the week yet and what leaves the day closest to everyone's target.
    const byName = (a: Dish, b: Dish) => a.name.localeCompare(b.name, 'pt-BR') || a.recipeId.localeCompare(b.recipeId);
    return input.dishes
      .filter((dish) => eligible(dish, meal) && members.every((m) => restrictionWarnings(dish, m.restrictions).length === 0))
      .map((dish) => ({ dish, used: uses.get(dish.recipeId) ?? 0, guess: guess(dish) }))
      .sort((a, b) => a.used - b.used || a.guess - b.guess || byName(a.dish, b.dish))
      .slice(0, SHORTLIST)
      .map((r) => ({ ...r, distance: distance(r.dish) }))
      .sort((a, b) => a.used - b.used || a.distance - b.distance || a.guess - b.guess || byName(a.dish, b.dish))
      .slice(0, SUGGESTIONS)
      .map((r) => r.dish);
  };

  return {
    date,
    meals: [...day].sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)),
    coverage: own.length > 0 ? coverage : [],
    partial: decided.length < slots.length,
    suggestions: input.suggestFor ? suggest(input.suggestFor) : [],
  };
}

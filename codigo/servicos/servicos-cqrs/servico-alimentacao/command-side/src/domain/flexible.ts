// Flexible ingredients in the menu (RF-ALI-CARDAPIO-014, RN-ALI-CARDAPIO-017): after the servings, the amounts of the
// flexible ingredients of a member's day move, together and as little as possible, to bring what is out of the target
// range into it. Pure rules: no I/O.

import type { FlexibleIngredient, RecipeSnapshot } from './diary.ts';
import type { Macros } from './food.ts';
import type { MemberServing } from './menu.ts';

/** RN-ALI-CARDAPIO-005: a macro is met between 90% and 110%. */
export const MET_MIN = 90;
export const MET_MAX = 110;
/** RN-ALI-CARDAPIO-017 (4): from half to three times what the recipe gives for the member's serving. */
export const FLEX_MIN = 0.5;
export const FLEX_MAX = 3;
/** RN-ALI-CARDAPIO-017 (5): 5 g or 5 mL, or a quarter of a unit. */
export const FLEX_STEP = 5;
export const FLEX_UNIT_STEP = 0.25;
/** An ingredient helps with a macro when at least this share of its calories comes from it (DEC-1703). */
export const SERVES_SHARE = 0.2;

const MACROS = ['kcal', 'proteinG', 'carbsG', 'fatG'] as const;
type Macro = (typeof MACROS)[number];
export const KCAL_PER_GRAM = { proteinG: 4, carbsG: 4, fatG: 9 } as const;
const EPSILON = 1e-6;

/** Percentage points outside of the range; 0 when it is met. */
export const metDistance = (percent: number): number => Math.max(0, MET_MIN - percent, percent - MET_MAX);

/** What the member eats of a flexible ingredient in a meal, in g or mL. */
export const amountEaten = (ingredient: FlexibleIngredient, serving: MemberServing): number =>
  serving.ingredientAmounts?.[ingredient.foodId] ?? ingredient.amount * serving.servings;

/** How many times the ingredient's serving goes in on top of the member's servings (negative when less). */
const extraServings = (ingredient: FlexibleIngredient, serving: MemberServing): number => amountEaten(ingredient, serving) / ingredient.amount - serving.servings;

/** Calories and macros of the member's part of a meal, with the adjusted amounts. */
export const eatenOf = (recipe: RecipeSnapshot, serving: MemberServing): Macros => {
  // The recipe's values are rounded and the ingredient's are not: taking all of it out may leave a trace below zero.
  const total = (macro: Macro) =>
    Math.max(0, (recipe.flexibleIngredients ?? []).reduce((sum, i) => sum + extraServings(i, serving) * i.values[macro], serving.servings * recipe.perServing[macro]));
  return { kcal: total('kcal'), proteinG: total('proteinG'), carbsG: total('carbsG'), fatG: total('fatG') };
};

/** The dish as the member eats it: values of one of his servings, with the adjusted amounts (RN-ALI-DIARIO-007). */
export function dishFor(recipe: RecipeSnapshot, serving: MemberServing | undefined): RecipeSnapshot {
  if (!serving?.ingredientAmounts || !recipe.flexibleIngredients) return recipe;
  const eaten = eatenOf(recipe, serving);
  const nutrients: Record<string, number> = { ...recipe.nutrientsPerServing };
  for (const i of recipe.flexibleIngredients) {
    for (const [id, value] of Object.entries(i.nutrients)) nutrients[id] = (nutrients[id] ?? 0) + (extraServings(i, serving) * value) / serving.servings;
  }
  for (const [id, value] of Object.entries(nutrients)) nutrients[id] = Math.max(0, value);
  const { servings } = serving;
  return {
    ...recipe,
    perServing: { kcal: eaten.kcal / servings, proteinG: eaten.proteinG / servings, carbsG: eaten.carbsG / servings, fatG: eaten.fatG / servings },
    nutrientsPerServing: nutrients,
  };
}

/** The member's targets of the day; one of null does not count. */
export type DayTargets = Readonly<Record<Macro, number | null>>;

/** One flexible ingredient of one meal of the day. */
export interface Adjustable {
  readonly ingredient: FlexibleIngredient;
  /** What the recipe gives for the member's serving, in g or mL. */
  readonly amount: number;
  /** Where the adjustment starts, when it is not the recipe's amount (`amountsForKcal`). */
  readonly from?: number;
}

const helpsWith = ({ values }: FlexibleIngredient, macro: Macro): boolean =>
  macro === 'kcal' ? values.kcal > 0 : values.kcal > 0 && values[macro] * KCAL_PER_GRAM[macro] >= SERVES_SHARE * values.kcal;

/** Where the amount of an ingredient may go, in whole steps; `any` is false when no step fits. */
const limitsOf = ({ ingredient, amount }: Adjustable) => {
  const step = ingredient.measure ? ingredient.measure.baseAmount * FLEX_UNIT_STEP : FLEX_STEP;
  const lowest = Math.ceil((amount * FLEX_MIN) / step - EPSILON);
  const highest = Math.floor((amount * FLEX_MAX) / step + EPSILON);
  return { step, lowest: lowest * step, highest: highest * step, any: lowest <= highest };
};

/** The amount times `factor`, in whole steps and within the limits; the current one when no step fits. */
const moved = ({ step, lowest, highest, any }: ReturnType<typeof limitsOf>, current: number, factor: number): number => {
  if (!any) return current;
  const next = Math.min(highest, Math.max(lowest, Math.round((current * factor) / step) * step));
  return factor > 1 ? Math.max(current, next) : Math.min(current, next);
};

/** From the current amount to any other within the limits, in steps of 1%. */
const FACTORS = {
  up: Array.from({ length: (FLEX_MAX / FLEX_MIN - 1) * 100 }, (_, i) => 1 + (i + 1) / 100),
  down: Array.from({ length: Math.ceil((1 - FLEX_MIN / FLEX_MAX) * 100) }, (_, i) => 1 - (i + 1) / 100),
};

/**
 * RN-ALI-CARDAPIO-017: the amounts of the day's flexible ingredients, in the order they came. One macro at a time, the
 * furthest from its range first and the calories last, the ingredients that help with it change in the same proportion
 * until it is met. A change that takes a met macro out of its range, or that leaves the day further from the targets,
 * is not made. `eaten` is the day with the recipes' amounts; a target of null does not count. `distance` is how far the
 * day still is from the range, in percentage points, all the macros together.
 */
export function fitDay(adjustables: ReadonlyArray<Adjustable>, eaten: Macros, targets: DayTargets): { readonly amounts: number[]; readonly distance: number } {
  const counted = MACROS.filter((macro) => targets[macro]);
  // A meal may have ten recipes and the day is fitted once for each change of the servings (RN-ALI-CARDAPIO-026), so what
  // does not depend on the amounts is worked out once: what a gram gives of each macro, and the limits.
  const perAmount = counted.map((macro) => adjustables.map(({ ingredient }) => ingredient.values[macro] / ingredient.amount));
  const helps = counted.map((macro) => adjustables.map(({ ingredient }) => helpsWith(ingredient, macro)));
  const limits = adjustables.map(limitsOf);
  const outOf = (amounts: ReadonlyArray<number>, m: number): { readonly out: number; readonly low: boolean } => {
    let total = eaten[counted[m]!];
    const gives = perAmount[m]!;
    for (let i = 0; i < amounts.length; i++) total += (amounts[i]! - adjustables[i]!.amount) * gives[i]!;
    const percent = (total / targets[counted[m]!]!) * 100;
    // Met as the coverage shows it, in whole points; out of the range, the exact distance tells two amounts apart.
    return { out: metDistance(Math.round(percent)) && metDistance(percent), low: percent < MET_MIN };
  };
  const distancesOf = (amounts: ReadonlyArray<number>) => counted.map((_, m) => outOf(amounts, m));
  const sumOf = (distances: ReturnType<typeof distancesOf>) => distances.reduce((sum, { out }) => sum + out, 0);

  let amounts = adjustables.map(({ amount, from }) => from ?? amount);
  let distances = distancesOf(amounts);
  const improve = (macro: number): boolean => {
    const { low } = distances[macro]!;
    const now = sumOf(distances);
    const moving = adjustables.flatMap((_, i) => (helps[macro]![i] ? [i] : []));
    let best: { readonly amounts: number[]; readonly distances: typeof distances } | undefined;
    /** The factor that takes one more step of some ingredient: the amounts are the same until it. */
    let turn = 1;
    for (const factor of low ? FACTORS.up : FACTORS.down) {
      if (low ? factor < turn - EPSILON : factor > turn + EPSILON) continue;
      const next = [...amounts];
      turn = low ? Infinity : 0;
      for (const i of moving) {
        const { step, lowest, highest, any } = limits[i]!;
        next[i] = moved(limits[i]!, amounts[i]!, factor);
        if (!any || (low ? next[i]! >= highest : next[i]! <= lowest)) continue;
        const steps = Math.round((amounts[i]! * factor) / step);
        const following = ((steps + (low ? 0.5 : -0.5)) * step) / amounts[i]!;
        turn = low ? Math.min(turn, following) : Math.max(turn, following);
      }
      const reached = distancesOf(next);
      if (distances.some((d, m) => d.out === 0 && reached[m]!.out > 0) || sumOf(reached) >= now) continue;
      if (reached[macro]!.out < (best?.distances ?? distances)[macro]!.out) best = { amounts: next, distances: reached };
      if (reached[macro]!.out === 0) break;
    }
    if (!best) return false;
    ({ amounts, distances } = best);
    return true;
  };
  // Every change shortens the total distance and the amounts move in whole steps, so this ends.
  const kcal = counted.indexOf('kcal');
  const order = () => counted.flatMap((_, m) => (distances[m]!.out > 0 ? [m] : [])).sort((a, b) => Number(a === kcal) - Number(b === kcal) || distances[b]!.out - distances[a]!.out);
  while (order().some(improve));
  return { amounts, distance: sumOf(distances) };
}

/** Only the amounts of `fitDay`. */
export const fitToTargets = (adjustables: ReadonlyArray<Adjustable>, eaten: Macros, targets: DayTargets): number[] => fitDay(adjustables, eaten, targets).amounts;

/**
 * RN-ALI-CARDAPIO-009, -019: the amounts of a dish's flexible ingredients, all in the same proportion, that bring one
 * serving closest to `kcal`. In a swap they keep the calories the member had, which the servings do in other recipes.
 */
export function amountsForKcal(recipe: RecipeSnapshot, kcal: number): Readonly<Record<string, number>> {
  const adjustables = (recipe.flexibleIngredients ?? []).map((ingredient): Adjustable => ({ ingredient, amount: ingredient.amount }));
  const flexibleKcal = adjustables.reduce((sum, a) => sum + a.ingredient.values.kcal, 0);
  if (flexibleKcal <= 0) return {};
  const factor = Math.max(0, 1 + (kcal - recipe.perServing.kcal) / flexibleKcal);
  return Object.fromEntries(adjustables.map((a) => [a.ingredient.foodId, moved(limitsOf(a), a.amount, factor)]));
}

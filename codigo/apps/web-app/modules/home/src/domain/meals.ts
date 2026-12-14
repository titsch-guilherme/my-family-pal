// RN-INI-RESUMO-003: meal windows by the device's local time and the next meal of the family menu.
// Breakfast 4:01-11:00, lunch 11:01-14:00, afternoon snack 14:01-17:00, dinner 17:01-22:00, late-night snack
// 22:01-4:00. The next meal is the one of the current window; if today's menu does not have it, the next one it has
// (moving on to tomorrow after the last). From midnight to 4:00 the late-night snack is still the previous evening's
// (suggestion INI-P-11, awaiting the owner).

import { addDays, localDate, minuteOfDay } from './calendar.ts';

export type MealSlot = 'breakfast' | 'lunch' | 'afternoon_snack' | 'dinner' | 'late_snack';
export const MEAL_ORDER: readonly MealSlot[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'];

export interface MenuMeal {
  readonly date: string;
  readonly meal: MealSlot;
  readonly recipeId: string;
  readonly recipeName: string;
}

export interface WeekMenu {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly meals: readonly MenuMeal[];
}

export interface NextMeal {
  readonly meal: MenuMeal;
  readonly draft: boolean;
  /** The meal is tomorrow's (the card says so). */
  readonly tomorrow: boolean;
}

/** Current window and the menu day it belongs to. */
export function currentWindow(now: Date): { readonly slot: MealSlot; readonly date: string } {
  const m = minuteOfDay(now);
  if (m <= 4 * 60) return { slot: 'late_snack', date: localDate(addDays(now, -1)) };
  if (m <= 11 * 60) return { slot: 'breakfast', date: localDate(now) };
  if (m <= 14 * 60) return { slot: 'lunch', date: localDate(now) };
  if (m <= 17 * 60) return { slot: 'afternoon_snack', date: localDate(now) };
  if (m <= 22 * 60) return { slot: 'dinner', date: localDate(now) };
  return { slot: 'late_snack', date: localDate(now) };
}

/**
 * Next meal from the menus that cover now and the following day (a week boundary can split them). `null`: no menu
 * covers the window, so the card does not show (RF-INI-RESUMO-003 C08).
 */
export function nextMeal(menus: readonly (WeekMenu | null)[], now: Date): NextMeal | null {
  const meals = menus.flatMap((m) => (m ? m.meals.map((meal) => ({ meal, draft: m.status === 'draft' })) : []));
  if (!meals.length) return null;
  const { slot, date } = currentWindow(now);
  const today = localDate(now);
  const start = new Date(`${date}T12:00:00`);
  for (let day = 0; day < 2; day++) {
    const d = localDate(addDays(start, day));
    const slots = day === 0 ? MEAL_ORDER.slice(MEAL_ORDER.indexOf(slot)) : MEAL_ORDER;
    for (const s of slots) {
      const hit = meals.find((x) => x.meal.date === d && x.meal.meal === s);
      if (hit) return { meal: hit.meal, draft: hit.draft, tomorrow: d > today };
    }
  }
  return null;
}

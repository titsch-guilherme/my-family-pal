// Name and place of a new workout, chosen before its exercises (RN-SAU-TREINO-017). Pure domain (no UI).

import { WEEKDAYS, weekOf, weekdayOf } from './plan.ts';
import type { Plan, Weekday } from './workouts.ts';

/** Where the new workout goes in the active plan: the end of the cycle or a day of the week. */
export type PlanPlacement = { readonly cycle: 'end' } | { readonly weekday: Weekday };

/** The longest cycle a plan may have (RN-SAU-TREINO-010). */
export const MAX_CYCLE_DAYS = 28;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** The letter of a workout named by one: "Treino C", "C", "C — Costas e ombros". */
function letterOf(name: string, word: string): string | null {
  const rest = name.toLowerCase().startsWith(`${word.toLowerCase()} `) ? name.slice(word.length + 1).trim() : name.trim();
  return /^([A-Za-z])(?=$|\s*[—–·:-])/.exec(rest)?.[1]?.toUpperCase() ?? null;
}

/** The next free letter: "D" when the member already has A, B and C. Null when there is none left. */
export function nextLetter(names: ReadonlyArray<string>, word: string): string | null {
  const used = new Set(names.map((n) => letterOf(n, word)));
  return [...LETTERS].find((l) => !used.has(l)) ?? null;
}

/** The first rest day of a weekly plan from today; with no rest day, today (its workout is the one replaced). */
export function firstRestDay(plan: Plan, today: string): Weekday {
  const week = weekOf(plan.days);
  const start = WEEKDAYS.indexOf(weekdayOf(today));
  const fromToday = WEEKDAYS.map((_, k) => week[(start + k) % 7]!);
  return (fromToday.find((d) => !d.workoutId) ?? fromToday[0]!).weekday;
}

/** The place in the address of the library and of the form, while the workout is being made. */
export const placementParam = (placement: PlanPlacement | null): string | null => (!placement ? null : 'cycle' in placement ? 'end' : placement.weekday);

export function placementOf(param: string | null): PlanPlacement | null {
  if (param === 'end') return { cycle: 'end' };
  const weekday = WEEKDAYS.find((w) => w === param);
  return weekday ? { weekday } : null;
}

/** A plan created with its first workout: a cycle of one day, or the week with that day. */
export const firstPlan = (name: string, placement: PlanPlacement, workoutId: string): Omit<Plan, 'planId'> =>
  'cycle' in placement
    ? { name, model: 'cycle', cycle: [{ workoutId }] }
    : { name, model: 'weekly', days: WEEKDAYS.map((weekday) => ({ weekday, workoutId: weekday === placement.weekday ? workoutId : null })) };

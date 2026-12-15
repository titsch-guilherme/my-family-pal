// RN-INI-RESUMO-004: the next workout of whoever is using the app, as module 03 computes it from the plan
// (RN-SAU-TREINO-005, QRY-GetWorkoutPlan `next`), with day and time when the plan has them. No plan: no card.

import { addDays, WEEKDAYS, weekdayOf, type Weekday } from './calendar.ts';

export interface WorkoutPlanView {
  readonly active: {
    readonly model: 'weekly' | 'cycle';
    readonly days?: readonly { readonly weekday: Weekday; readonly workoutId: string | null; readonly time?: string | null }[];
  } | null;
  readonly next: { readonly weekday?: string | null; readonly workoutId: string; readonly workoutName: string } | null;
}

export interface NextWorkout {
  readonly workoutId: string;
  readonly name: string;
  /** When: today, tomorrow or a date in the next days (weekly plan); `null` for a cycle plan (the next in the cycle). */
  readonly day: { readonly kind: 'today' | 'tomorrow' } | { readonly kind: 'date'; readonly date: Date } | null;
  readonly time: string | null;
}

export function nextWorkout(plan: WorkoutPlanView | null, now: Date): NextWorkout | null {
  if (!plan?.active || !plan.next) return null;
  const weekday = plan.next.weekday as Weekday | null | undefined;
  const time = weekday ? plan.active.days?.find((d) => d.weekday === weekday)?.time ?? null : null;
  let day: NextWorkout['day'] = null;
  if (weekday && WEEKDAYS.includes(weekday)) {
    const offset = (WEEKDAYS.indexOf(weekday) - WEEKDAYS.indexOf(weekdayOf(now)) + 7) % 7;
    day = offset === 0 ? { kind: 'today' } : offset === 1 ? { kind: 'tomorrow' } : { kind: 'date', date: addDays(now, offset) };
  }
  return { workoutId: plan.next.workoutId, name: plan.next.workoutName, day, time };
}

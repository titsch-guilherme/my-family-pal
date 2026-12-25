// The dependent's own Home (RF-IDF-MEMBRO-005, approved prototype identidade-e-familia/InicioDependente): what each card
// reads from its owning module, always of whoever is using the app, and the next workout of the plan (IDF-P-35).

import { minuteOfDay, WEEKDAYS, weekdayOf, type Weekday } from './calendar.ts';

export interface OwnTargets {
  /** Daily target; `null` while there is none. */
  readonly targets: { readonly kcal?: number | null; readonly proteinG: number | null; readonly carbsG: number | null; readonly fatG: number | null } | null;
  /** The versions, the latest first: who changed the target and when (RN-IDF-MEMBRO-007). */
  readonly history?: ReadonlyArray<{ readonly changedBy: string; readonly changedAt: string }>;
}

export interface OwnGoal {
  readonly goalId: string;
  readonly title: string;
}

export interface OwnPlan {
  readonly active: {
    readonly planId: string;
    readonly name: string;
    readonly model: 'weekly' | 'cycle';
    readonly days?: ReadonlyArray<{ readonly weekday: Weekday; readonly workoutId: string | null; readonly time?: string | null }>;
  } | null;
  readonly next: { readonly workoutId: string; readonly workoutName: string } | null;
}

/** When or what the next workout is: days from today in the weekly plan, its name in the plan by structure (no dates). */
export type NextWorkout = { readonly inDays: number } | { readonly name: string };

/** Next workout of the active plan, as the Workouts screen counts it: today's leaves once its time has passed. */
export function nextOwnWorkout({ active, next }: OwnPlan, now: Date): NextWorkout | null {
  if (!active) return null;
  if (active.model === 'cycle') return next ? { name: next.workoutName } : null;
  const start = WEEKDAYS.indexOf(weekdayOf(now));
  for (let inDays = 0; inDays < 8; inDays++) {
    const day = active.days?.find((d) => d.weekday === WEEKDAYS[(start + inDays) % 7]);
    if (!day?.workoutId) continue;
    if (inDays === 0 && day.time) {
      const [h = 0, m = 0] = day.time.split(':').map(Number);
      if (h * 60 + m <= minuteOfDay(now)) continue;
    }
    return { inDays };
  }
  return null;
}

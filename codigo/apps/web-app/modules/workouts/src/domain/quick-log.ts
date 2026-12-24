// Quick log of a workout done without the guided session (RF-SAU-TREINO-007 C04, C05; RN-SAU-TREINO-006). Pure (R2).

import { nextInCycle } from './plan.ts';
import type { Plan } from './workouts.ts';

/** Days back a quick log may go, today excluded; the service refuses older ones (`date-too-old`). */
export const QUICK_LOG_MAX_DAYS = 30;
/** Longest duration the command takes, in minutes. */
export const QUICK_LOG_MAX_MINUTES = 600;

export interface QuickLog {
  /** Made by the page when the sheet opens, so that sending it again does not log the workout twice. */
  readonly sessionId: string;
  readonly memberId: string;
  readonly workoutId: string;
  readonly performedAt: string;
  readonly durationMinutes?: number;
}

/** Oldest local date (YYYY-MM-DD) that can be logged. */
export function oldestLogDate(today: string): string {
  return new Date(Date.parse(`${today}T00:00:00.000Z`) - QUICK_LOG_MAX_DAYS * 86_400_000).toISOString().slice(0, 10);
}

/** The instant of a local date and time typed on this device; null when the time is not one. */
export function instantOf(date: string, time: string): Date | null {
  const [y, m, d] = date.split('-').map(Number);
  const clock = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!y || !m || !d || !clock || Number(clock[1]) > 23 || Number(clock[2]) > 59) return null;
  return new Date(y, m - 1, d, Number(clock[1]), Number(clock[2]));
}

/**
 * Where a quick log takes a plan by structure (RN-SAU-TREINO-010): the position that counts as done is the first one
 * with the workout from the next of the plan on, the same the service picks, and `next` is the workout after it. Null
 * when the workout is not in the cycle or the plan is by weekday.
 */
export function cycleAfterLog(plan: Plan | null, nextPosition: number | null, workoutId: string): { readonly done: number; readonly next: number } | null {
  const cycle = plan?.model === 'cycle' ? (plan.cycle ?? []) : [];
  for (let k = 0; k < cycle.length; k++) {
    const done = ((nextPosition ?? 0) + k) % cycle.length;
    if (cycle[done]!.workoutId !== workoutId) continue;
    return { done, next: nextInCycle(cycle, done)!.position };
  }
  return null;
}

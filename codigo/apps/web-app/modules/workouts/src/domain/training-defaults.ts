// The member's training defaults (RF-SAU-TREINO-019, RN-SAU-TREINO-019): what an exercise that enters one of the member's
// workouts starts with. Pure (R2).

import { timerModeOf, type ExerciseSummary, type SetTarget } from './workouts.ts';

/** QRY-GetTrainingDefaults: the service answers the app's own values for a member who never changed them. */
export interface TrainingDefaults {
  readonly sets: number;
  readonly reps: number;
  /** Per set, in the exercises by time with a countdown. */
  readonly durationSeconds: number;
  readonly restSeconds: number;
}

/** What the service answers without a saved preference (RN-SAU-TREINO-015, DEC-645). */
export const APP_TRAINING_DEFAULTS: TrainingDefaults = { sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90 };

/** An exercise with a stopwatch enters with one set of 20 min, whatever the defaults (C08): the time is the result, not the goal. */
const STOPWATCH_SECONDS = 1200;

/**
 * Sets of an exercise that enters a workout. Each has a target: the service refuses a set without repetitions or duration
 * (RN-SAU-TREINO-003, `set-target-required`), so an exercise just added has to be savable as it is.
 */
export function newSets(e: Pick<ExerciseSummary, 'logType' | 'timerMode'>, defaults: TrainingDefaults): SetTarget[] {
  if (timerModeOf(e) === 'stopwatch') return [{ durationSeconds: STOPWATCH_SECONDS }];
  return Array.from({ length: defaults.sets }, () => (timerModeOf(e) ? { durationSeconds: defaults.durationSeconds } : { reps: defaults.reps }));
}

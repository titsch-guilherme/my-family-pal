import type { NoticePart } from './notices.ts';

/** The workout in progress on the device of the person, as it was when the request was sent (ADR-0065). Never goes to a log. */
export interface WorkoutContext {
  readonly sessionId: string;
  readonly revision: number;
  readonly workoutName: string;
  /** Whose workout it is, when it is not of the person of the chat. */
  readonly target?: { readonly memberId: string; readonly displayName: string };
  readonly exerciseIndex: number;
  readonly exerciseCount: number;
  readonly exerciseId?: string;
  readonly exerciseName: string;
  readonly setIndex: number;
  readonly setCount: number;
  /** The set of `setIndex` is done: the exercise has no other left. An app that does not say it leaves it out. */
  readonly setDone?: boolean;
  readonly suggestedWeightKg?: number;
  readonly suggestedReps?: number;
  readonly remainingSets?: number;
  readonly remainingExercises?: number;
  readonly startedAt?: string;
}

/** Most a set can have (RN-SAU-TREINO-003). */
export const MAX_LOAD_KG = 999;

/** The workout changed between the request and the answer: nothing is applied (RN-IA-TREINO-007). */
export const STALE_WORKOUT = { type: 'notice', kind: 'stale', messageKey: 'assistant.workout.stale' } as const satisfies NoticePart;

/** `max` goes with the unit of the person. */
export const loadLimit = (max: string): NoticePart => ({ type: 'notice', kind: 'error', messageKey: 'assistant.workout.limit', params: { max } });

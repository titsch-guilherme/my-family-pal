// Outbound port of the guided session (health service: QRY-GetActiveWorkoutSession, CMD-StartWorkoutSession,
// CMD-UpdateWorkoutSessionDraft, CMD-FinishWorkoutSession, CMD-DiscardWorkoutSession,
// QRY-GetWorkoutSessionSummary, CMD-UpdateWorkoutFromSession, QRY-GetExerciseHistory, QRY-SearchExercises for swaps and additions). Pure (R2).

import type { Call } from './household-gateway.ts';
import type { ActiveSession, FinishOptions, FinishResult, SavedSession, SessionExercise, SessionProgress, SessionSet, WorkoutTake } from './session.ts';
import type { ExerciseHistoryItem } from './workouts.ts';

/** An exercise the person can swap in or add, with the values of its last session. */
export interface ExerciseChoice {
  readonly exercise: Omit<SessionExercise, 'sets' | 'restSeconds'>;
  readonly last?: SessionSet;
  /** Already in the session: the search shows it, and it cannot be chosen (RN-SAU-EXECUCAO-006). */
  readonly inSession?: boolean;
}

/** A command did not get an answer about what it asks: nothing was refused, and sent again later it may get there. */
export class NotSent extends Error {
  /** There was no connection, and not a failure of the service. */
  readonly offline: boolean;

  constructor(offline: boolean, cause: unknown) {
    super(offline ? 'no connection' : 'the service could not answer', { cause });
    this.name = 'NotSent';
    this.offline = offline;
  }
}

/** Other devices kept changing the workout while it was sent: nothing was refused, and it goes over what they left. */
export class MovedOn extends NotSent {
  constructor(cause: unknown) {
    super(false, cause);
    this.name = 'MovedOn';
  }
}

/** What to send when the service has another version of the session: given that one, answers the one to send (DIV-2789). */
export type Onto = (theirs: ActiveSession) => ActiveSession;

/** Commands reject with `NotSent` when they did not get an answer; any other error is a refusal. */
export interface SessionGateway {
  /** Commands whose answer carried `versions` (ADR-0078): the reads after them wait for the projection by version. */
  versionedCommands?(): number;
  /** The member's session in progress, or null (RF-SAU-EXECUCAO-001, -009). */
  getActiveSession(memberId: string, call?: Call): Promise<ActiveSession | null>;
  /** The same session for a screen that only points to it: one read, with nothing about each exercise. */
  getSessionProgress(memberId: string, call?: Call): Promise<SessionProgress | null>;
  /** The workout as a session not started (RF-SAU-EXECUCAO-001 C05): nothing is saved. */
  previewSession(memberId: string, workoutId: string, call?: Call): Promise<ActiveSession>;
  /** Starts from a workout (a copy of it) or empty (`workoutId` null: treino livre). */
  startSession(memberId: string, workoutId: string | null, sessionId: string): Promise<ActiveSession>;
  /**
   * Saves a set logged or corrected, with the session it is in (CMD-UpdateWorkoutSessionDraft). Not CMD-LogWorkoutSet: it
   * writes by position, without the revision, over the set another tab did there (DEC-2800).
   */
  logSet(session: ActiveSession, exercise: number, set: number, onto?: Onto): Promise<ActiveSession>;
  /** Saves the draft after a change (CMD-UpdateWorkoutSessionDraft) and the device state (exercise, rest, clock of the set). */
  saveDraft(session: ActiveSession, onto?: Onto): Promise<ActiveSession>;
  /** Keeps the device state alone (the clock of a set, the rest): nothing goes to the service. */
  keepOnDevice(session: ActiveSession): Promise<ActiveSession>;
  /**
   * With `onto`, `found` is what the service had already saved of the workout, finished before this command got there.
   * Without connection it answers `offline`: the same call, later, saves the workout once (idempotent by session).
   */
  finishSession(session: ActiveSession, options: FinishOptions, onto?: Onto): Promise<FinishResult>;
  discardSession(session: Pick<ActiveSession, 'sessionId' | 'memberId'>): Promise<void>;
  /** A session already saved, with what it can still take to its workout (RF-SAU-EXECUCAO-017). */
  getSavedSession(sessionId: string, call?: Call): Promise<SavedSession>;
  /** Takes the saved session to its workout; `changed`: the workout changed after the session started, so nothing was updated. */
  takeToWorkout(sessionId: string, take: WorkoutTake): Promise<'updated' | 'changed'>;
  /** Sessions of the exercise, newest first (the history sheet, RF-SAU-EXERCICIO-005). */
  exerciseHistory(memberId: string, exerciseId: string, call?: Call): Promise<ReadonlyArray<ExerciseHistoryItem>>;
  /** Exercises to swap in (same muscles first) or to add (`exerciseId` null), filtered by `text`. */
  exerciseChoices(memberId: string, exerciseId: string | null, text: string, call?: Call): Promise<ReadonlyArray<ExerciseChoice>>;
}

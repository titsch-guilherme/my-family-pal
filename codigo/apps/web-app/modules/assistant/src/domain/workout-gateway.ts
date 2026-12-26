import type { Workout, WorkoutSummary } from './workout.ts';

/** Outbound port of the panel: the session kept by the health service. Nothing here goes through the assistant. */
export interface WorkoutGateway {
  /** The workout in progress of the person or of a dependent they are responsible for: the one used last. */
  active(options?: { readonly signal?: AbortSignal }): Promise<Workout | null>;
  /** Starts a workout of the plan, or of the list, as it is there (RN-SAU-EXECUCAO-002). `memberId`: a dependent. */
  start(workoutId: string, memberId?: string): Promise<void>;
  /** Sends a set just done. Answers the session with the revision the service gave it. */
  logSet(workout: Workout, exercise: number, set: number): Promise<Workout>;
  /** Sends any other change of the session. */
  save(workout: Workout): Promise<Workout>;
  /** Keeps the exercise on the panel and the rest, which the service does not know. */
  remember(workout: Workout): void;
  /** Saves the workout with what was done. Safe to repeat. */
  finish(workout: Workout, finishedAt: string): Promise<WorkoutSummary>;
  discard(workout: Workout): Promise<void>;
}

/** What the panel asks of the phone or computer. */
export interface WorkoutDevice {
  now(): number;
  /** The sound of each of the last seconds of the rest. */
  pulse(): void;
  /** The end of the rest: the long tone, unless the sound is off, and a vibration. */
  restComplete(): void;
  /** Keeps the screen on until the function that it answers is called. */
  keepAwake(): () => void;
}

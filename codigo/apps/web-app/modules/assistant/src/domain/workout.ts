// The workout in progress as the panel of the assistant shows it (RF-IA-TREINO-001 to -008, ADR-0065): the same session of
// the workout screen, read from the health service. Pure rules; no React, HTTP or browser (R2).

export type LogType = 'weight_reps' | 'reps' | 'duration' | 'distance_duration';

/** Target values until the set is done, then what was done. */
export interface WorkoutSet {
  readonly reps?: number;
  readonly loadKg?: number;
  readonly durationSeconds?: number;
  readonly distanceMeters?: number;
  readonly completedAt?: string;
}

export interface WorkoutExercise {
  readonly exerciseId: string;
  readonly name: string;
  readonly logType: LogType;
  /** One in each hand, or a single one: the load goes up in smaller steps. */
  readonly dumbbell: boolean;
  readonly sets: readonly WorkoutSet[];
  readonly restSeconds: number;
  readonly supersetGroup: number | null;
  readonly skipped: boolean;
  readonly note?: string;
  /** Exercise of the workout this one took the place of; `null` when it was added today. */
  readonly replacesExerciseId?: string | null;
  /** Swapped after some of its sets: it stays only with them (RN-SAU-EXECUCAO-006). */
  readonly replaced?: boolean;
}

export interface Rest {
  /** Epoch ms. */
  readonly endsAt: number;
  readonly totalSeconds: number;
  /** Paused on the workout screen: what was left then. */
  readonly pausedLeftMs?: number;
}

export interface Workout {
  readonly sessionId: string;
  readonly memberId: string;
  /** Whose workout it is, when not of the person in the conversation. */
  readonly target?: { readonly memberId: string; readonly displayName: string };
  readonly recordedBy: string;
  readonly workoutId: string | null;
  /** `null` in a free workout. */
  readonly name: string | null;
  readonly startedAt: string;
  readonly lastActivityAt: string;
  readonly pausedSeconds: number;
  readonly pausedAt: string | null;
  readonly note?: string;
  /** More than 6 hours without activity. */
  readonly stale: boolean;
  readonly revision: number;
  readonly exercises: readonly WorkoutExercise[];
  /** Exercise on the panel. */
  readonly current: number;
  readonly rest: Rest | null;
}

/** What "+" and "−" left on the panel, for the set to be done. */
export interface SetValues {
  readonly reps?: number;
  readonly loadKg?: number;
}

/** What the service counted when it saved the workout. */
export interface WorkoutSummary {
  readonly sessionId: string;
  readonly name: string | null;
  readonly target?: Workout['target'];
  readonly exerciseCount: number;
  readonly durationMinutes: number;
  readonly setCount: number;
  readonly volumeKg: number;
  readonly records: ReadonlyArray<{ readonly exerciseName: string; readonly kind: RecordKind; readonly value: number }>;
}
export type RecordKind = 'max_load' | 'max_estimated_1rm' | 'max_reps' | 'max_session_volume';

/** What the assistant is told of the panel with each request of the workout mode. Never logged (ADR-0065). */
export interface SessionContext {
  readonly sessionId: string;
  readonly revision: number;
  readonly workoutName: string;
  readonly target?: Workout['target'];
  readonly exerciseIndex: number;
  readonly exerciseCount: number;
  readonly exerciseId: string;
  readonly exerciseName: string;
  readonly setIndex: number;
  readonly setCount: number;
  /** Every set of the exercise is done, and `setIndex` stays on the last one. */
  readonly setDone: boolean;
  readonly suggestedWeightKg?: number;
  readonly suggestedReps?: number;
  readonly remainingSets: number;
  readonly remainingExercises: number;
  readonly startedAt: string;
}

/** RN-SAU-TREINO-003. */
export const MAX_LOAD_KG = 999;
export const MAX_REPS = 200;
export const MAX_REST_SECONDS = 600;
const DEFAULT_REPS = 10;

export const isDone = (set: WorkoutSet): boolean => set.completedAt !== undefined;
export const pendingSet = ({ sets }: WorkoutExercise): number => sets.findIndex((set) => !isDone(set));
export const isFinished = (exercise: WorkoutExercise): boolean => exercise.skipped || pendingSet(exercise) < 0;
export const isOver = ({ exercises }: Workout): boolean => exercises.length > 0 && exercises.every(isFinished);
export const hasSets = ({ exercises }: Workout): boolean => exercises.some(({ sets }) => sets.some(isDone));
/** Loads and repetitions are what the panel changes. A set by time or distance is logged as planned. */
export const hasLoad = ({ logType }: WorkoutExercise): boolean => logType === 'weight_reps';
export const hasReps = ({ logType }: WorkoutExercise): boolean => logType === 'weight_reps' || logType === 'reps';

/** The next exercise with sets to do after `index`, around the end; the same one when nothing is left. */
export function nextExercise({ exercises }: Pick<Workout, 'exercises'>, index: number): number {
  const order = exercises.map((_, step) => (index + 1 + step) % exercises.length);
  return order.find((at) => !isFinished(exercises[at] as WorkoutExercise)) ?? index;
}

/** Exercises in a row that share the superset of `index`. */
function superset({ exercises }: Pick<Workout, 'exercises'>, index: number): readonly number[] {
  const group = exercises[index]?.supersetGroup ?? null;
  if (group === null) return [index];
  let start = index;
  let end = index;
  while (exercises[start - 1]?.supersetGroup === group) start -= 1;
  while (exercises[end + 1]?.supersetGroup === group) end += 1;
  return Array.from({ length: end - start + 1 }, (_, step) => start + step);
}

/** What the panel suggests for the set to be done: its target or, without a load, the one of the set before it (RN-SAU-EXECUCAO-003). */
export function suggested(exercise: WorkoutExercise, index = pendingSet(exercise)): SetValues {
  const set = exercise.sets[index];
  const before = exercise.sets.slice(0, Math.max(index, 0)).filter(isDone);
  return {
    ...(hasReps(exercise) ? { reps: set?.reps ?? before.at(-1)?.reps ?? DEFAULT_REPS } : {}),
    ...(hasLoad(exercise) ? { loadKg: set?.loadKg ?? before.findLast(({ loadKg }) => loadKg !== undefined)?.loadKg ?? 0 } : {}),
  };
}

const withExercise = (workout: Workout, index: number, change: (exercise: WorkoutExercise) => WorkoutExercise): Workout => ({
  ...workout,
  exercises: workout.exercises.map((exercise, at) => (at === index ? change(exercise) : exercise)),
});

const pausedMs = ({ pausedSeconds, pausedAt }: Workout, now: number): number => pausedSeconds * 1000 + (pausedAt ? Math.max(0, now - Date.parse(pausedAt)) : 0);
/** Time of workout, without the pauses (RN-SAU-EXECUCAO-014). */
export const elapsedMs = (workout: Workout, now: number): number => Math.max(0, now - Date.parse(workout.startedAt) - pausedMs(workout, now));
export const pausedSecondsAt = (workout: Workout, now: number): number => Math.round(pausedMs(workout, now) / 1000);
export const restLeft = (rest: Rest, now: number): number => Math.max(0, Math.ceil((rest.pausedLeftMs ?? rest.endsAt - now) / 1000));

/**
 * After a set of `index`, the rest of the exercise begins. In a superset the next exercise comes without rest, and the round
 * ends with the sum of the rests, without the exercise that was swapped (RN-SAU-EXECUCAO-005). Nothing rests after the last set of the workout.
 */
function afterSet(workout: Workout, index: number, at: number): Workout {
  const group = superset(workout, index);
  const left = (other: number) => !isFinished(workout.exercises[other] as WorkoutExercise);
  const sameRound = group.slice(group.indexOf(index) + 1).find(left);
  const seconds = sameRound === undefined ? group.reduce((sum, other) => sum + (workout.exercises[other]?.replaced ? 0 : (workout.exercises[other]?.restSeconds ?? 0)), 0) : 0;
  return {
    ...workout,
    current: sameRound ?? group.find(left) ?? nextExercise(workout, group.at(-1) ?? index),
    rest: seconds > 0 && !isOver(workout) ? { endsAt: at + seconds * 1000, totalSeconds: seconds } : null,
  };
}

/** The set on the panel is done, with the values on it. */
export function logged(workout: Workout, { loadKg, reps }: SetValues, now: number): Workout {
  const at = new Date(now).toISOString();
  const done = withExercise(workout, workout.current, (exercise) => {
    const index = pendingSet(exercise);
    const { loadKg: _planned, ...planned } = exercise.sets[index] ?? {};
    // Without a load on the panel none is recorded, not even the planned one.
    const asDone = { ...planned, ...(reps === undefined ? {} : { reps }), ...(loadKg ? { loadKg } : {}), completedAt: at };
    return { ...exercise, sets: exercise.sets.map((set, i) => (i === index ? asDone : set)) };
  });
  // Doing a set takes the workout out of its pause.
  return afterSet({ ...done, pausedSeconds: pausedSecondsAt(workout, now), pausedAt: null, lastActivityAt: at }, workout.current, now);
}

/**
 * The session read again, after the conversation may have changed it: a set done there starts the rest, as one done on the
 * panel, and a set undone there brings the panel back to it (RF-IA-TREINO-003, -004).
 */
export function followed(before: Workout | null | undefined, read: Workout, now: number): Workout {
  if (before?.sessionId !== read.sessionId) return read;
  const was = (exercise: number, set: number) => before.exercises[exercise]?.sets[set]?.completedAt !== undefined;
  const sets = read.exercises.flatMap(({ sets: all }, exercise) => all.map((set, index) => ({ exercise, set, done: isDone(set), before: was(exercise, index) })));
  const undone = sets.find((set) => set.before && !set.done);
  if (undone) return goTo(read, undone.exercise);
  const fresh = sets.filter((set) => set.done && !set.before).sort((one, other) => Date.parse(one.set.completedAt ?? '') - Date.parse(other.set.completedAt ?? '')).at(-1);
  if (!fresh) return read;
  const next = afterSet(read, fresh.exercise, Date.parse(fresh.set.completedAt ?? ''));
  return next.rest && next.rest.endsAt <= now ? { ...next, rest: null } : next;
}

export const withRest = (workout: Workout, rest: Rest | null): Workout => ({ ...workout, rest });

/** ±15 s, between nothing and 10 minutes. */
export function adjusted(rest: Rest, delta: number, now: number): Rest {
  const left = Math.min(MAX_REST_SECONDS, Math.max(0, restLeft(rest, now) + delta));
  return {
    endsAt: now + left * 1000,
    totalSeconds: Math.max(rest.totalSeconds + delta, left),
    ...(rest.pausedLeftMs === undefined ? {} : { pausedLeftMs: left * 1000 }),
  };
}

export const goTo = (workout: Workout, current: number): Workout => ({ ...workout, current, rest: null });

export function skipped(workout: Workout): Workout {
  const next = withExercise(workout, workout.current, (exercise) => ({ ...exercise, skipped: true }));
  return goTo(next, nextExercise(next, workout.current));
}
/** "Desfazer" of a skip: only the mark goes away, and what was done since stays. */
export const unskipped = (workout: Workout, index: number): Workout => goTo(withExercise(workout, index, (exercise) => ({ ...exercise, skipped: false })), index);

/** `undefined` when there is no set to speak of. */
export function contextOf(workout: Workout, values: SetValues, fallbackName: string): SessionContext | undefined {
  const exercise = workout.exercises[workout.current];
  if (!exercise || exercise.sets.length === 0) return undefined;
  const pending = pendingSet(exercise);
  const left = workout.exercises.filter((other) => !isFinished(other));
  return {
    sessionId: workout.sessionId,
    revision: workout.revision,
    workoutName: workout.name ?? fallbackName,
    ...(workout.target ? { target: workout.target } : {}),
    exerciseIndex: workout.current,
    exerciseCount: workout.exercises.length,
    exerciseId: exercise.exerciseId,
    exerciseName: exercise.name,
    setIndex: pending < 0 ? exercise.sets.length - 1 : pending,
    setCount: exercise.sets.length,
    setDone: pending < 0,
    ...(values.loadKg ? { suggestedWeightKg: values.loadKg } : {}),
    ...(values.reps === undefined ? {} : { suggestedReps: values.reps }),
    remainingSets: left.reduce((sum, { sets }) => sum + sets.filter((set) => !isDone(set)).length, 0),
    remainingExercises: left.length,
    startedAt: workout.startedAt,
  };
}

// The guided workout session (capacidade execucao-de-treino, RF-SAU-EXECUCAO-001..010): the active session as
// QRY-GetActiveWorkoutSession returns it, plus what the screen needs from the library (log type, equipment, muscles,
// last note, best marks), and the pure rules of logging sets, rest, supersets, volume, records and the summary.
// Pure (R2): no React, HTTP or browser.

import { elapsedMs } from './session-pause.ts';
import type { PreviousBest } from './exercises.ts';
import { SUPERSET_MAX, byDuration, setsInPlace } from './plan.ts';
import { APP_TRAINING_DEFAULTS, newSets } from './training-defaults.ts';
import type { SetTimerState } from './session-timer.ts';
import { estimatedOneRepMax, timerModeOf, type Equipment, type LogType, type Muscle, type TimerMode } from './workouts.ts';

/** One set of the session: target values until it is logged, then the logged values with `completedAt`. */
export interface SessionSet {
  readonly reps?: number;
  readonly loadKg?: number;
  readonly durationSeconds?: number;
  readonly distanceMeters?: number;
  readonly completedAt?: string | null;
}

export interface SessionExercise {
  readonly exerciseId: string;
  readonly exerciseName: string;
  readonly logType: LogType;
  readonly timerMode?: TimerMode;
  readonly equipment: Equipment;
  readonly primaryMuscles: ReadonlyArray<Muscle>;
  readonly secondaryMuscles: ReadonlyArray<Muscle>;
  readonly sets: ReadonlyArray<SessionSet>;
  readonly restSeconds: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
  readonly skipped?: boolean;
  /** Swapped only for today (RF-SAU-EXECUCAO-005): the exercise of the workout. */
  readonly swappedFrom?: { readonly exerciseId: string; readonly exerciseName: string } | null;
  /** Added during the session (RF-SAU-EXECUCAO-005). */
  readonly added?: boolean;
  /** Swapped after some of its sets: it stays with those alone, right before the one that took its place (C09). */
  readonly replaced?: boolean;
  /** Took the place of an exercise with every set done: its one set to do is not of the workout (C10). */
  readonly extraSet?: boolean;
  /** Sets added or removed during the session (RF-SAU-EXECUCAO-003). */
  readonly setsChanged?: boolean;
  /** Sets the workout has for it, kept when they first change here: as many again is no change (SAU-P-43). */
  readonly workoutSets?: number;
  /** Rest changed for the next sets of the session (RF-SAU-EXECUCAO-004). */
  readonly restChanged?: boolean;
  /** Estimated 1RM shown under the name: the current estimate, or the one of the last session. */
  readonly oneRm?: { readonly kg: number; readonly fromLastSession: boolean } | null;
  readonly best?: PreviousBest;
  /** Sets of a saved session that were records, as the service says; before saving they follow from `best`. */
  readonly records?: ReadonlyArray<number>;
}

/** Rest running between sets (kept on the device: the contract does not carry it). */
export interface RestState {
  /** Epoch ms when the rest ends. */
  readonly endsAt: number;
  readonly totalSeconds: number;
  /** Exercise whose set started the rest. */
  readonly exercise?: number;
  /** Seconds added or taken with ±15 s: what "Usar {tempo} sempre" offers to keep. */
  readonly adjustedBy?: number;
  /** Standing still: paused by itself or with the whole workout (RN-SAU-EXECUCAO-014). */
  readonly paused?: { readonly leftMs: number; readonly by: 'rest' | 'workout' };
}

export interface ActiveSession {
  readonly sessionId: string;
  readonly memberId: string;
  readonly workoutId: string | null;
  readonly workoutName: string | null;
  /** Version of the workout the session copied; absent in a free workout and in answers of an older service. */
  readonly workoutVersion?: number;
  readonly startedAt: string;
  readonly lastActivityAt: string;
  readonly exercises: ReadonlyArray<SessionExercise>;
  readonly note?: string;
  readonly recordedBy: string;
  /** Without activity for 6 hours (RF-SAU-EXECUCAO-009). */
  readonly stale: boolean;
  readonly revision: number;
  /** Paused time already over, out of the duration (RN-SAU-EXECUCAO-014). */
  readonly pausedSeconds?: number;
  /** Start of the pause now running; null while the workout runs. */
  readonly pausedAt?: string | null;
  /** Supersets made or undone in this session: they no longer follow the workout's. */
  readonly regrouped?: boolean;
  /** Supersets of the workout, by its exercises, kept when they first change here: what was undone follows from them (SAU-P-43). */
  readonly workoutSupersets?: ReadonlyArray<ReadonlyArray<string>>;
  /** Position of the workout's day in the active plan ("o plano continua no Dia 2"). */
  readonly planDay?: number | null;
  /** Exercise on screen and the rest running (device state, restored when the page reopens: RF-SAU-EXECUCAO-009). */
  readonly current?: number;
  readonly rest?: RestState | null;
  /** Clock of the set done by time (device state, like the rest). */
  readonly timer?: SetTimerState | null;
  /** Saved on the device without network, waiting to be sent (RF-SAU-EXECUCAO-009). */
  readonly unsynced?: boolean;
}

export interface FinishOptions {
  readonly note?: string;
  readonly updateWorkout: boolean;
  readonly useTodayLoadsAsTargets: boolean;
  /** Free workout: "Salvar como treino novo" with this name (RN-SAU-EXECUCAO-006). */
  readonly saveAsNewWorkoutName?: string;
  readonly recordedBy: string;
  readonly finishedAt: string;
}

/** What a saved session can still take to its workout (RN-SAU-EXECUCAO-018). */
export interface WorkoutTake {
  readonly updateWorkout?: boolean;
  readonly useTodayLoadsAsTargets?: boolean;
  readonly saveAsNewWorkoutName?: string;
}

/** A workout already saved, opened from the assistant to be read (RF-SAU-EXECUCAO-017). */
export interface SavedSession {
  readonly sessionId: string;
  readonly memberId: string;
  /** Null: free workout. */
  readonly workoutName: string | null;
  readonly performedAt: string;
  readonly summary: SessionSummary;
  /** Null when there is nothing to take, or when the workout changed after the session started. */
  readonly changes: (SessionChanges & {
    /** A change the service does not name: one of an older service, or an exercise of the workout the session no longer has. */
    readonly other: boolean;
    readonly loadsDiffer: boolean;
  }) | null;
  /** Free workout that did not become a workout of the library yet. */
  readonly canSaveAsWorkout: boolean;
  /** "Nota do treino", only to be read (RN-SAU-EXECUCAO-009). */
  readonly note?: string;
}

export interface FinishResult {
  /** Next day of the plan ("Próximo: Dia 3, Pernas 1"). */
  readonly next: { readonly position: number | null; readonly workoutName: string } | null;
  /** Kept on the device because there was no network. */
  readonly offline: boolean;
  /** An option was asked for and somebody had edited the workout: the session was saved and the workout stayed. */
  readonly workoutEdited?: boolean;
  /** The workout was already saved, by this command sent before or by another device: what it was saved with. */
  readonly found?: ReadonlyArray<Pick<SessionExercise, 'exerciseId' | 'sets'>>;
}

/** What the use case answers: saved without connection, `sent` comes with the answer of when it got there. */
export interface Finished extends FinishResult {
  /** Null when the family was left meanwhile; rejects when the service refused the workout. */
  readonly sent?: Promise<FinishResult | null>;
}

/* --------------------------------------------------------------------------------------------- sets */

/**
 * How far the session in progress is, for the screens that only point to it (Treinos, the card of the main navigation):
 * without what the library and the records say about each exercise.
 */
export interface SessionProgress extends Omit<ActiveSession, 'exercises'> {
  readonly exercises: ReadonlyArray<Pick<SessionExercise, 'exerciseId' | 'sets' | 'skipped'>>;
}

export const isDone = (set: SessionSet): boolean => !!set.completedAt;
export const weighted = (ex: Pick<SessionExercise, 'logType'>): boolean => ex.logType === 'weight_reps';
export const perDumbbell = (ex: Pick<SessionExercise, 'equipment'>): boolean => ex.equipment === 'dumbbell_pair';

export const doneSets = (ex: Pick<SessionExercise, 'sets'>): number => ex.sets.filter(isDone).length;
export const pendingSet = (ex: Pick<SessionExercise, 'sets'>): number => ex.sets.findIndex((s) => !isDone(s));
export const isFinished = (ex: Pick<SessionExercise, 'sets' | 'skipped'>): boolean => !!ex.skipped || pendingSet(ex) < 0;

/** Sets of the session; of a skipped exercise only the ones done count, so the total is never below the sets done. */
export const totalSetCount = (s: ActiveSession): number => s.exercises.reduce((n, e) => n + (e.skipped ? doneSets(e) : e.sets.length), 0);
export const doneSetCount = (s: ActiveSession): number => s.exercises.reduce((n, e) => n + doneSets(e), 0);
export const doneExerciseCount = (s: SessionProgress): number => s.exercises.filter((e) => !e.skipped && e.sets.length > 0 && pendingSet(e) < 0).length;

/** Exercise to show when the session opens: the saved one, else the first with sets to do. */
export function currentExercise(s: SessionProgress): number {
  if (s.current !== undefined && s.current >= 0 && s.current < s.exercises.length) return s.current;
  const i = s.exercises.findIndex((e) => !isFinished(e));
  return i < 0 ? Math.max(0, s.exercises.length - 1) : i;
}

/** The set without its undefined fields (exactOptionalPropertyTypes). */
export function setValues(x: { reps?: number | undefined; loadKg?: number | undefined; durationSeconds?: number | undefined; distanceMeters?: number | undefined }): SessionSet {
  const out: { reps?: number; loadKg?: number; durationSeconds?: number; distanceMeters?: number } = {};
  if (x.reps !== undefined) out.reps = x.reps;
  if (x.loadKg !== undefined) out.loadKg = x.loadKg;
  if (x.durationSeconds !== undefined) out.durationSeconds = x.durationSeconds;
  if (x.distanceMeters !== undefined) out.distanceMeters = x.distanceMeters;
  return out;
}

const replaceExercise = (s: ActiveSession, index: number, change: (ex: SessionExercise) => SessionExercise): ActiveSession => ({
  ...s,
  exercises: s.exercises.map((e, i) => (i === index ? change(e) : e)),
});

/** Logs (or corrects) a set with the values shown (RF-SAU-EXECUCAO-002). */
export function logSet(s: ActiveSession, exercise: number, set: number, values: SessionSet, at: string): ActiveSession {
  return replaceExercise(s, exercise, (ex) => ({
    ...ex,
    sets: ex.sets.map((x, i) => (i === set ? { ...x, ...values, completedAt: x.completedAt ?? at } : x)),
  }));
}

/**
 * Load a set shows before it is logged (RN-SAU-EXECUCAO-003): its own (the target, or the last session's) or, without
 * one, the load of the set logged before it in this session.
 */
export function suggestedLoad(ex: SessionExercise, set: number): number | undefined {
  const own = ex.sets[set]?.loadKg;
  if (own !== undefined) return own;
  for (let i = set - 1; i >= 0; i--) if (isDone(ex.sets[i]!) && ex.sets[i]!.loadKg !== undefined) return ex.sets[i]!.loadKg;
  return undefined;
}

/** A new set with the values of the last one (RF-SAU-EXECUCAO-003). */
export function addSet(s: ActiveSession, exercise: number): ActiveSession {
  return replaceExercise(s, exercise, (ex) => {
    const last = ex.sets[ex.sets.length - 1];
    const copy: SessionSet = last ? setValues(last) : {};
    return { ...ex, sets: [...ex.sets, copy], ...setsOther(ex) };
  });
}

/** Sets of the exercise in the workout: the ones it has here until they change. */
const workoutSetsOf = (ex: SessionExercise): number => ex.workoutSets ?? ex.sets.length;

const setsOther = (ex: SessionExercise) => ({ setsChanged: true, workoutSets: workoutSetsOf(ex) });

/** The clock goes with what it was counting: a set removed, or an exercise swapped or skipped. */
const withoutTimerOf = (s: ActiveSession, exercise: number, set?: number): ActiveSession =>
  s.timer?.exercise === exercise && (set === undefined || s.timer.set === set) ? { ...s, timer: null } : s;

/** Removes a set not yet done (RF-SAU-EXECUCAO-003); the session only. */
export function removeSet(s: ActiveSession, exercise: number, set: number): ActiveSession {
  return replaceExercise(withoutTimerOf(s, exercise, set), exercise, (ex) => (ex.sets[set] && !isDone(ex.sets[set]) ? { ...ex, sets: ex.sets.filter((_, i) => i !== set), ...setsOther(ex) } : ex));
}

/** Puts back the set "Remover série" took ("Desfazer"), without touching what was logged since. */
export const restoreSet = (s: ActiveSession, exercise: number, set: SessionSet, setsChanged: boolean): ActiveSession =>
  replaceExercise(s, exercise, ({ setsChanged: _changed, ...ex }) => ({ ...ex, sets: [...ex.sets, set], ...(setsChanged ? { setsChanged } : {}) }));

/** Last set still to do, the one "Remover série" takes; -1 when every set is done. */
export const lastPendingSet = (ex: SessionExercise): number => ex.sets.reduce((found, x, i) => (isDone(x) ? found : i), -1);

/** Puts the suggested load in the sets still to do (the person tapped "Usar", RF-SAU-EXECUCAO-012). */
export const applyLoad = (s: ActiveSession, exercise: number, loadKg: number): ActiveSession =>
  replaceExercise(s, exercise, (ex) => ({ ...ex, sets: ex.sets.map((x) => (isDone(x) ? x : { ...x, loadKg })) }));

export const skipExercise = (s: ActiveSession, exercise: number): ActiveSession => replaceExercise(withoutTimerOf(s, exercise), exercise, (ex) => ({ ...ex, skipped: true }));

/** Sets still to do of an exercise that starts today: the values of its last session, or the app's own target. */
const freshSets = (by: Pick<SessionExercise, 'logType' | 'timerMode'>, count: number, last: SessionSet): SessionSet[] =>
  setsInPlace(by, Array.from({ length: count }, () => ({}))).map((x) =>
    byDuration(by.logType)
      ? { durationSeconds: last.durationSeconds ?? x.durationSeconds! }
      : { reps: last.reps ?? x.reps!, ...(weighted(by) && last.loadKg !== undefined ? { loadKg: last.loadKg } : {}) },
  );

/** Puts exercises in the place of the ones from `from` on (`taken` of them); what points to a later one follows it, and the rest goes to `current`. */
function putInPlace(s: ActiveSession, from: number, taken: number, exercises: ReadonlyArray<SessionExercise>, current: number): ActiveSession {
  const moved = (i: number) => (i < from ? i : i < from + taken ? current : i + exercises.length - taken);
  return {
    ...s,
    current,
    exercises: [...s.exercises.slice(0, from), ...exercises, ...s.exercises.slice(from + taken)],
    ...(s.timer ? { timer: { ...s.timer, exercise: moved(s.timer.exercise) } } : {}),
    ...(s.rest?.exercise !== undefined ? { rest: { ...s.rest, exercise: moved(s.rest.exercise) } } : {}),
  };
}

/**
 * Swaps for today only (RF-SAU-EXECUCAO-005). Without a set done, the new exercise takes the place of the other: its sets
 * and repetitions stay when both are done the same way, and the load is cleared when the equipment changes. With sets
 * done, those belong to the exercise that did them: it stays with them alone, and the new one comes right after with the
 * ones left (C09, RN-SAU-EXECUCAO-006). Swapping back to the one just left puts them together again. What was added today
 * stays added.
 */
export function swapExercise(session: ActiveSession, exercise: number, by: Omit<SessionExercise, 'sets' | 'restSeconds'>, last: SessionSet = {}): ActiveSession {
  const ex = session.exercises[exercise];
  if (!ex) return session;
  const s = withoutTimerOf(session, exercise);
  const done = ex.sets.filter(isDone);
  const pending = ex.sets.filter((x) => !isDone(x));
  const left = s.exercises[exercise - 1];
  if (left?.replaced && left.exerciseId === by.exerciseId && done.length === 0) {
    // The rest and the superset are of the place: what changed while the other had it stays.
    const { replaced: _replaced, ...back } = left;
    const values = setValues(left.sets[left.sets.length - 1] ?? {});
    // The set the new one got only to have something to do leaves with it, unless the person changed its sets.
    const missing = ex.extraSet && !ex.setsChanged ? [] : pending;
    const joined = { ...back, sets: [...left.sets, ...missing.map(() => values)], restSeconds: ex.restSeconds, supersetGroup: ex.supersetGroup ?? null, ...(ex.restChanged ? { restChanged: true } : {}) };
    return putInPlace(s, exercise - 1, 2, [joined], exercise - 1);
  }
  const from = ex.swappedFrom ?? { exerciseId: ex.exerciseId, exerciseName: ex.exerciseName };
  const taker = {
    ...by,
    restSeconds: ex.restSeconds,
    supersetGroup: ex.supersetGroup ?? null,
    ...(ex.restChanged ? { restChanged: true } : {}),
    ...(ex.added ? { added: true } : from.exerciseId === by.exerciseId ? {} : { swappedFrom: from }),
  };
  if (done.length > 0) {
    const { setsChanged: _changed, skipped: _skipped, ...kept } = { ...ex, workoutSets: workoutSetsOf(ex) };
    return putInPlace(s, exercise, 1, [{ ...kept, sets: done, replaced: true }, { ...taker, sets: freshSets(by, Math.max(1, pending.length), last), ...(pending.length === 0 ? { extraSet: true } : {}) }], exercise + 1);
  }
  const sets =
    byDuration(ex.logType) === byDuration(by.logType)
      ? setsInPlace(by, pending).map((x) => setValues({ reps: x.reps, durationSeconds: x.durationSeconds, loadKg: by.equipment === ex.equipment ? x.loadKg : undefined }))
      : freshSets(by, pending.length, last);
  return replaceExercise(s, exercise, () => ({ ...taker, sets, ...(ex.setsChanged ? { setsChanged: true } : {}), ...(ex.workoutSets !== undefined ? { workoutSets: ex.workoutSets } : {}), ...(ex.extraSet ? { extraSet: true } : {}) }));
}

/** Whether a swap leaves the new exercise with values of its own, not the ones of the exercise it took the place of. */
export const swapStartsOver = (s: ActiveSession, exercise: number, by: Pick<SessionExercise, 'logType'>): boolean => {
  const ex = s.exercises[exercise];
  return !!ex && (doneSets(ex) > 0 || byDuration(ex.logType) !== byDuration(by.logType));
};

/**
 * The values of the last session, read after the swap, in the sets that still have the app's own target. What the person
 * did or changed meanwhile stays, and so does a set whose clock is running.
 */
export function withLastValues(s: ActiveSession, exerciseId: string, last: SessionSet): ActiveSession {
  const at = s.exercises.findIndex((e) => e.exerciseId === exerciseId && !e.replaced);
  const ex = s.exercises[at];
  if (!ex || s.timer?.exercise === at) return s;
  const own = freshSets(ex, 1, {})[0]!;
  const value = freshSets(ex, 1, last)[0]!;
  const untouched = (x: SessionSet) => !isDone(x) && x.reps === own.reps && x.durationSeconds === own.durationSeconds && x.loadKg === undefined;
  return ex.sets.some(untouched) ? replaceExercise(s, at, () => ({ ...ex, sets: ex.sets.map((x) => (untouched(x) ? value : x)) })) : s;
}

/** Adds an exercise right after the current one, with sets from its last values: 3, or 1 with a stopwatch (RF-SAU-EXECUCAO-005). */
export function addExerciseAfter(s: ActiveSession, exercise: number, ex: Omit<SessionExercise, 'sets'>, last: SessionSet = {}): ActiveSession {
  const set: SessionSet = timerModeOf(ex)
    ? { durationSeconds: last.durationSeconds ?? newSets(ex, APP_TRAINING_DEFAULTS)[0]!.durationSeconds! }
    : { reps: last.reps ?? 10, ...(last.loadKg !== undefined ? { loadKg: last.loadKg } : {}) };
  const added: SessionExercise = { ...ex, sets: newSets(ex, APP_TRAINING_DEFAULTS).map(() => set), added: true, supersetGroup: null };
  const at = s.exercises.length === 0 ? 0 : exercise + 1;
  const timer = s.timer && s.timer.exercise >= at ? { timer: { ...s.timer, exercise: s.timer.exercise + 1 } } : {};
  // In the middle of a superset it takes it apart.
  return { ...s, ...timer, ...keptSupersets(s), exercises: withRuns([...s.exercises.slice(0, at), added, ...s.exercises.slice(at)]) };
}

export const setNote = (s: ActiveSession, exercise: number, note: string): ActiveSession => replaceExercise(s, exercise, (ex) => ({ ...ex, note }));

/* ------------------------------------------------------------------------------------ rest, superset */

/**
 * Each superset is one run of exercises in a row: a run cut in two by an exercise added in its middle becomes two, and an
 * exercise left alone has none. The service refuses the same group in two places (RN-SAU-TREINO-013).
 */
function superRuns(groups: ReadonlyArray<number | null>): Array<number | null> {
  const seen = new Set<number>();
  let last = groups.reduce<number>((n, g) => Math.max(n, g ?? 0), 0);
  let run: number | null = null;
  return groups.map((g, i) => {
    if (g === null || (groups[i - 1] !== g && groups[i + 1] !== g)) return null;
    if (groups[i - 1] !== g) {
      run = seen.has(g) ? ++last : g;
      seen.add(g);
    }
    return run;
  });
}

function withRuns(exercises: ReadonlyArray<SessionExercise>): SessionExercise[] {
  const groups = superRuns(exercises.map((e) => e.supersetGroup ?? null));
  return exercises.map((e, i) => ((e.supersetGroup ?? null) === groups[i] ? e : { ...e, supersetGroup: groups[i]! }));
}

/** Exercises of the superset that holds `index` (consecutive ones with the same group), or just `index`. */
export function supersetOf(s: ActiveSession, index: number): number[] {
  const group = s.exercises[index]?.supersetGroup;
  if (!group) return [index];
  let start = index;
  while (start > 0 && s.exercises[start - 1]?.supersetGroup === group) start--;
  const out: number[] = [];
  for (let i = start; i < s.exercises.length && s.exercises[i]!.supersetGroup === group; i++) out.push(i);
  return out;
}

/**
 * The session with the supersets its workout has now (DEC-524): only the grouping follows the workout, matched by
 * exercise (a swapped one by the exercise it replaced); sets, loads and order stay. When the workout no longer has the
 * exercises the session was copied from, the copy stays as it is (RN-SAU-EXECUCAO-002). A group left with a single
 * exercise in a row is no superset. The same object when nothing changes.
 */
export function withWorkoutSupersets(s: ActiveSession, workout: ReadonlyArray<{ readonly exerciseId: string; readonly supersetGroup?: number | null }>): ActiveSession {
  if (s.regrouped) return s;
  const left = [...workout];
  const groups: Array<number | null> = [];
  for (const e of s.exercises) {
    if (e.replaced) {
      groups.push(null);
      continue;
    }
    const i = e.added ? -1 : left.findIndex((w) => w.exerciseId === (e.swappedFrom?.exerciseId ?? e.exerciseId));
    if (i < 0 && !e.added) return s;
    groups.push(i < 0 ? null : (left.splice(i, 1)[0]!.supersetGroup ?? null));
  }
  if (left.length > 0) return s;
  // It shares the place of the one that took it.
  for (let i = groups.length - 2; i >= 0; i--) if (s.exercises[i]!.replaced) groups[i] = groups[i + 1]!;
  const next = superRuns(groups);
  if (next.every((g, i) => g === (s.exercises[i]!.supersetGroup ?? null))) return s;
  return { ...s, exercises: s.exercises.map((e, i) => ({ ...e, supersetGroup: next[i]! })) };
}

/** The superset without the exercises swapped after some sets: those are out of it, alone (C12). */
export const supersetNow = (s: ActiveSession, index: number): number[] => (s.exercises[index]?.replaced ? [index] : supersetOf(s, index).filter((i) => !s.exercises[i]!.replaced));

/** The exercises that would be together if this one were linked with the next: both groups, in order. */
const joinedWithNext = (s: ActiveSession, index: number): Set<number> => {
  const joined = new Set(supersetOf(s, index));
  let next = index + 1;
  for (; s.exercises[next]?.replaced; next++) joined.add(next);
  return new Set([...joined, ...(s.exercises[next] ? supersetOf(s, next) : [])]);
};

/** There is a next exercise, and the superset of both has at most 4 (RN-SAU-TREINO-013): the service refuses a larger one. */
export const canLinkSuperset = (s: ActiveSession, index: number): boolean => Boolean(s.exercises[index + 1]) && [...joinedWithNext(s, index)].filter((i) => !s.exercises[i]!.replaced).length <= SUPERSET_MAX;

/** Links an exercise with the next one in a superset, for this session (RF-SAU-EXECUCAO-005); groups already made join. */
export function linkSuperset(s: ActiveSession, index: number): ActiveSession {
  if (!canLinkSuperset(s, index)) return s;
  const joined = joinedWithNext(s, index);
  const group = s.exercises.reduce((n, e) => Math.max(n, e.supersetGroup ?? 0), 0) + 1;
  return { ...s, regrouped: true, ...keptSupersets(s), exercises: s.exercises.map((e, i) => (joined.has(i) ? { ...e, supersetGroup: group } : e)) };
}

/** Undoes the superset that holds the exercise, for this session. */
export function unlinkSuperset(s: ActiveSession, index: number): ActiveSession {
  const group = supersetOf(s, index);
  return group.length < 2 ? s : { ...s, regrouped: true, ...keptSupersets(s), exercises: s.exercises.map((e, i) => (group.includes(i) ? { ...e, supersetGroup: null } : e)) };
}

export interface AfterLog {
  /** Exercise that comes next on screen. */
  readonly exercise: number;
  /** Rest to start, in seconds (0 = none: next exercise of a superset). */
  readonly restSeconds: number;
}

/**
 * What happens after a set of `index` is logged (RF-SAU-EXECUCAO-004): inside a superset the app goes to the next
 * exercise of the group without rest; after the last one the rest is the sum of the group's rests (RN-SAU-EXECUCAO-005).
 */
export function afterLog(s: ActiveSession, index: number): AfterLog {
  const group = supersetOf(s, index);
  const at = group.indexOf(index);
  if (group.length > 1) {
    const restSum = groupRest(s, index);
    const nextInGroup = group.slice(at + 1).find((i) => !isFinished(s.exercises[i]!));
    if (nextInGroup !== undefined) return { exercise: nextInGroup, restSeconds: 0 };
    const first = group.find((i) => !isFinished(s.exercises[i]!));
    if (first !== undefined) return { exercise: first, restSeconds: restSum };
    return { exercise: nextExercise(s, group[group.length - 1]!), restSeconds: restSum };
  }
  const ex = s.exercises[index]!;
  if (!isFinished(ex)) return { exercise: index, restSeconds: ex.restSeconds };
  return { exercise: nextExercise(s, index), restSeconds: ex.restSeconds };
}

/** Next exercise with sets to do after `index` (wrapping), or `index` when none is left. */
export function nextExercise(s: ActiveSession, index: number): number {
  for (let k = 1; k <= s.exercises.length; k++) {
    const i = (index + k) % s.exercises.length;
    if (!isFinished(s.exercises[i]!)) return i;
  }
  return index;
}

/** Rest of the superset that holds `index` (sum of the group), for the "Descanso" chip and the banner. */
export const groupRest = (s: ActiveSession, index: number): number => supersetOf(s, index).reduce((n, i) => n + (s.exercises[i]?.replaced ? 0 : (s.exercises[i]?.restSeconds ?? 0)), 0);

/* ------------------------------------------------------------------------------------ volume, records */

/** Volume of one set: load × reps, twice with dumbbells in pairs (RF-SAU-EXECUCAO-007, RN-SAU-EXERCICIO-002). */
export const setVolume = (ex: SessionExercise, set: SessionSet): number =>
  isDone(set) && set.loadKg && set.reps ? set.loadKg * set.reps * (perDumbbell(ex) ? 2 : 1) : 0;
export const exerciseVolume = (ex: SessionExercise): number => ex.sets.reduce((n, x) => n + setVolume(ex, x), 0);
export const sessionVolume = (s: ActiveSession): number => Math.round(s.exercises.reduce((n, e) => n + exerciseVolume(e), 0) * 10) / 10;

/** Estimated 1RM of a set; none above 12 reps or without load (RN-SAU-EXERCICIO-005). */
export const setOneRm = (set: SessionSet): number | null => (set.loadKg && set.reps && set.reps <= 12 ? estimatedOneRepMax(set.loadKg, set.reps) : null);

/** The 1RM as shown: rounded to 0.5 kg (RN-SAU-EXERCICIO-006). */
export const roundHalf = (kg: number): number => Math.round(kg * 2) / 2;

/** The exercise with the marks its finished sessions left, whichever is higher of those and the ones it already had. */
export function withPreviousBest(ex: SessionExercise, best: PreviousBest | null | undefined): SessionExercise {
  if (!best) return ex;
  const top = (a: number | undefined, b: number | undefined) => Math.max(a ?? 0, b ?? 0) || undefined;
  const loadKg = top(ex.best?.loadKg, best.loadKg);
  const oneRmKg = top(ex.best?.oneRmKg, best.oneRmKg);
  const reps = top(ex.best?.reps, best.reps);
  return {
    ...ex,
    best: { ...(loadKg ? { loadKg } : {}), ...(oneRmKg ? { oneRmKg } : {}), ...(reps ? { reps } : {}) },
    ...(!ex.oneRm && best.oneRmKg ? { oneRm: { kg: best.oneRmKg, fromLastSession: true } } : {}),
  };
}

/**
 * Sets of the exercise that beat the member's previous best (heaviest load, estimated 1RM or most reps): the first set
 * of the session that reaches each new best gets the "Recorde" mark (RN-SAU-EXERCICIO-007).
 */
export function recordSets(ex: SessionExercise): ReadonlySet<number> {
  if (ex.records) return new Set(ex.records);
  const best = ex.best ?? {};
  const out = new Set<number>();
  const mark = (value: (x: SessionSet) => number | null | undefined, previous: number | undefined) => {
    let top = previous ?? 0;
    let at = -1;
    ex.sets.forEach((x, i) => {
      const v = isDone(x) ? value(x) : null;
      if (v !== null && v !== undefined && v > top) {
        top = v;
        at = i;
      }
    });
    if (at >= 0 && previous !== undefined) out.add(at);
  };
  if (weighted(ex)) {
    mark((x) => x.loadKg, best.loadKg);
    mark(setOneRm, best.oneRmKg);
  }
  mark((x) => x.reps, best.reps);
  return out;
}

export const recordCount = (s: Pick<ActiveSession, 'exercises'>): number => s.exercises.reduce((n, e) => n + recordSets(e).size, 0);

export interface SessionSummary {
  readonly durationMinutes: number;
  readonly setCount: number;
  readonly volumeKg: number;
  readonly recordCount: number;
  readonly musclesPrimary: ReadonlyArray<Muscle>;
  readonly musclesSecondary: ReadonlyArray<Muscle>;
  /** Exercises with sets done, in the order they were done in the session. */
  readonly exercises: ReadonlyArray<SessionExercise>;
}

/**
 * First set of each record of a saved session (heaviest load, estimated 1RM, most reps), the one the "Recorde" mark goes
 * to. The volume of the exercise is of no single set, so it has no mark, as before saving.
 */
export function setsOfRecords(sets: ReadonlyArray<SessionSet>, kinds: ReadonlyArray<string>): number[] {
  const value: Readonly<Record<string, (x: SessionSet) => number | null | undefined>> = { max_load: (x) => x.loadKg, max_estimated_1rm: setOneRm, max_reps: (x) => x.reps };
  const marked = kinds.flatMap((kind) => {
    const of = value[kind];
    if (!of) return [];
    const values = sets.map((x) => (isDone(x) ? (of(x) ?? 0) : 0));
    const top = Math.max(0, ...values);
    return top > 0 ? [values.indexOf(top)] : [];
  });
  return [...new Set(marked)].sort((a, b) => a - b);
}

/** The summary before saving (RF-SAU-EXECUCAO-007): computed on the device from the session. */
export function summarize(s: ActiveSession, finishedAtMs: number): SessionSummary {
  const worked = s.exercises.filter((e) => doneSets(e) > 0);
  const primary = new Set<Muscle>();
  const secondary = new Set<Muscle>();
  for (const e of worked) e.primaryMuscles.forEach((m) => primary.add(m));
  for (const e of worked) e.secondaryMuscles.forEach((m) => !primary.has(m) && secondary.add(m));
  return {
    durationMinutes: Math.round(elapsedMs(s, finishedAtMs) / 60000),
    setCount: doneSetCount(s),
    volumeKg: sessionVolume(s),
    recordCount: recordCount(s),
    musclesPrimary: [...primary],
    musclesSecondary: [...secondary],
    exercises: worked,
  };
}

/** Exercises with sets still to do (not skipped): "Faltam Rosca direta e Tríceps corda". */
export const missingExercises = (s: ActiveSession): ReadonlyArray<string> =>
  s.exercises.filter((e) => !e.skipped && e.sets.some((x) => !isDone(x))).map((e) => e.exerciseName);

/**
 * The exercise the workout has in this place after saving with the changes: skipping is only for today (DEC-566), so one
 * added today and skipped does not enter (null), nor does one swapped after some sets, whose place is of the one that came
 * after it; and one swapped today and skipped gives the place back.
 */
const nameInWorkout = (e: SessionExercise): string | null => (e.replaced ? null : !e.skipped ? e.exerciseName : e.added ? null : (e.swappedFrom?.exerciseName ?? e.exerciseName));

/** The exercise of the workout this one stands for: itself, or the one it was swapped for. */
const placeOf = (e: SessionExercise): string => e.swappedFrom?.exerciseId ?? e.exerciseId;

/** The supersets of the session as they would enter the workout: the exercise of the workout of each place (null for one added today) and its name. */
const groupsNow = (s: ActiveSession): Array<ReadonlyArray<{ readonly place: string | null; readonly name: string }>> =>
  s.exercises.flatMap((_, i) => {
    const group = supersetOf(s, i);
    if (group[0] !== i) return [];
    const members = group.flatMap((k) => {
      const e = s.exercises[k]!;
      const name = nameInWorkout(e);
      return name === null ? [] : [{ place: e.added ? null : placeOf(e), name }];
    });
    return members.length > 1 ? [members] : [];
  });

/**
 * The supersets of the workout, for a session about to change them: the ones it has until then. A session regrouped by an
 * older version of the app did not keep them, and none can be told to be undone.
 */
const keptSupersets = (s: ActiveSession): Pick<ActiveSession, 'workoutSupersets'> =>
  s.workoutSupersets || s.regrouped ? {} : { workoutSupersets: groupsNow(s).map((members) => members.flatMap(({ place }) => place ?? [])) };

/** What a session changed of its workout, as the summary lists it: one line for each (SAU-P-43). */
export interface SessionChanges {
  readonly swaps: ReadonlyArray<{ readonly from: string; readonly to: string }>;
  /** Exercises added today. */
  readonly added: ReadonlyArray<string>;
  /** Sets the exercise goes to the workout with, when they are not as many as there. */
  readonly setCounts: ReadonlyArray<{ readonly name: string; readonly count: number }>;
  readonly rests: ReadonlyArray<{ readonly name: string; readonly seconds: number }>;
  /** Exercise names of each superset made or changed today. */
  readonly supersets: ReadonlyArray<ReadonlyArray<string>>;
  /** Exercise names of each superset of the workout undone today. */
  readonly supersetsUndone: ReadonlyArray<ReadonlyArray<string>>;
  /** The exercises are in another order: never here, only in a workout saved by a phone. */
  readonly reordered: boolean;
}

/** Changes the person can take to the workout when saving (RF-SAU-EXECUCAO-008): the same ones the service applies. */
export const sessionChanges = (s: ActiveSession): SessionChanges => {
  const enters = s.exercises.filter((e) => nameInWorkout(e) === e.exerciseName);
  const before = s.workoutSupersets ?? [];
  const now = s.regrouped || s.workoutSupersets ? groupsNow(s) : [];
  const nameOfPlace = (place: string) => s.exercises.flatMap((e) => (!e.added && placeOf(e) === place ? (nameInWorkout(e) ?? []) : []))[0] ?? place;
  return {
    swaps: enters.filter((e) => e.swappedFrom).map((e) => ({ from: e.swappedFrom!.exerciseName, to: e.exerciseName })),
    added: enters.filter((e) => e.added).map((e) => e.exerciseName),
    setCounts: enters
      // One that took the place of another halfway goes with the number of sets the workout had.
      .filter((e) => !e.added && !s.exercises.some((x) => x.replaced && placeOf(x) === placeOf(e)))
      // Skipped with every set left done: the service reads the ones missing as not done, and the workout keeps them (DEC-566).
      .filter((e) => (e.workoutSets === undefined ? !!e.setsChanged : e.skipped && e.sets.every(isDone) ? e.sets.length > e.workoutSets : e.sets.length !== e.workoutSets))
      .map((e) => ({ name: e.exerciseName, count: e.sets.length })),
    rests: enters.filter((e) => e.restChanged).map((e) => ({ name: e.exerciseName, seconds: e.restSeconds })),
    supersets: now.filter((members) => !before.some((of) => of.length === members.length && members.every(({ place }) => place !== null && of.includes(place)))).map((members) => members.map(({ name }) => name)),
    // One that only grew or shrank is a superset changed today.
    supersetsUndone: before.filter((of) => !now.some((members) => members.filter(({ place }) => place !== null && of.includes(place)).length > 1)).map((of) => of.map(nameOfPlace)),
    reordered: false,
  };
};

export const hasChanges = (s: ActiveSession): boolean => listsChange(sessionChanges(s)) || (!!s.regrouped && !s.workoutSupersets);

/** Whether the summary has a line to show. */
export const listsChange = (c: SessionChanges): boolean => [c.swaps, c.added, c.setCounts, c.rests, c.supersets, c.supersetsUndone].some((lines) => lines.length > 0) || c.reordered;

// Workout and plan rules (capacidade treinos): targets per set (RN-SAU-TREINO-011), order and supersets
// (RN-SAU-TREINO-012, -013), swap (RN-SAU-TREINO-014), rest and estimated duration (RN-SAU-TREINO-015), the cycle of a
// plan by structure and the next workout (RN-SAU-TREINO-010), the weekly plan (RN-SAU-TREINO-005) and copies
// (RN-SAU-TREINO-016). Pure (R2).

import type { WorkoutExerciseInput, WorkoutInput } from './library-gateway.ts';
import { timerModeOf, type ExerciseSummary, type LogType, type Muscle, type PlanDay, type SetTarget, type TimerMode, type Weekday, type Workout, type WorkoutExercise } from './workouts.ts';

export const DEFAULT_REST_SECONDS = 90;
export const DEFAULT_SETS = 3;
/**
 * Target a set starts with: the service refuses a set without repetitions or duration (RN-SAU-TREINO-003,
 * `set-target-required`), so an exercise just added has to be savable as it is. Same values as the Android app.
 */
export const DEFAULT_REPS = 12;
export const DEFAULT_DURATION_SECONDS = 60;
/** With a stopwatch, one set of 20 min (RN-SAU-TREINO-015): the time is the result, not a goal to repeat. */
export const DEFAULT_STOPWATCH_SECONDS = 1200;
export const byDuration = (logType: LogType): boolean => logType === 'duration' || logType === 'distance_duration';
export const MAX_REST_SECONDS = 600;

type Timed = { readonly logType: LogType; readonly timerMode?: TimerMode };

/** Sets an exercise starts with in a workout (RN-SAU-TREINO-015). */
export function defaultSets(exercise: Timed): SetTarget[] {
  if (timerModeOf(exercise) === 'stopwatch') return [{ durationSeconds: DEFAULT_STOPWATCH_SECONDS }];
  return Array.from({ length: DEFAULT_SETS }, () => (byDuration(exercise.logType) ? { durationSeconds: DEFAULT_DURATION_SECONDS } : { reps: DEFAULT_REPS }));
}

/**
 * Sets of an exercise that takes the place of another: the targets stay when both are done the same way (by repetitions
 * or by time); otherwise each set gets the default target, and a stopwatch goes down to its one set.
 */
export function setsInPlace(exercise: Timed, sets: ReadonlyArray<SetTarget>): ReadonlyArray<SetTarget> {
  if (sets.every((s) => (byDuration(exercise.logType) ? s.durationSeconds : s.reps) !== undefined)) return sets;
  const defaults = defaultSets(exercise);
  return timerModeOf(exercise) === 'stopwatch' ? defaults : sets.map(() => defaults[0]!);
}

/* ------------------------------------------------------------------------------------ set targets */

/** What a list row says about the sets: count, the target of each set, and the load range. */
export interface SetsSummary {
  readonly count: number;
  /** Reps (or seconds, by the log type) of each set; null where the set has no target. */
  readonly targets: ReadonlyArray<number | null>;
  /** All sets share the same target: the short form "3 × 12" (RN-SAU-TREINO-011). */
  readonly same: boolean;
  readonly byDuration: boolean;
  readonly minLoad: number | null;
  readonly maxLoad: number | null;
}

export function setsSummary(sets: ReadonlyArray<SetTarget>, logType: LogType): SetsSummary {
  const byDuration = logType === 'duration' || logType === 'distance_duration';
  const targets = sets.map((s) => (byDuration ? (s.durationSeconds ?? null) : (s.reps ?? null)));
  const loads = sets.map((s) => s.loadKg).filter((l): l is number => l !== undefined && l !== null && l > 0);
  return {
    count: sets.length,
    targets,
    same: targets.every((x) => x === targets[0]),
    byDuration,
    minLoad: loads.length ? Math.min(...loads) : null,
    maxLoad: loads.length ? Math.max(...loads) : null,
  };
}

/** "Aplicar às séries seguintes": the load of set `index` goes to every later set (RF-SAU-TREINO-011, C03). */
export function applyLoadToNext(sets: ReadonlyArray<SetTarget>, index: number): SetTarget[] {
  const load = sets[index]?.loadKg;
  return sets.map((s, i) => (i <= index ? s : withLoad(s, load)));
}

export function withLoad(set: SetTarget, loadKg: number | undefined): SetTarget {
  const { loadKg: _old, ...rest } = set;
  return loadKg === undefined ? rest : { ...rest, loadKg };
}

/* ------------------------------------------------------------------------------------- duration */

const setWorkSeconds = (set: SetTarget): number => set.durationSeconds ?? (set.reps ?? 0) * 3;

/**
 * Estimated duration in seconds (RN-SAU-TREINO-015): for each set, 3 s per rep (or the set duration) plus the rest,
 * plus 60 s to change exercise; in a superset the summed rest counts once per round.
 */
export function estimateSeconds(exercises: ReadonlyArray<Pick<WorkoutExercise, 'sets' | 'restSeconds' | 'supersetGroup'>>): number {
  let total = 0;
  for (const block of blocksOf(exercises)) {
    const members = block.map((i) => exercises[i]!);
    total += 60 * members.length;
    if (members.length === 1) {
      const e = members[0]!;
      total += e.sets.reduce((s, set) => s + setWorkSeconds(set) + e.restSeconds, 0);
      continue;
    }
    const rounds = Math.max(...members.map((e) => e.sets.length));
    for (let r = 0; r < rounds; r++) {
      for (const e of members) {
        const set = e.sets[r];
        if (set) total += setWorkSeconds(set) + e.restSeconds;
      }
    }
  }
  return total;
}

export const estimateMinutes = (exercises: Parameters<typeof estimateSeconds>[0]): number => Math.max(1, Math.round(estimateSeconds(exercises) / 60));

/**
 * The duration to show after an edit: the service's estimate moved by what the edit changed, so a manual or
 * service-calculated value stays the reference (a manual duration prevails, RN-SAU-TREINO-015).
 */
export function editedMinutes(workout: Workout, edited: ReadonlyArray<WorkoutExercise>): number {
  if (workout.estimatedMinutesSource === 'manual') return workout.estimatedMinutes;
  const delta = estimateSeconds(edited) - estimateSeconds(workout.exercises);
  return Math.max(1, Math.round((workout.estimatedMinutes * 60 + delta) / 60));
}

/* --------------------------------------------------------------------------------- order, superset */

/** Blocks of the list: a superset (consecutive exercises with the same group) moves as one (RN-SAU-TREINO-013). */
export function blocksOf(exercises: ReadonlyArray<Pick<WorkoutExercise, 'supersetGroup'>>): number[][] {
  const blocks: number[][] = [];
  exercises.forEach((e, i) => {
    const last = blocks[blocks.length - 1];
    const prev = i > 0 ? exercises[i - 1] : undefined;
    if (last && e.supersetGroup != null && prev?.supersetGroup === e.supersetGroup) last.push(i);
    else blocks.push([i]);
  });
  return blocks;
}

/** "Mover para cima/baixo" (RN-SAU-TREINO-012): the exercise, or its whole superset, swaps with the next block. */
export function moveExercise<T extends Pick<WorkoutExercise, 'supersetGroup'>>(exercises: ReadonlyArray<T>, index: number, direction: -1 | 1): T[] {
  const blocks = blocksOf(exercises);
  const b = blocks.findIndex((block) => block.includes(index));
  const target = b + direction;
  if (b < 0 || target < 0 || target >= blocks.length) return [...exercises];
  const order = [...blocks];
  [order[b], order[target]] = [order[target]!, order[b]!];
  return order.flat().map((i) => exercises[i]!);
}

/** Drag and drop (RF-SAU-TREINO-012 C01, C03): the exercise, or its whole superset, goes right before or after the one at `beside`. */
export function moveExerciseBeside<T extends Pick<WorkoutExercise, 'supersetGroup'>>(exercises: ReadonlyArray<T>, from: number, beside: number, side: 'before' | 'after'): T[] {
  const blocks = blocksOf(exercises);
  const moved = blocks.find((block) => block.includes(from));
  const target = blocks.find((block) => block.includes(beside));
  if (!moved || !target || moved === target) return [...exercises];
  const order = blocks.filter((block) => block !== moved);
  order.splice(order.indexOf(target) + (side === 'after' ? 1 : 0), 0, moved);
  return order.flat().map((i) => exercises[i]!);
}

const nextGroup = (exercises: ReadonlyArray<Pick<WorkoutExercise, 'supersetGroup'>>): number => Math.max(0, ...exercises.map((e) => e.supersetGroup ?? 0)) + 1;

/** Exercises of a superset, at most (RN-SAU-TREINO-013). */
export const SUPERSET_MAX = 4;

/** Links the exercise at `index` with its neighbour `withIndex` (above or below) in a superset of up to 4. */
export function makeSuperset<T extends Pick<WorkoutExercise, 'supersetGroup'>>(exercises: ReadonlyArray<T>, index: number, withIndex: number): T[] {
  if (Math.abs(index - withIndex) !== 1 || !exercises[index] || !exercises[withIndex]) return [...exercises];
  const group = exercises[index]!.supersetGroup ?? exercises[withIndex]!.supersetGroup ?? nextGroup(exercises);
  const members = exercises.filter((e, i) => i === index || i === withIndex || (e.supersetGroup != null && (e.supersetGroup === exercises[index]!.supersetGroup || e.supersetGroup === exercises[withIndex]!.supersetGroup)));
  if (members.length > SUPERSET_MAX) return [...exercises];
  const old = new Set([exercises[index]!.supersetGroup, exercises[withIndex]!.supersetGroup].filter((g) => g != null));
  return exercises.map((e, i) => (i === index || i === withIndex || (e.supersetGroup != null && old.has(e.supersetGroup)) ? { ...e, supersetGroup: group } : e));
}

/** "Desfazer superset": the exercises become independent, in the same order. */
export function undoSuperset<T extends Pick<WorkoutExercise, 'supersetGroup'>>(exercises: ReadonlyArray<T>, group: number): T[] {
  return exercises.map((e) => (e.supersetGroup === group ? { ...e, supersetGroup: null } : e));
}

/** Rest at the end of a superset round: the sum of the rests of its exercises (RN-SAU-TREINO-013). */
export const supersetRestSeconds = (members: ReadonlyArray<Pick<WorkoutExercise, 'restSeconds'>>): number => members.reduce((s, e) => s + e.restSeconds, 0);

/** Removes one exercise; a superset left with one exercise stops being a superset. */
export function removeExercise<T extends Pick<WorkoutExercise, 'supersetGroup'>>(exercises: ReadonlyArray<T>, index: number): T[] {
  const group = exercises[index]?.supersetGroup;
  const rest = exercises.filter((_, i) => i !== index);
  if (group == null) return rest;
  return rest.filter((e) => e.supersetGroup === group).length < 2 ? undoSuperset(rest, group) : rest;
}

/* ------------------------------------------------------------------------------------ add, swap */

/** Exercises added from the library: the default sets and the default rest, at the end (RF-SAU-EXERCICIO-001, C05). */
export function newWorkoutExercise(exercise: ExerciseSummary): WorkoutExercise {
  return {
    exerciseId: exercise.exerciseId,
    exerciseName: exercise.name,
    logType: exercise.logType,
    ...(exercise.timerMode ? { timerMode: exercise.timerMode } : {}),
    equipment: exercise.equipment,
    sets: defaultSets(exercise),
    restSeconds: DEFAULT_REST_SECONDS,
  };
}

/**
 * Swap (RN-SAU-TREINO-014): the new exercise keeps the number of sets and the rep or duration targets, when it is done
 * the same way (`setsInPlace`); the target load stays only when the equipment is the same.
 */
export function swapExercise(current: WorkoutExercise, replacement: ExerciseSummary): WorkoutExercise {
  const sameEquipment = current.equipment === replacement.equipment;
  const { timerMode: _mode, ...kept } = current;
  return {
    ...kept,
    exerciseId: replacement.exerciseId,
    exerciseName: replacement.name,
    logType: replacement.logType,
    ...(replacement.timerMode ? { timerMode: replacement.timerMode } : {}),
    equipment: replacement.equipment,
    sets: setsInPlace(replacement, current.sets).map((s) => (sameEquipment ? s : withLoad(s, undefined))),
  };
}

/** The input of CMD-UpdateWorkout from a workout as shown (the manual duration is kept). */
export function workoutInput(workout: Pick<Workout, 'name' | 'estimatedMinutes' | 'estimatedMinutesSource'>, exercises: ReadonlyArray<WorkoutExercise>): WorkoutInput {
  return {
    name: workout.name,
    ...(workout.estimatedMinutesSource === 'manual' ? { estimatedMinutes: workout.estimatedMinutes } : {}),
    exercises: exercises.map((e): WorkoutExerciseInput => ({
      exerciseId: e.exerciseId,
      sets: e.sets,
      restSeconds: e.restSeconds,
      ...(e.supersetGroup != null ? { supersetGroup: e.supersetGroup } : {}),
      ...(e.note ? { note: e.note } : {}),
    })),
  };
}

/** A copy for a dependent goes with blank loads, for the guardian to adjust (RN-SAU-TREINO-016). */
export const blankLoads = (exercises: ReadonlyArray<WorkoutExercise>): WorkoutExercise[] => exercises.map((e) => ({ ...e, sets: e.sets.map((s) => withLoad(s, undefined)) }));

/** Primary and secondary muscles of a workout (the primary win). */
export function workoutMuscles(exercises: ReadonlyArray<{ readonly exerciseId: string }>, lookup: (exerciseId: string) => ExerciseSummary | undefined): { primary: Muscle[]; secondary: Muscle[] } {
  const primary = new Set<Muscle>();
  const secondary = new Set<Muscle>();
  for (const e of exercises) {
    const x = lookup(e.exerciseId);
    x?.primaryMuscles.forEach((m) => primary.add(m));
    x?.secondaryMuscles?.forEach((m) => secondary.add(m));
  }
  return { primary: [...primary], secondary: [...secondary].filter((m) => !primary.has(m)) };
}

/** A muscle group of a workout summary: a catalog muscle, or `legs` for quadríceps, posteriores de coxa and panturrilhas. */
export type MuscleGroup = Muscle | 'legs';

const LEG_MUSCLES: ReadonlySet<Muscle> = new Set<Muscle>(['quadriceps', 'hamstrings', 'calves']);
const groupOf = (m: Muscle): MuscleGroup => (LEG_MUSCLES.has(m) ? 'legs' : m);

/**
 * Muscle summary of a workout ("Pernas e glúteos", RF-SAU-TREINO-002, owner decision 1 of round r11): in each exercise a
 * group scores 2 when primary and 1 when only secondary; quadríceps, posteriores de coxa and panturrilhas count as
 * "Pernas". The groups with 4 points or more enter, primary groups first in the order of the exercises (then the others by points), at most three. When fewer
 * than two groups reach 4 points, the primary groups in the order of the exercises, at most three.
 */
export function workoutMuscleGroups(exercises: ReadonlyArray<{ readonly exerciseId: string }>, lookup: (exerciseId: string) => ExerciseSummary | undefined): MuscleGroup[] {
  const points = new Map<MuscleGroup, number>();
  const primary = new Set<MuscleGroup>();
  const order: MuscleGroup[] = [];
  for (const e of exercises) {
    const x = lookup(e.exerciseId);
    if (!x) continue;
    const prim = new Set(x.primaryMuscles.map(groupOf));
    const sec = new Set((x.secondaryMuscles ?? []).map(groupOf).filter((g) => !prim.has(g)));
    for (const g of prim) {
      points.set(g, (points.get(g) ?? 0) + 2);
      primary.add(g);
      if (!order.includes(g)) order.push(g);
    }
    for (const g of sec) points.set(g, (points.get(g) ?? 0) + 1);
  }
  const strong = [...points].filter(([, p]) => p >= 4).map(([g]) => g);
  if (strong.length < 2) return order.slice(0, 3);
  const rank = (g: MuscleGroup) => [primary.has(g) ? 0 : 1, order.includes(g) ? order.indexOf(g) : -(points.get(g) ?? 0)];
  return strong
    .sort((a, b) => {
      const x = rank(a);
      const y = rank(b);
      for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
      return 0;
    })
    .slice(0, 3);
}

/* -------------------------------------------------------------------------------- plan: structure */

export interface CycleCount {
  readonly days: number;
  readonly workouts: number;
  readonly rests: number;
}

export function cycleCount(cycle: ReadonlyArray<{ readonly workoutId: string | null }>): CycleCount {
  const workouts = cycle.filter((p) => p.workoutId).length;
  return { days: cycle.length, workouts, rests: cycle.length - workouts };
}

/**
 * Next position of a cycle (RN-SAU-TREINO-010): the first workout position after the last one done, wrapping to the
 * start; with no session, the first workout. Rests on the way are "Folga sugerida" (counted in `restsBefore`). Time
 * passed never skips positions. Positions are 0-based.
 */
export function nextInCycle(cycle: ReadonlyArray<{ readonly workoutId: string | null }>, lastDone: number | null): { readonly position: number; readonly restsBefore: number } | null {
  if (!cycle.some((p) => p.workoutId)) return null;
  const start = lastDone === null ? 0 : lastDone + 1;
  let rests = 0;
  for (let k = 0; k < cycle.length; k++) {
    const i = (start + k) % cycle.length;
    if (cycle[i]!.workoutId) return { position: i, restsBefore: lastDone === null ? 0 : rests };
    rests++;
  }
  return null;
}

/** Moves a cycle position (drag): the positions are renumbered in the new order (RF-SAU-TREINO-010, C07). */
export function moveCyclePosition<T>(cycle: ReadonlyArray<T>, from: number, to: number): T[] {
  const list = [...cycle];
  const [item] = list.splice(from, 1);
  if (item === undefined) return [...cycle];
  list.splice(Math.max(0, Math.min(to, list.length)), 0, item);
  return list;
}

/* --------------------------------------------------------------------------------- plan: weekly */

export const WEEKDAYS: ReadonlyArray<Weekday> = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** Weekday of a local date (YYYY-MM-DD). */
export function weekdayOf(isoDate: string): Weekday {
  const d = new Date(`${isoDate.slice(0, 10)}T12:00:00Z`).getUTCDay();
  return WEEKDAYS[(d + 6) % 7]!;
}

/** The seven days of a weekly plan, in order, a missing day being a rest (RN-SAU-TREINO-005). */
export const weekOf = (days: ReadonlyArray<PlanDay> | undefined): PlanDay[] => WEEKDAYS.map((weekday) => days?.find((d) => d.weekday === weekday) ?? { weekday, workoutId: null });

/**
 * Next workout of a weekly plan from now (RN-SAU-TREINO-005): today if its time is still ahead (or there is no time),
 * otherwise the next day with a workout. `inDays` is 0 for today, 1 for tomorrow.
 */
export function nextInWeek(days: ReadonlyArray<PlanDay>, today: string, nowMinutes: number): { readonly day: PlanDay; readonly inDays: number } | null {
  const week = weekOf(days);
  const start = WEEKDAYS.indexOf(weekdayOf(today));
  for (let k = 0; k < 8; k++) {
    const day = week[(start + k) % 7]!;
    if (!day.workoutId) continue;
    if (k === 0 && day.time) {
      const [h, m] = day.time.split(':').map(Number);
      if ((h ?? 0) * 60 + (m ?? 0) <= nowMinutes) continue;
    }
    return { day, inDays: k };
  }
  return null;
}

/** Whole days between two dates (YYYY-MM-DD or ISO), ignoring the time. */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from.slice(0, 10)}T12:00:00Z`);
  const b = Date.parse(`${to.slice(0, 10)}T12:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

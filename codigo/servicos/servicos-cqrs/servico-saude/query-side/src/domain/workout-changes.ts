// What a saved session can still take to its workout (RN-SAU-EXECUCAO-018): the lines the summary shows under
// "Atualizar o treino com essas mudanças" and whether today's loads differ. The command side applies them.
import type { Session, SessionExercise, Workout, WorkoutExercise } from './model.ts';

export interface WorkoutChanges {
  readonly swaps: ReadonlyArray<{ readonly from: string; readonly to: string }>;
  readonly rests: ReadonlyArray<{ readonly exerciseName: string; readonly restSeconds: number }>;
  /** Exercise names of each superset, when the grouping of the day is not the one of the workout. */
  readonly supersets: ReadonlyArray<ReadonlyArray<string>>;
  /** Changes without a line of their own: exercise added, removed or moved, sets added or removed, superset undone. */
  readonly other: boolean;
  readonly loadsDiffer: boolean;
}

/** Name of an exercise, with the one kept by the session for a custom exercise. */
export type NameOf = (exerciseId: string, snapshot?: string) => string;

interface Pair {
  readonly own: WorkoutExercise | null;
  readonly today: SessionExercise;
}

/**
 * Exercise of the workout behind each exercise of the session: `replacesExerciseId` says it (DIV-166); without it, it
 * follows from the order: between two exercises that are in both, the missing ones were swapped by the new ones (DEC-566, the
 * same reading of `keptBySkipped` in the command side).
 */
const pairsOf = (session: Session, workout: Workout): { pairs: Pair[]; removed: boolean } => {
  const missing = new Set(workout.exercises);
  const own = new Map<SessionExercise, WorkoutExercise>();
  const fresh = new Map<WorkoutExercise | null, SessionExercise[]>([[null, []]]);
  let anchor: WorkoutExercise | null = null;
  for (const e of session.exercises) {
    const said = e.replacesExerciseId;
    const same = [...missing].find((w) => w.exerciseId === (said === undefined ? e.exerciseId : said));
    if (same) {
      missing.delete(same);
      own.set(e, same);
      fresh.set(same, []);
      anchor = same;
    } else if (said !== null) fresh.get(anchor)!.push(e);
  }
  for (const [from, added] of fresh) {
    const gap: WorkoutExercise[] = [];
    for (const w of workout.exercises.slice(from ? workout.exercises.indexOf(from) + 1 : 0)) {
      if (!missing.has(w)) break;
      gap.push(w);
    }
    // Fewer missing than new ones: a skipped exercise gives its place back first.
    const order = gap.length < added.length ? [...added].sort((a, b) => Number(!!b.skipped) - Number(!!a.skipped)) : added;
    for (const [i, w] of gap.entries()) {
      const taker = order[i];
      if (!taker) break;
      own.set(taker, w);
      missing.delete(w);
    }
  }
  return { pairs: session.exercises.map((today) => ({ own: own.get(today) ?? null, today })), removed: missing.size > 0 };
};

/** Indexes of the exercises of each superset, in order. */
const groupsOf = (groups: ReadonlyArray<number | null>): number[][] => {
  const byGroup = new Map<number, number[]>();
  for (const [i, g] of groups.entries()) if (g !== null) byGroup.set(g, [...(byGroup.get(g) ?? []), i]);
  return [...byGroup.values()].filter((members) => members.length > 1);
};

/** Changes of the day against the workout; null when there is nothing to take. */
export const workoutChanges = (session: Session, workout: Workout, nameOf: NameOf): WorkoutChanges | null => {
  const { pairs, removed } = pairsOf(session, workout);
  // Skipping is only for today: a skipped exercise added or swapped today does not enter the workout (DEC-566).
  const entering = pairs.filter(({ own, today }) => !today.skipped || own);
  const nameInWorkout = ({ own, today }: Pair) => (today.skipped && own ? nameOf(own.exerciseId) : nameOf(today.exerciseId, today.exerciseName));
  const swaps = entering
    .filter(({ own, today }) => own && !today.skipped && own.exerciseId !== today.exerciseId)
    .map(({ own, today }) => ({ from: nameOf(own!.exerciseId), to: nameOf(today.exerciseId, today.exerciseName) }));
  const same = entering.filter(({ own, today }) => own?.exerciseId === today.exerciseId);
  const rests = same
    .filter(({ own, today }) => own!.restSeconds !== today.restSeconds)
    .map(({ today }) => ({ exerciseName: nameOf(today.exerciseId, today.exerciseName), restSeconds: today.restSeconds }));

  const before = groupsOf(workout.exercises.map((e) => e.supersetGroup)).map((members) => members.map((i) => workout.exercises[i]!));
  const now = groupsOf(entering.map(({ today }) => today.supersetGroup)).map((members) => members.map((i) => entering[i]!));
  const regrouped = before.length !== now.length || now.some((members, g) => members.length !== before[g]!.length || members.some(({ own }, i) => own !== before[g]![i]));

  const positions = entering.flatMap(({ own }) => (own ? [workout.exercises.indexOf(own)] : []));
  const other =
    removed ||
    entering.some(({ own }) => !own) ||
    positions.some((p, i) => i > 0 && p < positions[i - 1]!) ||
    // A skipped exercise sent by the phones brings only the sets done, so fewer sets there are not a change.
    same.some(({ own, today }) => (today.skipped ? today.sets.length > own!.sets.length : today.sets.length !== own!.sets.length)) ||
    (regrouped && now.length === 0);
  const loadsDiffer = session.exercises.some((e) => {
    const target = workout.exercises.find((w) => w.exerciseId === e.exerciseId);
    return e.sets.some((s) => s.completedAt !== undefined && s.loadKg !== undefined && s.loadKg !== target?.sets[s.setIndex]?.loadKg);
  });
  if (swaps.length === 0 && rests.length === 0 && !regrouped && !other && !loadsDiffer) return null;
  return { swaps, rests, supersets: regrouped ? now.map((members) => members.map(nameInWorkout)) : [], other, loadsDiffer };
};

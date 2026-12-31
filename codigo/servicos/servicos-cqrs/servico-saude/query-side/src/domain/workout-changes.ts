// What a saved session can still take to its workout (RN-SAU-EXECUCAO-018): the lines the summary shows under
// "Atualizar o treino com essas mudanças" and whether today's loads differ. The command side applies them.
import type { Session, SessionExercise, Workout, WorkoutExercise } from './model.ts';

export interface WorkoutChanges {
  readonly swaps: ReadonlyArray<{ readonly from: string; readonly to: string }>;
  readonly rests: ReadonlyArray<{ readonly exerciseName: string; readonly restSeconds: number }>;
  /** Exercise names of each superset made today; one the workout already has is not a change. */
  readonly supersets: ReadonlyArray<ReadonlyArray<string>>;
  /** Exercises added today, in order (SAU-P-43, SAU-P-44). */
  readonly added: ReadonlyArray<string>;
  /** Sets the exercise goes to the workout with, when they are not as many as there. */
  readonly setCounts: ReadonlyArray<{ readonly exerciseName: string; readonly setCount: number }>;
  /** Exercise names of each superset of the workout undone today. */
  readonly supersetsUndone: ReadonlyArray<ReadonlyArray<string>>;
  /** The exercises of the workout are in another order. */
  readonly reordered: boolean;
  /**
   * There is a change besides `swaps`, `rests` and `supersets`: the ones listed in the fields above, or an exercise the
   * session no longer has. Apps from before those fields only know this one.
   */
  readonly other: boolean;
  readonly loadsDiffer: boolean;
}

/** Name of an exercise, with the one kept by the session for a custom exercise. */
export type NameOf = (exerciseId: string, snapshot?: string) => string;

interface Pair {
  readonly own: WorkoutExercise | null;
  readonly today: SessionExercise;
}

/** Exercise of the workout an exercise of the session stands for: itself, the one it replaced, or null when added today. */
const placeOf = (e: SessionExercise): string | null => (e.replacesExerciseId === undefined ? e.exerciseId : e.replacesExerciseId);

/**
 * Exercises swapped after some of their sets (`replaced`), by the one that took their place: the next with the same
 * place in the workout, or the next one at all when both were added today. One that nobody took is not here, so the
 * workout does not lose it.
 */
const replacedBy = (exercises: ReadonlyArray<SessionExercise>): ReadonlyMap<SessionExercise, SessionExercise[]> => {
  const byTaker = new Map<SessionExercise, SessionExercise[]>();
  exercises.forEach((e, i) => {
    if (!e.replaced) return;
    const later = exercises.slice(i + 1).filter((x) => !x.replaced);
    const taker = placeOf(e) === null ? later.slice(0, 1).find((x) => placeOf(x) === null) : later.find((x) => placeOf(x) === placeOf(e));
    if (taker) byTaker.set(taker, [...(byTaker.get(taker) ?? []), e]);
  });
  return byTaker;
};

/**
 * Exercise of the workout behind each exercise of the session: `replacesExerciseId` says it (DIV-166); without it, it
 * follows from the order: between two exercises that are in both, the missing ones were swapped by the new ones (DEC-566, the
 * same reading of `keptBySkipped` in the command side).
 */
const pairsOf = (exercises: ReadonlyArray<SessionExercise>, workout: Workout): { pairs: Pair[]; removed: boolean } => {
  const missing = new Set(workout.exercises);
  const own = new Map<SessionExercise, WorkoutExercise>();
  const fresh = new Map<WorkoutExercise | null, SessionExercise[]>([[null, []]]);
  let anchor: WorkoutExercise | null = null;
  for (const e of exercises) {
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
  return { pairs: exercises.map((today) => ({ own: own.get(today) ?? null, today })), removed: missing.size > 0 };
};

/** Indexes of the exercises of each superset, in order. */
const groupsOf = (groups: ReadonlyArray<number | null>): number[][] => {
  const byGroup = new Map<number, number[]>();
  for (const [i, g] of groups.entries()) if (g !== null) byGroup.set(g, [...(byGroup.get(g) ?? []), i]);
  return [...byGroup.values()].filter((members) => members.length > 1);
};

/** Changes of the day against the workout; null when there is nothing to take. */
export const workoutChanges = (session: Session, workout: Workout, nameOf: NameOf): WorkoutChanges | null => {
  // The one that took the place of another halfway stands for both, and brings only the sets that were left.
  const replaced = replacedBy(session.exercises);
  const left = new Set([...replaced.values()].flat());
  const { pairs, removed } = pairsOf(session.exercises.filter((e) => !left.has(e)), workout);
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
  // The order inside a superset is not another superset: `reordered` says it.
  const inBoth = (a: ReadonlyArray<WorkoutExercise | null>, b: ReadonlyArray<WorkoutExercise | null>) => a.length === b.length && a.every((x) => x !== null && b.includes(x));
  const made = now.filter((members) => !before.some((of) => inBoth(members.map(({ own }) => own), of)));
  // Undone: no two of its exercises are together today. What only grew or shrank is a superset made today.
  const undone = before.filter((of) => !now.some((members) => members.filter(({ own }) => own !== null && of.includes(own)).length > 1));
  const nameOfPlace = (w: WorkoutExercise) => {
    const today = entering.find(({ own }) => own === w);
    return today ? nameInWorkout(today) : nameOf(w.exerciseId);
  };

  const positions = entering.flatMap(({ own }) => (own ? [workout.exercises.indexOf(own)] : []));
  // One left without any set does not enter the workout, so it has no line; `other` still says there is a change.
  const added = entering.filter(({ own, today }) => !own && today.sets.length > 0).map(nameInWorkout);
  const reordered = positions.some((p, i) => i > 0 && p < positions[i - 1]!);
  const setCounts = entering
    // A skipped exercise sent by the phones brings only the sets done, so fewer sets there are not a change. With one still
    // to do, as the web sends it, the list is whole and fewer sets are a change too (DIV-2660). Swapped and skipped, it
    // gives the place back as it was.
    .filter(({ own, today }) => {
      if (!own || replaced.has(today)) return false;
      if (today.skipped) {
        const whole = today.sets.some((s) => s.completedAt === undefined);
        return own.exerciseId === today.exerciseId && (whole ? today.sets.length !== own.sets.length : today.sets.length > own.sets.length);
      }
      return today.sets.length > 0 && today.sets.length !== own.sets.length;
    })
    .map((pair) => ({ exerciseName: nameInWorkout(pair), setCount: pair.today.sets.length }));
  const other = removed || entering.some(({ own, today }) => !own || (!today.skipped && today.sets.length === 0)) || reordered || setCounts.length > 0 || undone.length > 0;
  const loadsDiffer = session.exercises.some((e) => {
    const target = workout.exercises.find((w) => w.exerciseId === e.exerciseId);
    return e.sets.some((s) => s.completedAt !== undefined && s.loadKg !== undefined && s.loadKg !== target?.sets[s.setIndex]?.loadKg);
  });
  if (swaps.length === 0 && rests.length === 0 && made.length === 0 && !other && !loadsDiffer) return null;
  return {
    swaps,
    rests,
    supersets: made.map((members) => members.map(nameInWorkout)),
    added,
    setCounts,
    supersetsUndone: undone.map((of) => of.map(nameOfPlace)),
    reordered,
    other,
    loadsDiffer,
  };
};

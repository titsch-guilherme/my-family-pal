// What was trained without connection, added to what the service has when another tab or device changed the same workout
// meanwhile (DIV-2789, RF-SAU-EXECUCAO-009 C02). A set done is known by when it was done: correcting it keeps that time.

import { isDone, setValues, type ActiveSession, type SessionExercise, type SessionSet } from './session.ts';

/** The states this page had since the service last answered: the one it answered with first, then each later one. */
export type Trail = readonly [ActiveSession, ...ActiveSession[]];

const doneAt = (x: SessionSet): number | null => (x.completedAt ? Date.parse(x.completedAt) : null);
const values = (x: SessionSet): string => {
  const v = setValues(x);
  return [v.reps, v.loadKg, v.durationSeconds, v.distanceMeters].join('|');
};
const content = (s: ActiveSession): string =>
  JSON.stringify([s.note ?? '', s.exercises.map((e) => [e.exerciseId, e.note ?? '', !!e.skipped, e.restSeconds, e.supersetGroup ?? null, e.sets.map((x) => [values(x), doneAt(x)])])]);

/** Same sets, exercises and notes: what is only of the device (exercise on screen, rest) does not count. */
export const sameContent = (a: ActiveSession, b: ActiveSession): boolean => content(a) === content(b);

const findDone = (e: SessionExercise | undefined, at: number | null): number => (at === null || !e ? -1 : e.sets.findIndex((x) => doneAt(x) === at));

/** The same exercise in the other session: at the same place, or wherever it went. */
function placeOf(exercises: ReadonlyArray<SessionExercise>, exerciseId: string, index: number): number {
  return exercises[index]?.exerciseId === exerciseId ? index : exercises.findIndex((e) => e.exerciseId === exerciseId);
}

/** `mine` over `base`, for one exercise: sets done since go to a set still to do, or to the end; a correction goes only where nobody changed the set. */
function addDone(base: SessionExercise | undefined, mine: SessionExercise, theirs: SessionExercise, known: ReadonlySet<number>): SessionExercise {
  const sets = [...theirs.sets];
  mine.sets.forEach((x, i) => {
    const at = doneAt(x);
    if (at === null) return;
    const before = base?.sets[findDone(base, at)];
    if (before) {
      const there = findDone(theirs, at);
      if (there >= 0 && values(x) !== values(before) && values(sets[there]!) === values(before)) sets[there] = x;
      return;
    }
    if (known.has(at)) return;
    const free = sets[i] && !isDone(sets[i]!) ? i : sets.findIndex((y) => !isDone(y));
    if (free >= 0) sets[free] = x;
    else sets.push(x);
  });
  return { ...theirs, sets };
}

/**
 * The session to send: `mine` whole when nobody else changed the workout (the service has one of the states of this page,
 * as after an answer that was lost), or what the service has plus the sets done here. Only the sets: another change made
 * without connection (notes, rest, sets to do, order) gives way to what the other device left.
 */
export function addOffline(mine: ActiveSession, trail: Trail, theirs: ActiveSession): ActiveSession {
  const [base] = trail;
  if (theirs.revision <= base.revision || sameContent(mine, theirs) || trail.some((s) => sameContent(s, theirs))) return { ...mine, revision: theirs.revision };
  const known = new Set(theirs.exercises.flatMap((e) => e.sets.map(doneAt)).filter((at) => at !== null));
  const exercises = [...theirs.exercises];
  mine.exercises.forEach((e, i) => {
    const b = base.exercises[placeOf(base.exercises, e.exerciseId, i)];
    const there = placeOf(exercises, e.exerciseId, i);
    if (there >= 0) {
      exercises[there] = addDone(b, e, exercises[there]!, known);
      return;
    }
    // The other device took the exercise out: only the sets done here come back with it.
    const done = e.sets.filter((x) => isDone(x) && findDone(b, doneAt(x)) < 0 && !known.has(doneAt(x)!));
    if (done.length > 0) exercises.push({ ...e, sets: done, supersetGroup: null });
  });
  return { ...mine, ...(theirs.note !== undefined ? { note: theirs.note } : {}), exercises, revision: theirs.revision };
}

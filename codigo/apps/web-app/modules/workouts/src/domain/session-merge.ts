// The session of this page joined with the one the service has, when another tab or device changed the same workout
// meanwhile (DIV-2789, DEC-2800, RF-SAU-EXECUCAO-009 C02). A set done is known by when it was done: correcting it keeps
// that time. Anything else is taken from here only where the other device left it as this page knew it.

import { isDone, setValues, type ActiveSession, type SessionExercise, type SessionSet } from './session.ts';

/** The states this page had since the service last answered: the one it answered with first, then each later one. Any of them may have got there. */
export type Trail = readonly [ActiveSession, ...ActiveSession[]];

const doneAt = (x: SessionSet): number | null => (x.completedAt ? Date.parse(x.completedAt) : null);
const values = (x: SessionSet): string => {
  const v = setValues(x);
  return [v.reps, v.loadKg, v.durationSeconds, v.distanceMeters].join('|');
};
const ids = (s: ActiveSession): string => s.exercises.map((e) => e.exerciseId).join('|');
const groups = (s: ActiveSession): string => JSON.stringify(s.exercises.map((e) => [e.exerciseId, e.supersetGroup ?? null]));
const pause = (s: ActiveSession): string => `${s.pausedSeconds ?? 0}|${s.pausedAt ? Date.parse(s.pausedAt) : ''}`;
const content = (s: ActiveSession): string =>
  JSON.stringify([s.note ?? '', pause(s), groups(s), s.exercises.map((e) => [e.note ?? '', !!e.skipped, !!e.replaced, e.restSeconds, e.sets.map((x) => [values(x), doneAt(x)])])]);

/** Same sets, exercises, notes and pause: what is only of the device (exercise on screen, rest) does not count. */
export const sameContent = (a: ActiveSession, b: ActiveSession): boolean => content(a) === content(b);

const findDone = (e: Pick<SessionExercise, 'sets'> | undefined, at: number | null): number => (at === null || !e ? -1 : e.sets.findIndex((x) => doneAt(x) === at));

/** The same exercise in another list: at the same place, or wherever it went. */
function placeOf(exercises: ReadonlyArray<Pick<SessionExercise, 'exerciseId'>>, exerciseId: string, index: number): number {
  return exercises[index]?.exerciseId === exerciseId ? index : exercises.findIndex((e) => e.exerciseId === exerciseId);
}

/** The values this page knew for the set done at `at`; empty when it was not done in any of these states. */
const knownValues = (states: ReadonlyArray<SessionExercise>, at: number): string[] => states.flatMap((e) => e.sets.filter((x) => doneAt(x) === at).map(values));

/** The sets of one exercise. `states`: the exercise in each state of the trail. */
function joinSets(states: ReadonlyArray<SessionExercise>, mine: SessionExercise, theirs: SessionExercise, known: ReadonlySet<number>): SessionSet[] {
  const base = states[0];
  const sameRows = states.some((e) => e.sets.length === theirs.sets.length);
  // A set still to do keeps what was changed here (its load, its target) where the other device left it alone.
  const sets = theirs.sets.map((x, i) => (!isDone(x) && mine.sets[i] && !isDone(mine.sets[i]!) && states.some((e) => e.sets[i] && !isDone(e.sets[i]!) && values(e.sets[i]!) === values(x)) ? mine.sets[i]! : x));
  mine.sets.forEach((x, i) => {
    const at = doneAt(x);
    if (at === null) return;
    const there = findDone({ sets }, at);
    if (there >= 0) {
      // Corrected there, it stays; corrected here alone, it goes, also when only the answer of the set was lost.
      if (knownValues(states, at).includes(values(sets[there]!))) sets[there] = x;
      return;
    }
    // Already somewhere else, or taken out there.
    if (known.has(at) || findDone(base, at) >= 0) return;
    const free = sets[i] && !isDone(sets[i]!) ? i : sets.findIndex((y) => !isDone(y));
    if (free >= 0) sets[free] = x;
    else sets.push(x);
  });
  // Sets to do added or taken out here: one done is never taken out of a session.
  const rows = sameRows ? mine.sets.length : sets.length + Math.max(0, mine.sets.length - (base?.sets.length ?? 0));
  const toDo = mine.sets.filter((x) => !isDone(x)).at(-1);
  while (sets.length < rows && toDo) sets.push(toDo);
  for (let i = sets.length - 1; sameRows && sets.length > rows && i >= 0; i -= 1) if (!isDone(sets[i]!)) sets.splice(i, 1);
  return sets;
}

/** One exercise both have: what changed here goes where the other device left it as it was. */
function joinExercise(states: ReadonlyArray<SessionExercise>, mine: SessionExercise, theirs: SessionExercise, known: ReadonlySet<number>): SessionExercise {
  const from = (same: (e: SessionExercise) => boolean): SessionExercise => (states.some(same) ? mine : theirs);
  const { note } = from((e) => (e.note ?? '') === (theirs.note ?? ''));
  const { skipped } = from((e) => !!e.skipped === !!theirs.skipped);
  const { replaced } = from((e) => !!e.replaced === !!theirs.replaced);
  const { restSeconds } = from((e) => e.restSeconds === theirs.restSeconds);
  const { note: _n, skipped: _s, replaced: _r, ...rest } = mine;
  return { ...rest, restSeconds, sets: joinSets(states, mine, theirs, known), ...(note !== undefined ? { note } : {}), ...(skipped ? { skipped } : {}), ...(replaced ? { replaced } : {}) };
}

/** The exercise on screen, the rest and the clock of a set follow their exercise; the clock of a set done there meanwhile goes to the next one to do. */
function onDevice(mine: ActiveSession, exercises: SessionExercise[]): { current?: number; rest?: NonNullable<ActiveSession['rest']> | null; timer?: NonNullable<ActiveSession['timer']> | null } {
  const moved = (i: number): number => placeOf(exercises, mine.exercises[i]?.exerciseId ?? '', i);
  const out: ReturnType<typeof onDevice> = {};
  if (mine.current !== undefined && moved(mine.current) >= 0) out.current = moved(mine.current);
  if (mine.rest !== undefined) out.rest = mine.rest?.exercise !== undefined && moved(mine.rest.exercise) >= 0 ? { ...mine.rest, exercise: moved(mine.rest.exercise) } : mine.rest;
  if (mine.timer !== undefined) {
    const exercise = mine.timer ? moved(mine.timer.exercise) : -1;
    const ex = exercises[exercise];
    if (!mine.timer || !ex) out.timer = null;
    else {
      let set = ex.sets[mine.timer.set] && !isDone(ex.sets[mine.timer.set]!) ? mine.timer.set : ex.sets.findIndex((x) => !isDone(x));
      if (set < 0) {
        // Every set was done there while this one was running: it is one more.
        set = ex.sets.length;
        exercises[exercise] = { ...ex, sets: [...ex.sets, setValues(mine.exercises[mine.timer.exercise]!.sets[mine.timer.set] ?? {})] };
      }
      out.timer = { ...mine.timer, exercise, set };
    }
  }
  return out;
}

/**
 * The session to send: `mine` whole when nobody else changed the workout (the service has one of the states of this page,
 * as after an answer that was lost), or what both have. No set done is lost, nor comes back after it was taken out; where
 * both changed the same thing, what the other device left stays.
 */
export function join(mine: ActiveSession, trail: Trail, theirs: ActiveSession): ActiveSession {
  const [base] = trail;
  if (theirs.revision <= base.revision || sameContent(mine, theirs) || trail.some((s) => sameContent(s, theirs))) return { ...mine, revision: theirs.revision };
  const known = new Set(theirs.exercises.flatMap((e) => e.sets.map(doneAt)).filter((at) => at !== null));
  const statesOf = (exerciseId: string): SessionExercise[] => trail.flatMap((s) => s.exercises.filter((e) => e.exerciseId === exerciseId).slice(0, 1));
  const both = (e: SessionExercise, other: SessionExercise): SessionExercise => joinExercise(statesOf(e.exerciseId), e, other, known);
  const exercises: SessionExercise[] = [];
  if (trail.some((s) => ids(s) === ids(theirs))) {
    // The list of exercises is the one from here; one taken out here stays only with sets done there.
    mine.exercises.forEach((e, i) => {
      const there = placeOf(theirs.exercises, e.exerciseId, i);
      exercises.push(there >= 0 ? both(e, theirs.exercises[there]!) : e);
    });
    for (const e of theirs.exercises) {
      if (mine.exercises.some((m) => m.exerciseId === e.exerciseId)) continue;
      const sets = e.sets.filter((x) => isDone(x) && knownValues(statesOf(e.exerciseId), doneAt(x)!).length === 0);
      if (sets.length > 0) exercises.push({ ...e, sets, supersetGroup: null });
    }
  } else {
    exercises.push(...theirs.exercises);
    mine.exercises.forEach((e, i) => {
      const there = placeOf(theirs.exercises, e.exerciseId, i);
      if (there >= 0) {
        exercises[there] = both(e, theirs.exercises[there]!);
        return;
      }
      // Added here, it goes whole; taken out there, only the sets done here come back with it.
      const before = base.exercises.find((b) => b.exerciseId === e.exerciseId);
      const sets = before ? e.sets.filter((x) => isDone(x) && findDone(before, doneAt(x)) < 0 && !known.has(doneAt(x)!)) : e.sets;
      if (sets.length > 0) exercises.push({ ...e, sets, supersetGroup: null });
    });
  }
  const supersets = trail.some((s) => groups(s) === groups(theirs)) ? mine : theirs;
  const grouped = exercises.map((e) => ({ ...e, supersetGroup: supersets.exercises.find((x) => x.exerciseId === e.exerciseId)?.supersetGroup ?? null }));
  const { note } = trail.some((s) => (s.note ?? '') === (theirs.note ?? '')) ? mine : theirs;
  const paused = trail.some((s) => pause(s) === pause(theirs)) ? mine : theirs;
  const { note: _old, ...rest } = mine;
  const device = onDevice(mine, grouped);
  return { ...rest, ...(note !== undefined ? { note } : {}), pausedSeconds: paused.pausedSeconds ?? 0, pausedAt: paused.pausedAt ?? null, exercises: grouped, ...device, revision: theirs.revision };
}

/**
 * The workout was already saved on the other device: says if it lacks a set done here, or a correction made here. One taken
 * out there, or corrected there, is not missing.
 */
export function leftOut(mine: ActiveSession, trail: Trail, saved: ReadonlyArray<Pick<SessionExercise, 'exerciseId' | 'sets'>>): boolean {
  const there = new Map(saved.flatMap((e) => e.sets.filter(isDone).map((x) => [doneAt(x)!, values(x)] as const)));
  return mine.exercises.some((e) => {
    const states = trail.flatMap((s) => s.exercises.filter((x) => x.exerciseId === e.exerciseId).slice(0, 1));
    const before = trail[0].exercises.find((x) => x.exerciseId === e.exerciseId);
    return e.sets.filter(isDone).some((x) => {
      const at = doneAt(x)!;
      const value = there.get(at);
      return value === undefined ? findDone(before, at) < 0 : value !== values(x) && knownValues(states, at).includes(value);
    });
  });
}

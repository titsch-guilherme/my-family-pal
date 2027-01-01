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

const findDone = (sets: ReadonlyArray<SessionSet>, at: number): number => sets.findIndex((x) => doneAt(x) === at);
/** When each set done was done. */
const timesOf = (exercises: ReadonlyArray<Pick<SessionExercise, 'sets'>>): Set<number> => new Set(exercises.flatMap((e) => e.sets.map(doneAt)).filter((at) => at !== null));

/**
 * Where each exercise of `from` is in `to`, or -1. The same exercise may be there twice, and each one has its own place:
 * the one with a set done in both, then the one at the same place, then the next one in order.
 */
function placesIn(from: ReadonlyArray<SessionExercise>, to: ReadonlyArray<SessionExercise>): number[] {
  const places = from.map(() => -1);
  const pair = (same: (i: number, j: number) => boolean): void =>
    from.forEach((e, i) => {
      if (places[i]! < 0) places[i] = to.findIndex((x, j) => x.exerciseId === e.exerciseId && !places.includes(j) && same(i, j));
    });
  const times = to.map((e) => timesOf([e]));
  pair((i, j) => from[i]!.sets.some((x) => times[j]!.has(doneAt(x) ?? NaN)));
  pair((i, j) => i === j);
  pair(() => true);
  return places;
}

/** The values this page knew for the set done at `at`; empty when it was not done in any of these states. */
const knownValues = (states: ReadonlyArray<SessionExercise>, at: number): string[] => states.flatMap((e) => e.sets.filter((x) => doneAt(x) === at).map(values));

/** The sets of one exercise. `states`: the exercise in each state of the trail. `known`: the sets done there; `before`: the ones done when the service last answered. */
function joinSets(states: ReadonlyArray<SessionExercise>, mine: SessionExercise, theirs: SessionExercise, known: ReadonlySet<number>, before: ReadonlySet<number>): SessionSet[] {
  const base = states[0];
  const sameRows = states.some((e) => e.sets.length === theirs.sets.length);
  // A set still to do keeps what was changed here (its load, its target) where the other device left it alone.
  const sets = theirs.sets.map((x, i) => (!isDone(x) && mine.sets[i] && !isDone(mine.sets[i]!) && states.some((e) => e.sets[i] && !isDone(e.sets[i]!) && values(e.sets[i]!) === values(x)) ? mine.sets[i]! : x));
  mine.sets.forEach((x, i) => {
    const at = doneAt(x);
    if (at === null) return;
    const there = findDone(sets, at);
    if (there >= 0) {
      // Corrected there, it stays; corrected here alone, it goes, also when only the answer of the set was lost.
      if (knownValues(states, at).includes(values(sets[there]!))) sets[there] = x;
      return;
    }
    // Already somewhere else, or taken out there.
    if (known.has(at) || before.has(at)) return;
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
function joinExercise(states: ReadonlyArray<SessionExercise>, mine: SessionExercise, theirs: SessionExercise, known: ReadonlySet<number>, before: ReadonlySet<number>): SessionExercise {
  const from = (same: (e: SessionExercise) => boolean): SessionExercise => (states.some(same) ? mine : theirs);
  const { note } = from((e) => (e.note ?? '') === (theirs.note ?? ''));
  const { skipped } = from((e) => !!e.skipped === !!theirs.skipped);
  const { replaced } = from((e) => !!e.replaced === !!theirs.replaced);
  const { restSeconds } = from((e) => e.restSeconds === theirs.restSeconds);
  const { note: _n, skipped: _s, replaced: _r, ...rest } = mine;
  return { ...rest, restSeconds, sets: joinSets(states, mine, theirs, known, before), ...(note !== undefined ? { note } : {}), ...(skipped ? { skipped } : {}), ...(replaced ? { replaced } : {}) };
}

/** The exercise on screen, the rest and the clock of a set follow their exercise; the clock of a set done there meanwhile goes to the next one to do. */
function onDevice(mine: ActiveSession, exercises: SessionExercise[]): { current?: number; rest?: NonNullable<ActiveSession['rest']> | null; timer?: NonNullable<ActiveSession['timer']> | null } {
  const places = placesIn(mine.exercises, exercises);
  const moved = (i: number): number => places[i] ?? -1;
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
  const known = timesOf(theirs.exercises);
  const before = timesOf(base.exercises);
  const there = placesIn(mine.exercises, theirs.exercises);
  const inTrail = trail.map((s) => placesIn(mine.exercises, s.exercises));
  const statesOf = (i: number): SessionExercise[] => trail.flatMap((s, n) => s.exercises[inTrail[n]![i]!] ?? []);
  const both = (e: SessionExercise, i: number): SessionExercise => joinExercise(statesOf(i), e, theirs.exercises[there[i]!]!, known, before);
  const exercises: SessionExercise[] = [];
  if (trail.some((s) => ids(s) === ids(theirs))) {
    // The list of exercises is the one from here; one taken out here stays only with sets done there.
    exercises.push(...mine.exercises.map((e, i) => (there[i]! >= 0 ? both(e, i) : e)));
    const seen = timesOf(trail.flatMap((s) => s.exercises));
    theirs.exercises.forEach((e, j) => {
      const sets = there.includes(j) ? [] : e.sets.filter((x) => isDone(x) && !seen.has(doneAt(x)!));
      if (sets.length > 0) exercises.push({ ...e, sets, supersetGroup: null });
    });
  } else {
    exercises.push(...theirs.exercises);
    mine.exercises.forEach((e, i) => {
      if (there[i]! >= 0) {
        exercises[there[i]!] = both(e, i);
        return;
      }
      // Added here, it goes whole; taken out there, only the sets done here come back with it.
      const sets = inTrail[0]![i]! >= 0 ? e.sets.filter((x) => isDone(x) && !before.has(doneAt(x)!) && !known.has(doneAt(x)!)) : e.sets;
      if (sets.length > 0) exercises.push({ ...e, sets, supersetGroup: null });
    });
  }
  const supersets = trail.some((s) => groups(s) === groups(theirs)) ? mine : theirs;
  const inGroups = placesIn(exercises, supersets.exercises);
  const grouped = exercises.map((e, i) => ({ ...e, supersetGroup: supersets.exercises[inGroups[i]!]?.supersetGroup ?? null }));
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
  const before = timesOf(trail[0].exercises);
  const states = trail.flatMap((s) => s.exercises);
  return mine.exercises.some((e) =>
    e.sets.filter(isDone).some((x) => {
      const at = doneAt(x)!;
      const value = there.get(at);
      return value === undefined ? !before.has(at) : value !== values(x) && knownValues(states, at).includes(value);
    }),
  );
}

// Changes of the rest during the session (RN-SAU-EXECUCAO-005): ±15 s on the running rest and "Usar {tempo} sempre",
// which takes the new time to the next sets of the exercise. Pure (R2).

import { supersetOf, type ActiveSession } from './session.ts';
import { restLeftMs } from './session-pause.ts';

export const MAX_REST_SECONDS = 600;

const clamp = (seconds: number): number => Math.min(MAX_REST_SECONDS, Math.max(0, seconds));

/** ±15 s on the running (or paused) rest, between 0 and 10 minutes. */
export function adjustRest(s: ActiveSession, delta: number, now: number): ActiveSession {
  const { rest } = s;
  if (!rest) return s;
  const left = clamp(Math.ceil(restLeftMs(rest, now) / 1000) + delta);
  return {
    ...s,
    rest: {
      ...rest,
      endsAt: now + left * 1000,
      totalSeconds: Math.max(rest.totalSeconds + delta, left),
      adjustedBy: (rest.adjustedBy ?? 0) + delta,
      ...(rest.paused ? { paused: { ...rest.paused, leftMs: left * 1000 } } : {}),
    },
  };
}

/** The time "Usar {tempo} sempre" offers; null without a change, and in a superset, where the time is the group's sum. */
export function restToKeep(s: ActiveSession): { readonly exercise: number; readonly seconds: number } | null {
  const { rest } = s;
  if (!rest?.adjustedBy || rest.exercise === undefined) return null;
  const ex = s.exercises[rest.exercise];
  if (!ex || supersetOf(s, rest.exercise).length > 1) return null;
  const seconds = clamp(ex.restSeconds + rest.adjustedBy);
  return seconds === ex.restSeconds ? null : { exercise: rest.exercise, seconds };
}

/** Sets the rest of an exercise for the next sets of the session; it counts as a change of the workout. */
export const setExerciseRest = (s: ActiveSession, exercise: number, seconds: number): ActiveSession => ({
  ...s,
  exercises: s.exercises.map((e, i) => (i === exercise ? { ...e, restSeconds: clamp(seconds), restChanged: true } : e)),
});

export function keepRest(s: ActiveSession): ActiveSession {
  const keep = restToKeep(s);
  if (!keep || !s.rest) return s;
  const { adjustedBy: _used, ...rest } = s.rest;
  return { ...setExerciseRest(s, keep.exercise, keep.seconds), rest };
}

// Pause of the guided session (RF-SAU-EXECUCAO-011, RN-SAU-EXECUCAO-014): pausing the workout stops its clock and the
// rest or the clock of the set; pausing only the rest leaves the workout's clock running. Paused time is not part of the duration. Pure (R2).

import type { ActiveSession, RestState } from './session.ts';
import { holdTimer, releaseTimer } from './session-timer.ts';

/** Milliseconds paused up to `now`, the pause still running included. */
export const pausedMs = (s: Pick<ActiveSession, 'pausedSeconds' | 'pausedAt'>, now: number): number =>
  (s.pausedSeconds ?? 0) * 1000 + (s.pausedAt ? Math.max(0, now - Date.parse(s.pausedAt)) : 0);

/** Time of workout up to `now`, without the pauses: it stands still while the workout is paused. */
export const elapsedMs = (s: Pick<ActiveSession, 'startedAt' | 'pausedSeconds' | 'pausedAt'>, now: number): number =>
  Math.max(0, now - Date.parse(s.startedAt) - pausedMs(s, now));

/** Milliseconds left of the rest; a paused rest stands still. */
export const restLeftMs = (rest: RestState, now: number): number => rest.paused?.leftMs ?? Math.max(0, rest.endsAt - now);

const hold = (rest: RestState, by: 'rest' | 'workout', now: number): RestState =>
  rest.paused || rest.endsAt <= now ? rest : { ...rest, paused: { leftMs: rest.endsAt - now, by } };

const release = (rest: RestState, now: number): RestState => {
  if (!rest.paused) return rest;
  const { paused, ...running } = rest;
  return { ...running, endsAt: now + paused.leftMs };
};

export function pauseWorkout(s: ActiveSession, now: number): ActiveSession {
  if (s.pausedAt) return s;
  return { ...s, pausedAt: new Date(now).toISOString(), rest: s.rest ? hold(s.rest, 'workout', now) : (s.rest ?? null), ...(s.timer ? { timer: holdTimer(s.timer, 'workout', now) } : {}) };
}

/** Resumes the workout; a rest or a clock of a set the person had paused by itself stays paused. */
export function resumeWorkout(s: ActiveSession, now: number): ActiveSession {
  if (!s.pausedAt) return s;
  return {
    ...s,
    pausedSeconds: Math.round(pausedMs(s, now) / 1000),
    pausedAt: null,
    rest: s.rest?.paused?.by === 'workout' ? release(s.rest, now) : (s.rest ?? null),
    ...(s.timer?.paused?.by === 'workout' ? { timer: releaseTimer(s.timer, now) } : {}),
  };
}

/** "Pausar" and "Retomar" of the rest panel. With the workout paused, resuming the rest resumes the workout. */
export function toggleRest(s: ActiveSession, now: number): ActiveSession {
  if (!s.rest) return s;
  if (!s.rest.paused) return { ...s, rest: hold(s.rest, 'rest', now) };
  const running = resumeWorkout(s, now);
  return { ...running, rest: release(running.rest!, now) };
}

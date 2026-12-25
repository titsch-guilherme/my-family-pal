// The clock of a set done by time (RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017): a countdown (get ready, the target down to
// zero and, one side at a time, the change of side and the other side) or a stopwatch. Everything comes from the time each
// step started, never from the screen, so a page closed or in the background finds the clock where it should be
// (RN-SAU-EXECUCAO-010). Pure (R2).

import { isPerSide } from './exercises.ts';
import { pendingSet, type ActiveSession, type SessionExercise } from './session.ts';
import { resumeWorkout } from './session-pause.ts';
import { timerModeOf, type TimerMode } from './workouts.ts';

/** Seconds of "Prepare-se" and of "Troque de lado". */
export const PREPARE_SECONDS = 5;
/** A set goes from 1 s to 6 h; the stopwatch stops there. */
export const MAX_SET_SECONDS = 21_600;

/** `prepare` and `switch` give time to take position; `run` is the time of the set. */
export type TimerPhase = 'prepare' | 'run' | 'switch';

/** Clock of the set in progress (kept on the device: the contract does not carry it). */
export interface SetTimerState {
  readonly exercise: number;
  readonly set: number;
  readonly mode: TimerMode;
  /** Target of the set, of each side when it is one side at a time. A stopwatch may have none. */
  readonly targetSeconds?: number;
  readonly perSide?: boolean;
  readonly phase: TimerPhase;
  /** Epoch ms when the phase started, moved forward by the pauses. */
  readonly startedAt: number;
  /** Seconds held on the first side, once it is over. */
  readonly firstSide?: number;
  /** Standing still: paused by itself or with the whole workout (RN-SAU-EXECUCAO-014). */
  readonly paused?: { readonly elapsedMs: number; readonly by: 'set' | 'workout' };
}

/** What the clock says at one moment. */
export interface TimerReading {
  readonly timer: SetTimerState;
  readonly phase: TimerPhase;
  /** Seconds on display: the ones left in a countdown (and while taking position), the ones done in a stopwatch. */
  readonly seconds: number;
  /** Whole seconds of the set done so far, on this side. */
  readonly doneSeconds: number;
  /** Part of the target: what is left of a countdown, what is done of a stopwatch (0 to 1). */
  readonly fraction: number;
  /** The stopwatch reached its target; it goes on. */
  readonly targetReached: boolean;
  /** A countdown that got to zero (both sides, when it is one at a time): the time to log and when it ended. */
  readonly finished: { readonly seconds: number; readonly at: number } | null;
}

const PREPARE_MS = PREPARE_SECONDS * 1000;
const elapsedIn = (timer: SetTimerState, now: number): number => timer.paused?.elapsedMs ?? Math.max(0, now - timer.startedAt);

/** The next phase, started when the one before it ended (not now: the page may have been closed). */
const enter = (timer: SetTimerState, phase: TimerPhase, startedAt: number): SetTimerState => {
  const { paused: _paused, ...rest } = timer;
  return { ...rest, phase, startedAt };
};

/** Each side counts; the set takes the shorter one. */
const loggedSeconds = (timer: SetTimerState, seconds: number): number => Math.min(timer.firstSide ?? seconds, seconds);
const onFirstSide = (timer: SetTimerState): boolean => !!timer.perSide && timer.firstSide === undefined;

/** Walks the phases that ended by themselves up to `now`. */
function advance(timer: SetTimerState, now: number): { readonly timer: SetTimerState; readonly finished: TimerReading['finished'] } {
  let at = timer;
  for (;;) {
    const elapsed = elapsedIn(at, now);
    const length = at.phase !== 'run' ? PREPARE_MS : at.mode === 'countdown' ? at.targetSeconds! * 1000 : Number.POSITIVE_INFINITY;
    if (elapsed < length) return { timer: at, finished: null };
    const end = at.startedAt + length;
    if (at.phase !== 'run') at = enter(at, 'run', end);
    else if (onFirstSide(at)) at = enter({ ...at, firstSide: at.targetSeconds! }, 'switch', end);
    else return { timer: at, finished: { seconds: loggedSeconds(at, at.targetSeconds!), at: end } };
  }
}

export function readTimer(state: SetTimerState, now: number): TimerReading {
  const { timer, finished } = advance(state, now);
  const elapsed = Math.min(elapsedIn(timer, now), MAX_SET_SECONDS * 1000);
  const done = Math.floor(elapsed / 1000);
  const target = timer.targetSeconds;
  const base = { timer, phase: timer.phase, finished };
  if (timer.phase !== 'run') return { ...base, seconds: Math.ceil((PREPARE_MS - elapsed) / 1000), doneSeconds: 0, fraction: 0, targetReached: false };
  if (timer.mode === 'countdown') {
    const left = Math.max(0, target! * 1000 - elapsed);
    const seconds = Math.ceil(left / 1000);
    return { ...base, seconds, doneSeconds: target! - seconds, fraction: left / (target! * 1000), targetReached: false };
  }
  return { ...base, seconds: done, doneSeconds: done, fraction: target ? Math.min(1, elapsed / (target * 1000)) : 0, targetReached: !!target && done >= target };
}

/** The clock of one exercise is running on another exercise's screen: only one runs at a time. */
export const otherTimer = (s: ActiveSession, exercise: number): SessionExercise | null => (s.timer && s.timer.exercise !== exercise ? (s.exercises[s.timer.exercise] ?? null) : null);

/**
 * Starts the clock of the set to do of the exercise. It ends the rest and resumes a paused workout. With another clock
 * running, or without a target to count down from, nothing starts.
 */
export function startTimer(s: ActiveSession, exercise: number, targetSeconds: number | undefined, now: number): ActiveSession {
  const ex = s.exercises[exercise];
  const mode = ex && timerModeOf(ex);
  const set = ex ? pendingSet(ex) : -1;
  if (s.timer || !mode || set < 0 || (mode === 'countdown' && !targetSeconds)) return s;
  const timer: SetTimerState = {
    exercise,
    set,
    mode,
    ...(targetSeconds ? { targetSeconds } : {}),
    ...(mode === 'countdown' && isPerSide(ex!.exerciseId) ? { perSide: true } : {}),
    phase: mode === 'countdown' ? 'prepare' : 'run',
    startedAt: now,
  };
  return { ...resumeWorkout(s, now), rest: null, timer };
}

/** "Começar agora": skips "Prepare-se" and "Troque de lado". */
export function skipPrepare(s: ActiveSession, now: number): ActiveSession {
  const at = s.timer && advance(s.timer, now).timer;
  return at && at.phase !== 'run' ? { ...resumeWorkout(s, now), timer: enter(at, 'run', now) } : s;
}

/** "Trocar de lado" before the first side gets to zero: the time held so far is the one of that side. */
export function endFirstSide(s: ActiveSession, now: number): ActiveSession {
  if (!s.timer) return s;
  const { timer, doneSeconds } = readTimer(s.timer, now);
  if (timer.phase !== 'run' || !onFirstSide(timer)) return s;
  return { ...resumeWorkout(s, now), timer: enter({ ...timer, firstSide: Math.max(1, doneSeconds) }, 'switch', now) };
}

/** The first of two sides is counting: the main action changes sides instead of logging. */
export const isFirstSide = (reading: TimerReading): boolean => reading.phase === 'run' && onFirstSide(reading.timer);

/** Time "Parar e registrar" and "Concluir série" log: what was done, at least 1 s. */
export const secondsToLog = (reading: TimerReading): number => loggedSeconds(reading.timer, Math.max(1, reading.doneSeconds));

/** "Cancelar": nothing is logged and the set goes back to its target. */
export const cancelTimer = (s: ActiveSession): ActiveSession => ({ ...s, timer: null });

/** "Pausar" and "Retomar" of the clock of the set. With the workout paused, resuming it resumes the workout. */
export function toggleTimer(s: ActiveSession, now: number): ActiveSession {
  if (!s.timer) return s;
  if (!s.timer.paused) return { ...s, timer: holdTimer(s.timer, 'set', now) };
  return { ...resumeWorkout(s, now), timer: releaseTimer(s.timer, now) };
}

export function holdTimer(timer: SetTimerState, by: 'set' | 'workout', now: number): SetTimerState {
  if (timer.paused) return timer;
  const { timer: at, finished } = advance(timer, now);
  return finished ? timer : { ...at, paused: { elapsedMs: elapsedIn(at, now), by } };
}

export function releaseTimer(timer: SetTimerState, now: number): SetTimerState {
  if (!timer.paused) return timer;
  return enter(timer, timer.phase, now - timer.paused.elapsedMs);
}

/** Only what has just happened sounds: a page opened long after the time was up stays silent. */
const FRESH_MS = 2000;

/**
 * What the person should hear now (RN-SAU-EXECUCAO-013, -017), named so that each one sounds once: the last 3 s of a
 * countdown and its zero, on each side, and the target of the stopwatch. Null when there is nothing to signal.
 */
export function timerCue(state: SetTimerState, now: number): string | null {
  if (state.paused) return null;
  const { timer, phase, seconds, targetReached, finished } = readTimer(state, now);
  const fresh = (at: number) => now - at < FRESH_MS;
  if (finished) return fresh(finished.at) ? 'end' : null;
  if (phase === 'switch') return timer.firstSide === timer.targetSeconds && fresh(timer.startedAt) ? 'side' : null;
  if (phase === 'prepare') return null;
  if (timer.mode === 'countdown') return seconds <= 3 ? `${timer.firstSide === undefined ? 1 : 2}:${seconds}` : null;
  return targetReached && fresh(timer.startedAt + timer.targetSeconds! * 1000) ? 'target' : null;
}

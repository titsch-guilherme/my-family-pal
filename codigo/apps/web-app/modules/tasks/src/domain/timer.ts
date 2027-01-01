// The timer of a task (RF-TAR-HABITO-004): one at a time, only on this device, and the time spent is never sent. It
// keeps the moment it started and not a counter, so it is right after the page sleeps or is loaded again.

export interface TaskTimer {
  readonly seriesId: string;
  readonly occurrenceKey: string;
  readonly title: string;
  /** Counts down from here; `null` counts up. */
  readonly durationMs: number | null;
  /** Counted before the last pause. */
  readonly countedMs: number;
  /** When it was started or resumed, in ms; `null` while paused. */
  readonly runningSince: number | null;
  /** The person was already told that the time is over: it is said once, also after the page is loaded again. */
  readonly told?: true;
}

export const MINUTE_MS = 60_000;
/** One forgotten for this long is thrown away. */
const FORGOTTEN_MS = 24 * 60 * MINUTE_MS;

export const startTimer = (task: Pick<TaskTimer, 'seriesId' | 'occurrenceKey' | 'title' | 'durationMs'>, now: number): TaskTimer => ({ ...task, countedMs: 0, runningSince: now });

export const countedMs = (timer: TaskTimer, now: number): number => timer.countedMs + (timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince));

export const pauseTimer = (timer: TaskTimer, now: number): TaskTimer => ({ ...timer, countedMs: countedMs(timer, now), runningSince: null });

export const resumeTimer = (timer: TaskTimer, now: number): TaskTimer => (timer.runningSince === null ? { ...timer, runningSince: now } : timer);

/** What shows: what is left, or what went by when there is no duration. */
export const shownMs = (timer: TaskTimer, now: number): number => {
  const counted = countedMs(timer, now);
  return timer.durationMs === null ? counted : Math.max(0, timer.durationMs - counted);
};

export const hasEnded = (timer: TaskTimer, now: number): boolean => timer.durationMs !== null && countedMs(timer, now) >= timer.durationMs;

export const isForgotten = (timer: TaskTimer, now: number): boolean => timer.runningSince !== null && now - timer.runningSince > FORGOTTEN_MS;

/** "1:10". What is left is rounded up, so the last second shows; what went by, down. */
export const timerText = (ms: number, down: boolean): string => {
  const seconds = down ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

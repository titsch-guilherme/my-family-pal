// The one timer of this device (RF-TAR-HABITO-004): what the module's screens read and change of it. It runs on the
// real clock, because it counts time that goes by, and not on the clock of the screens.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import type { DeviceStore } from '../../../domain/device-store.ts';
import { isForgotten, pauseTimer, resumeTimer, startTimer, type TaskTimer } from '../../../domain/timer.ts';

interface Timer {
  readonly timer: TaskTimer | null;
  /** Takes the place of the one there was: there is one at a time (RN-TAR-HABITO-008). */
  readonly start: (task: Parameters<typeof startTimer>[0]) => void;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly stop: () => void;
  /** The end was said. */
  readonly tell: () => void;
}

const TimerContext = createContext<Timer | null>(null);

const kept = (device: DeviceStore): TaskTimer | null => {
  const timer = device.timer();
  return timer && isForgotten(timer, Date.now()) ? null : timer;
};

/** The providers on the page: the module's and the one the shell draws (`sessionEffects`) follow each other. */
const providers = new Set<() => void>();

export function TimerProvider({ children }: { readonly children?: ReactNode }) {
  const { device } = useTasksDependencies();
  const [timer, setTimer] = useState(() => kept(device));
  const change = useCallback(
    (next: TaskTimer | null) => {
      device.setTimer(next);
      for (const look of providers) look();
    },
    [device],
  );
  useEffect(() => {
    // Another tab of this browser may have changed it.
    const look = () => setTimer(kept(device));
    providers.add(look);
    document.addEventListener('visibilitychange', look);
    // Leaving the family keeps the page and the timer the shell draws: it stops with what the browser forgot (ADR-0038).
    const stopListening = device.onForgotten(look);
    return () => {
      stopListening();
      providers.delete(look);
      document.removeEventListener('visibilitychange', look);
    };
  }, [device]);
  const stop = useCallback(() => change(null), [change]);
  const value = useMemo(
    (): Timer => ({
      timer,
      start: (task) => change(startTimer(task, Date.now())),
      pause: () => timer && change(pauseTimer(timer, Date.now())),
      resume: () => timer && change(resumeTimer(timer, Date.now())),
      stop,
      tell: () => timer && change({ ...timer, told: true }),
    }),
    [timer, change, stop],
  );
  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer(): Timer {
  const value = useContext(TimerContext);
  if (!value) throw new Error('TimerProvider is missing');
  return value;
}

/** The time now, looked at four times a second while `running`, so no second is skipped on screen. */
export function useClock(running: boolean): number {
  const [at, setAt] = useState(() => Date.now());
  useEffect(() => {
    const look = () => setAt(Date.now());
    look();
    if (!running) return undefined;
    const ticking = setInterval(look, 250);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(ticking);
      document.removeEventListener('visibilitychange', look);
    };
  }, [running]);
  return at;
}

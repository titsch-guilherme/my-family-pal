import { useSnackbar } from '@mfp/ui';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { countedMs } from '../../../domain/timer.ts';
import { t } from './texts.ts';
import { timerPath } from './TimerPage.tsx';
import { useTimer } from './use-timer.tsx';

/** Says that the time is over when another screen of the module is open; the timer's own screen says it by itself. */
export function TimerNotice() {
  const { timer } = useTimer();
  const snackbar = useSnackbar();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const path = timer ? timerPath(timer) : '';
  const watching = path.split('?')[0] === pathname;
  const told = useRef<number | null>(null);
  useEffect(() => {
    if (!timer || timer.durationMs === null || timer.runningSince === null || told.current === timer.runningSince) return undefined;
    const { runningSince } = timer;
    const waiting = setTimeout(() => {
      told.current = runningSince;
      if (!watching) snackbar({ text: `${timer.title}: ${t.timer.ended}`, action: { label: t.tasks.openTimerAction, onAction: () => void navigate(path) } });
    }, Math.max(0, timer.durationMs - countedMs(timer, Date.now())));
    return () => clearTimeout(waiting);
  }, [timer, watching, path, snackbar, navigate]);
  return null;
}

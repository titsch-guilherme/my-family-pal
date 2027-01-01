import { useSnackbar } from '@mfp/ui';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { countedMs } from '../../../domain/timer.ts';
import { t } from './texts.ts';
import { timerPath } from './TimerPage.tsx';
import { useTimer } from './use-timer.tsx';

/**
 * Says once that the time is over when another screen of the module is open; the timer's own screen says it by itself.
 * With the page out of sight it waits: coming back looks at the timer again.
 */
export function TimerNotice() {
  const { timer, tell } = useTimer();
  const snackbar = useSnackbar();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const path = timer ? timerPath(timer) : '';
  const watching = path.split('?')[0] === pathname;
  useEffect(() => {
    if (!timer || timer.durationMs === null || timer.runningSince === null || timer.told) return undefined;
    const waiting = setTimeout(() => {
      if (document.visibilityState === 'hidden') return;
      tell();
      if (!watching) snackbar({ text: `${timer.title}: ${t.timer.ended}`, action: { label: t.tasks.openTimerAction, onAction: () => void navigate(path) } });
    }, Math.max(0, timer.durationMs - countedMs(timer, Date.now())));
    return () => clearTimeout(waiting);
  }, [timer, tell, watching, path, snackbar, navigate]);
  return null;
}

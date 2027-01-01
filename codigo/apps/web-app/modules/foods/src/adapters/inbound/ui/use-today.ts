// The day the screens call "today" (RN-ALI-CARDAPIO-028).

import { useEffect, useState } from 'react';
import { useNow } from '../../../di/foods-dependencies.tsx';
import { localDate } from '../../../domain/diary.ts';

/** Milliseconds from `at` to the next midnight of the device. */
const untilMidnight = (at: Date) => new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1).getTime() - at.getTime();

/**
 * Today, and the time of day in it. With `follow`, the screen moves to the new day by itself, at midnight or when the
 * person comes back to the app. Without it (something is being logged or adjusted), the day stays the one in which the
 * person started; the screen moves as soon as `follow` is true again.
 */
export function useToday(follow: boolean): { readonly today: string; readonly now: Date } {
  const clock = useNow();
  const [shown, setShown] = useState(clock);
  useEffect(() => {
    if (!follow) return;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      const now = clock();
      setShown((before) => (localDate(before) === localDate(now) ? before : now));
      clearTimeout(timer);
      timer = setTimeout(check, untilMidnight(now));
    };
    check();
    // A device that slept through midnight does not run the timer on time.
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [clock, follow]);
  const now = clock();
  const today = localDate(shown);
  return { today, now: localDate(now) === today ? now : shown };
}

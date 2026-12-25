import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { RevealTarget } from '../../../domain/reveal.ts';

/** The sensitive data of one member: `until` is `null` while they are hidden, and again when the time is over. */
export function useReveal(target: RevealTarget) {
  const { sensitiveData } = useUsersFamiliesDependencies();
  const { reveals } = useUsersFamiliesHost();
  const [, redraw] = useState(0);
  const { memberId } = target;
  const until = reveals.until(memberId);
  const deadline = until?.getTime();
  useEffect(() => {
    if (deadline === undefined) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      clearTimeout(timer);
      const left = deadline - Date.now();
      // A timer can fire a moment before the clock gets there: ask again, or the data would stay on the screen.
      if (left > 0) timer = setTimeout(check, left);
      else redraw((n) => n + 1);
    };
    check();
    // A timer runs late when the computer sleeps: whoever comes back to the tab must not find data whose time is over.
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [deadline]);
  const { mutate, isPending, isError, reset } = useMutation({
    mutationFn: (reason: Reason) => sensitiveData.reveal(target, reason),
    onSuccess: (revealedUntil) => reveals.open(memberId, revealedUntil),
  });
  return {
    until,
    reveal: mutate,
    busy: isPending,
    failed: isError,
    reset,
    hide: () => {
      reveals.hide(memberId);
      redraw((n) => n + 1);
    },
  };
}

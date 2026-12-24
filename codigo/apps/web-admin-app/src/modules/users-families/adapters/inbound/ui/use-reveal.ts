import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { RevealTarget } from '../../../domain/reveal.ts';

/** The sensitive data of one member: `until` is `null` while they are hidden, and again when the time is over. */
export function useReveal(target: RevealTarget) {
  const { sensitiveData, reveals } = useUsersFamiliesDependencies();
  const [, redraw] = useState(0);
  const { memberId } = target;
  const until = reveals.until(memberId);
  const deadline = until?.getTime();
  useEffect(() => {
    if (deadline === undefined) return undefined;
    const timer = setTimeout(() => redraw((n) => n + 1), deadline - Date.now());
    return () => clearTimeout(timer);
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

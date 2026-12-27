import { useSession } from '@mfp/web-auth/react';
import { HttpError } from '@mfp/web-networking';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { createSessionWatch } from '../../../application/watch-session.ts';
import { useOperatorAccessDependencies } from '../../../di/operator-access-dependencies.tsx';
import type { SessionEnd } from '../../../domain/session-policy.ts';

const ACCESS_KEY = 'operator-access';

/** The session ended, or the operator was deactivated or invited again. Any other 403 is about the action asked for. */
const isAccessOver = (error: unknown): boolean => {
  if (error instanceof HttpError) return error.status === 401 || (error.status === 403 && error.problem?.code === 'operator_inactive');
  // The modules turn the answer of a command into a refusal of their own, and keep the answer as its cause.
  return error instanceof Error && error.cause !== undefined && isAccessOver(error.cause);
};

/**
 * The signed-in operator. Refetched on window focus, so a change of role or a deactivation shows without a new sign-in, and
 * when the API refuses another read or a command because the access is over: it may have been ended elsewhere (RN-BKO-MCP-007).
 */
export function useOperatorAccess() {
  const { directory } = useOperatorAccessDependencies();
  const { session } = useSession();
  const queries = useQueryClient();
  useEffect(() => {
    const onError = (error: unknown) => {
      if (isAccessOver(error)) void queries.invalidateQueries({ queryKey: [ACCESS_KEY] });
    };
    const stopReads = queries.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') onError(event.action.error);
    });
    const stopCommands = queries.getMutationCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') onError(event.action.error);
    });
    return () => {
      stopReads();
      stopCommands();
    };
  }, [queries]);
  return useQuery({
    queryKey: [ACCESS_KEY, session?.user.subject],
    queryFn: ({ signal }) => directory.current({ signal }),
    enabled: session !== null,
  });
}

/** Marks the start of a use (sign-in), so an old record of activity does not end the new session. */
export function useActivityLog() {
  return useOperatorAccessDependencies().activity;
}

const CHECK_EVERY_MS = 15_000;
const USE_EVENTS = ['pointerdown', 'keydown', 'wheel'] as const;

export type OnSessionEnd = (reason: SessionEnd, where: { readonly elsewhere: boolean }) => void;

/** Calls `onEnd` once when the session is over (RN-BKO-ACESSO-004): idle, at its limit, or ended by another tab. */
export function useSessionWatch(expiresAt: Date | undefined, onEnd: OnSessionEnd): void {
  const { activity } = useOperatorAccessDependencies();
  const latestOnEnd = useRef(onEnd);
  latestOnEnd.current = onEnd;
  const limit = expiresAt?.getTime();

  useEffect(() => {
    if (limit === undefined) return;
    const watch = createSessionWatch({ log: activity, now: () => Date.now(), expiresAt: limit });
    const stop = () => {
      clearInterval(timer);
      stopListening();
      document.removeEventListener('visibilitychange', onCheck);
      for (const event of USE_EVENTS) document.removeEventListener(event, onUse, true);
    };
    const settle = (end: SessionEnd | null, elsewhere = false) => {
      if (!end) return;
      stop();
      latestOnEnd.current(end, { elsewhere });
    };
    const onCheck = () => settle(watch.check());
    const onUse = () => settle(watch.touch());
    const timer = setInterval(onCheck, CHECK_EVERY_MS);
    // Timers of a hidden tab run late: without this, a quick new sign-in elsewhere would keep the old session here.
    const stopListening = activity.onEndedElsewhere((reason) => settle(reason, true));
    // Timers stop while the computer sleeps: check again as soon as the tab is back.
    document.addEventListener('visibilitychange', onCheck);
    for (const event of USE_EVENTS) document.addEventListener(event, onUse, { capture: true, passive: true });
    onCheck();
    return stop;
  }, [activity, limit]);
}

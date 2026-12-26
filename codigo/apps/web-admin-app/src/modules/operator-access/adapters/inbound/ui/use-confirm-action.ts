import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import type { ConfirmAction } from '../../../application/confirm-action.ts';
import { ActionRefusal } from '../../../domain/sensitive-action.ts';

/** Query parameter that brings back, after the sign-in, the confirmation that asked for it. */
const CONFIRMED_PARAM = 'confirmed';

export interface ConfirmActionOptions<TAction> {
  /** Path of the page that asks, which must use this hook: the operator comes back to it. */
  readonly returnTo: string;
  /** Reads again what the action may have changed. */
  readonly refresh: () => Promise<unknown>;
  /** The action was made after the sign-in it waited for. */
  readonly onResumed: (action: TAction) => void;
  readonly onResumeFailed: (error: unknown) => void;
}

/**
 * Confirms an action that asks for a recent sign-in, and finishes it when the operator comes back from that sign-in. The
 * mutation resolves to `true` when the action was made; `false` when the page is leaving for the sign-in.
 */
export function useConfirmAction<TAction>(actions: ConfirmAction<TAction>, { returnTo, refresh, onResumed, onResumeFailed }: ConfirmActionOptions<TAction>) {
  const provider = useSessionProvider();
  const { session } = useSession();
  const [params, setParams] = useSearchParams();
  const confirmed = params.get(CONFIRMED_PARAM);
  const handled = useRef<string | null>(null);
  const resume = useMutation({
    mutationFn: ({ action, confirmationId }: { readonly action: TAction; readonly confirmationId: string }) => actions.resume(action, confirmationId),
    onSettled: refresh,
  });

  useEffect(() => {
    // Always read, so an action the operator gave up on is forgotten.
    const action = actions.waiting(confirmed);
    // React may repeat the effect: each confirmation is handled once.
    if (!confirmed || handled.current === confirmed) return;
    handled.current = confirmed;
    setParams({}, { replace: true });
    if (action) resume.mutateAsync({ action, confirmationId: confirmed }).then(() => onResumed(action), onResumeFailed);
    // The sign-in took longer than the confirmation lasts: without this the operator would think the change was made.
    else onResumeFailed(new ActionRefusal('not-done'));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the arrival from the sign-in matters
  }, [confirmed]);

  return useMutation({
    mutationFn: async (action: TAction) => {
      const outcome = await actions.confirm(action);
      if (outcome.status === 'done') return true;
      const email = session?.user.email;
      await provider.signIn({ returnTo: `${returnTo}?${CONFIRMED_PARAM}=${outcome.confirmationId}`, reauthenticate: true, ...(email ? { loginHint: email } : {}) });
      return false;
    },
    onSettled: refresh,
  });
}

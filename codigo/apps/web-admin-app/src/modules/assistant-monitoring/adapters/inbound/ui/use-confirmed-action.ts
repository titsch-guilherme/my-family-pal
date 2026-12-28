import { useSnackbar } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import type { ConfirmAction } from '../../../application/confirm-action.ts';
import { SettingsRefusal } from '../../../domain/settings.ts';
import { failureText } from './failure.ts';
import { CONFIRMED_PARAM } from './use-assistant-usage.ts';

/**
 * Confirms an action of the open record. The mutation resolves to `true` when it was done, and to `false` when the page is
 * leaving for the sign-in it needs, after `onLeaving`; the action then runs when the operator comes back, and `onResumed` hears of it.
 */
export function useConfirmedAction<TAction>(
  actions: ConfirmAction<TAction>,
  { onSettled, onLeaving, onResumed }: {
    readonly onSettled: (data: unknown, error: Error | null) => unknown;
    readonly onLeaving: () => void;
    readonly onResumed: (action: TAction) => void;
  },
) {
  const provider = useSessionProvider();
  const { session } = useSession();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const notify = useSnackbar();
  const confirmed = params.get(CONFIRMED_PARAM);
  const handled = useRef<string | null>(null);
  const { mutateAsync: resume } = useMutation({
    mutationFn: ({ action, confirmationId }: { readonly action: TAction; readonly confirmationId: string }) => actions.resume(action, confirmationId),
    onSettled,
  });

  useEffect(() => {
    // Always read, so an action the operator gave up on is forgotten.
    const action = actions.waiting(confirmed);
    // React may repeat the effect: each confirmation is handled once.
    if (!confirmed || handled.current === confirmed) return;
    handled.current = confirmed;
    setParams({}, { replace: true });
    const failed = (error: unknown) => notify({ text: failureText(error), tone: 'error', duration: 0 });
    if (action) resume({ action, confirmationId: confirmed }).then(() => onResumed(action), failed);
    // The sign-in took longer than the confirmation lasts: without this the operator would think it was done.
    else failed(new SettingsRefusal('not-done'));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the arrival from the sign-in matters
  }, [confirmed]);

  return useMutation({
    mutationFn: async (action: TAction) => {
      const outcome = await actions.confirm(action);
      if (outcome.status === 'done') return true;
      onLeaving();
      const email = session?.user.email;
      await provider.signIn({ returnTo: `${pathname}?${CONFIRMED_PARAM}=${outcome.confirmationId}`, reauthenticate: true, ...(email ? { loginHint: email } : {}) });
      return false;
    },
    onSettled,
  });
}

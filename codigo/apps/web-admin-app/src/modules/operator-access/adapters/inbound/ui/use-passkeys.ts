import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useOperatorAccessDependencies } from '../../../di/operator-access-dependencies.tsx';
import type { Passkey } from '../../../domain/passkey.ts';
import { useConfirmAction, type ConfirmActionOptions } from './use-confirm-action.ts';

const PASSKEYS_KEY = ['own-passkeys'] as const;

export function usePasskeys() {
  const { passkeys } = useOperatorAccessDependencies();
  return useQuery({ queryKey: PASSKEYS_KEY, queryFn: ({ signal }) => passkeys.list({ signal }) });
}

export function useRemovePasskey(options: Omit<ConfirmActionOptions<Passkey>, 'refresh'>) {
  const { passkeyRemoval } = useOperatorAccessDependencies();
  const queries = useQueryClient();
  return useConfirmAction(passkeyRemoval, { ...options, refresh: () => queries.invalidateQueries({ queryKey: PASSKEYS_KEY }) });
}

/** Leaves for the page of the managed login that registers a passkey, and comes back to `returnTo`. */
export function useAddPasskey() {
  const provider = useSessionProvider();
  const { session } = useSession();
  return useMutation({
    mutationFn: (returnTo: string) => {
      const email = session?.user.email;
      return provider.signIn({ returnTo, addPasskey: true, ...(email ? { loginHint: email } : {}) });
    },
  });
}

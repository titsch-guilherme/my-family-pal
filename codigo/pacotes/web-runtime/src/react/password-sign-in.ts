import { AuthError } from '@mfp/web-auth';
import { useOptionalSession, useSessionProvider } from '@mfp/web-auth/react';
import { useQuery } from '@tanstack/react-query';
import { localPasswordSignIn } from '../dev-session.local.ts';
import { useWebRuntime } from './index.tsx';

/** Catalog key of the toggle (`codigo/contratos/flags/flags.json`), evaluated by the server. */
const FLAG_PASSWORD_SIGN_IN = 'auth.password-sign-in.enabled';

/**
 * Whether the e-mail and password sign-in is on (RF-IDF-SENHA-009, RN-IDF-SENHA-011): the same rule in every
 * environment, decided only by the toggle that `QRY-GetFeatureFlags` answers. When the answer fails, or with a session
 * adapter that has no password sign-in, it is off; `undefined` while the answer is on its way (shown as off).
 */
export function usePasswordSignInEnabled(): boolean | undefined {
  const { http, session } = useWebRuntime();
  const possible = typeof session.signInWithPassword === 'function';
  const local = possible && localPasswordSignIn?.() === true;
  const flags = useQuery({
    queryKey: ['feature-flags'],
    enabled: possible && !local,
    staleTime: 60_000,
    retry: false,
    queryFn: async () =>
      (await http.api.request<{ flags?: Record<string, boolean> }>({ method: 'GET', path: '/api/family/v1/queries/GetFeatureFlags', authenticated: false })).data,
  });
  if (!possible) return false;
  if (local) return true;
  return flags.isPending ? undefined : flags.data?.flags?.[FLAG_PASSWORD_SIGN_IN] === true;
}

/** "Trocar senha" (RF-IDF-SENHA-007): only for an account with a password, while that sign-in is on. */
export function useCanChangePassword(): boolean | undefined {
  const enabled = usePasswordSignInEnabled();
  const hasPassword = useOptionalSession().session?.user.hasPassword === true;
  return hasPassword ? enabled : false;
}

/** Why the current password did not confirm who the person is; `refused` is an account that cannot sign in. */
export type PasswordConfirmationProblem = 'wrong' | 'too-many' | 'refused' | 'failed';

const CONFIRMATION_PROBLEMS: Readonly<Record<string, PasswordConfirmationProblem>> = {
  'invalid-credentials': 'wrong',
  'too-many-attempts': 'too-many',
  'account-blocked': 'refused',
};

/**
 * How the own account confirms who it is before "Excluir conta" (RN-IDF-SENHA-014): with the current password, with
 * Google, or with either one. With the password sign-in off, only Google is left.
 */
export function useReauthentication() {
  const session = useSessionProvider();
  const user = useOptionalSession().session?.user;
  return {
    byPassword: useCanChangePassword() === true,
    byGoogleToo: user?.hasGoogle === true,
    /** Signs in again with the password, which gives a session as recent as the service asks for; `null` when it works. */
    confirmPassword: async (password: string): Promise<PasswordConfirmationProblem | null> => {
      try {
        if (!session.signInWithPassword) return 'failed';
        await session.signInWithPassword(user?.email ?? '', password, { reauthenticate: true });
        return null;
      } catch (error) {
        return (error instanceof AuthError && CONFIRMATION_PROBLEMS[error.code]) || 'failed';
      }
    },
  };
}

import { useOptionalSession } from '@mfp/web-auth/react';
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

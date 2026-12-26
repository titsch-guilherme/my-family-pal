// Local-only piece of the runtime (ADR-0067): the simulated session of `auth.mode: "dev"`, used by the local dev
// servers (pnpm local:up memory profile, standalone remotes) and the tests. The production build of every web app swaps
// this file for `dev-session.release.ts`, so no published bundle can sign anyone in without Cognito.
import { AuthError, type AuthErrorCode, type SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider, DEV_USER } from '@mfp/web-auth/local';

const PASSWORD_KEY = 'mfp.dev-session.password';

const asked = (value: string) => new URLSearchParams(globalThis.location?.search ?? '').get('session') === value;

/**
 * `?session=password` on any page: signed out, with the e-mail and password sign-in turned on, to look at its screens
 * without a server; `?session=with-password` is the same account, signed in. It lasts while the tab is open; without it the entry screen has only Google, as with the toggle off.
 */
export const localPasswordSignIn: (() => boolean) | undefined = () => {
  try {
    if (asked('password') || asked('with-password')) sessionStorage.setItem(PASSWORD_KEY, '1');
    return sessionStorage.getItem(PASSWORD_KEY) === '1';
  } catch {
    return false;
  }
};

/** Passwords and codes that the simulated session refuses, one for each answer of the server. Any other one works. */
const REFUSED: Readonly<Record<string, AuthErrorCode>> = {
  'wrong password': 'invalid-credentials',
  'locked password': 'too-many-attempts',
  'offline password': 'sign-in-failed',
  'stranger password': 'not-invited',
  'unconfirmed password': 'not-confirmed',
  '000000': 'code-mismatch',
  '111111': 'code-expired',
  '222222': 'too-many-attempts',
};

const refuse = (value: string) => {
  const code = REFUSED[value];
  if (code) throw new AuthError(code, 'Refused by the simulated session.');
};

/** `mfp.dev-session.slow` in the sessionStorage: every way to sign in takes 20 s, to look at the button that waits. */
const slowly = async () => {
  if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('mfp.dev-session.slow') !== null) await new Promise((resolve) => setTimeout(resolve, 20_000));
};

export const localDevSession: (() => SessionProvider) | undefined = () => {
  const session = createDevSessionProvider({ persistSignOut: true, ...(localPasswordSignIn?.() ? { user: { ...DEV_USER, hasPassword: true } } : {}) });
  return {
    ...session,
    async initialize() {
      await session.initialize();
      // `?session=blocked` on any page: the account is blocked from the first screen (RF-IDF-AUTH-012), to look at it.
      if (asked('blocked')) session.block();
      if (asked('password')) await session.signOut();
    },
    async signInWithPassword(_email, password) {
      await slowly();
      refuse(password);
      await session.signIn();
    },
    async confirmSignUp(_email, code) {
      await slowly();
      refuse(code);
    },
    async signIn(options) {
      await slowly();
      await session.signIn(options);
    },
  };
};

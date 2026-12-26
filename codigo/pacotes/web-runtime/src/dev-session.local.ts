// Local-only piece of the runtime (ADR-0067): the simulated session of `auth.mode: "dev"`, used by the local dev
// servers (pnpm local:up memory profile, standalone remotes) and the tests. The production build of every web app swaps
// this file for `dev-session.release.ts`, so no published bundle can sign anyone in without Cognito.
import type { SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';

/** `?session=blocked` on any page: the account is blocked from the first screen (RF-IDF-AUTH-012), to look at it. */
const askedBlocked = () => new URLSearchParams(globalThis.location?.search ?? '').get('session') === 'blocked';

/** `mfp.dev-session.slow` in the sessionStorage: the sign-in takes 20 s, to look at the button that waits for Google. */
const askedSlow = () => typeof sessionStorage !== 'undefined' && sessionStorage.getItem('mfp.dev-session.slow') !== null;

export const localDevSession: (() => SessionProvider) | undefined = () => {
  const session = createDevSessionProvider({ persistSignOut: true });
  return {
    ...session,
    async initialize() {
      await session.initialize();
      if (askedBlocked()) session.block();
    },
    async signIn(options) {
      if (askedSlow()) await new Promise((resolve) => setTimeout(resolve, 20_000));
      await session.signIn(options);
    },
  };
};

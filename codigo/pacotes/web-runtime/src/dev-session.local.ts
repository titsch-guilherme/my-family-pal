// Local-only piece of the runtime (ADR-0067): the simulated session of `auth.mode: "dev"`, used by the local dev
// servers (pnpm local:up memory profile, standalone remotes) and the tests. The production build of every web app swaps
// this file for `dev-session.release.ts`, so no published bundle can sign anyone in without Cognito.
import type { SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';

export const localDevSession: (() => SessionProvider) | undefined = () => createDevSessionProvider({ persistSignOut: true });

// Release twin of `dev-session.local.ts` (ADR-0067): published bundles have no simulated session.
import type { SessionProvider } from '@mfp/web-auth';

export const localDevSession: (() => SessionProvider) | undefined = undefined;
export const localPasswordSignIn: (() => boolean) | undefined = undefined;

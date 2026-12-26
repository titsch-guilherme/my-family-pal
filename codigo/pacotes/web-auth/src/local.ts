// Local-only session (ADR-0067): the simulated sign-in of `auth.mode: "dev"` (local dev servers and tests). Kept out of
// the package index so that no published bundle can reach it; `@mfp/web-runtime` loads it only through its
// `dev-session.local.ts`, which the production build replaces with a release twin.
export { createDevSessionProvider, DEV_USER, type DevSessionProviderOptions } from './dev-session-provider.ts';

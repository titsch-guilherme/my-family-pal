// Values baked into the build (client bundle and the pre-rendered HTML alike), read from Vite env variables.

import type { LandingMode } from '../modules/marketing/index.ts';

const env = import.meta.env as Readonly<Record<string, string | undefined>>;

/**
 * Mode of the pre-rendered HTML and of the first client render (`VITE_LANDING_MODE`, default `waitlist`). The build
 * of an environment in launch mode sets it, so the HTML already has the store badges and the hydration does not
 * swap the hero (RN-LND-ESPERA-001/-002, cr01 LND-007). The `landing.mode` flag of `config.json` still wins.
 */
export const BUILD_MODE: LandingMode = env['VITE_LANDING_MODE'] === 'launch' ? 'launch' : 'waitlist';

/** Release of this build for CloudWatch RUM (`vite.config.ts`: `LANDING_VERSION`, else the commit), cr01 LND-015. */
export const BUILD_VERSION: string = env['VITE_APP_VERSION'] || 'local';

/** Year this build was made, for the footer of the pre-rendered HTML; the browser then shows the current one. */
export const BUILD_YEAR: number = Number(env['VITE_BUILD_YEAR']) || new Date().getFullYear();

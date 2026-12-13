// Release twin of `local-adapters.local.ts` (ADR-0067): published landings have no fake gateway and read no dev.* flag.
import type { LocalAdapters } from './local-adapters.local.ts';

export const localAdapters: LocalAdapters | undefined = undefined;

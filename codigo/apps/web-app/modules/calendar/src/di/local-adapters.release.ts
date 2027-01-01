// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the calendar module gets instead of
// the fake. Same exports, no simulated code.
import type { LocalAdapters } from './local-adapters.local.ts';

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;

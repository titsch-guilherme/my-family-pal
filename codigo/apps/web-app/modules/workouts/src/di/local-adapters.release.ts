// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the workouts module gets instead
// of the fakes. Same exports, no simulated code.
import type { LocalAdapters } from './local-adapters.local.ts';

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;

export const localProtoTyped: Readonly<Record<string, string>> | undefined = undefined;

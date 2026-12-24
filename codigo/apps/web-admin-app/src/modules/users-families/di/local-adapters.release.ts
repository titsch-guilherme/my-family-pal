// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { AccountDirectory } from '../domain/account-search.ts';

export interface LocalAdapters {
  accounts(): AccountDirectory;
}

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;

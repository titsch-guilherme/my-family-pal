// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { AccountDirectory } from '../domain/account-search.ts';
import type { RecordDirectory } from '../domain/records.ts';
import type { SensitiveData } from '../domain/reveal.ts';

export interface LocalAdapters {
  accounts(): AccountDirectory;
  records(): RecordDirectory;
  sensitiveData(): SensitiveData;
}

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;

// Local-only adapters of the users-families module (ADR-0067): the Vite dev server (pnpm local:up) and the tests load this
// file; `vite build` resolves it to `local-adapters.release.ts`, so the fake never reaches a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeAccountDirectory } from '../adapters/outbound/fake-account-directory.ts';
import type { AccountDirectory } from '../domain/account-search.ts';

export interface LocalAdapters {
  accounts(): AccountDirectory;
}
const ADAPTERS: LocalAdapters = { accounts: createFakeAccountDirectory };

export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? ADAPTERS : undefined);

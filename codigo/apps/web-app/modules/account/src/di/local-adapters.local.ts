// Local-only adapters of the account module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fakes, their
// personas and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of
// config.json still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeAccountGateway } from '../adapters/outbound/fake-account-gateway.ts';
import type { AccountGateway } from '../domain/account-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load (one per load, shared by every provider). */
  readonly gateway: () => AccountGateway;
}

let fake: AccountGateway | undefined;

const adapters: LocalAdapters = { gateway: () => (fake ??= createFakeAccountGateway(undefined, 150)) };

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

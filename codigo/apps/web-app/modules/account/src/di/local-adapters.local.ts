// Local-only adapters of the account module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fakes, their
// personas and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of
// config.json still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeAccountGateway, createFakeAccountState } from '../adapters/outbound/fake-account-gateway.ts';
import type { AccountGateway } from '../domain/account-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load (one per load, shared by every provider). */
  readonly gateway: () => AccountGateway;
}

let fake: AccountGateway | undefined;

const asked = (name: string, value: string) => new URLSearchParams(globalThis.location?.search ?? '').get(name) === value;

/**
 * Asked on the first page. `?terms=old`: the account accepted a version before the one in force, to look at "Os termos
 * mudaram". `?account=family`: the account already has the family of the simulated family module, so its own profile is there.
 */
const localState = () => {
  const person = { userId: 'u-guilherme', displayName: 'Guilherme', family: null };
  if (asked('terms', 'old')) return createFakeAccountState({ ...person, termsAcceptedVersion: 'terms-0.0+privacy-0.0' });
  if (asked('account', 'family')) return createFakeAccountState({ ...person, family: { familyId: 'f-lima', name: 'Família de Guilherme', memberId: 'm-guilherme' } });
  return createFakeAccountState();
};

const adapters: LocalAdapters = { gateway: () => (fake ??= createFakeAccountGateway(localState(), 150)) };

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

// Local-only adapters of the home module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeHomeGateway } from '../adapters/outbound/fake-home-gateway.ts';
import type { HomeGateway } from '../domain/home-gateway.ts';

export interface LocalAdapters {
  readonly gateway: () => HomeGateway;
}

let fake: HomeGateway | undefined;
const adapters: LocalAdapters = { gateway: () => (fake ??= createFakeHomeGateway()) };

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

// Local-only adapters of the recipes module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake, its personas
// and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeRecipesGateway, createFakeRecipesState, type FakePersona } from '../adapters/outbound/fake-recipes-gateway.ts';
import type { RecipesGateway } from '../domain/recipes-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load, shared by the module's screens. */
  readonly gateway: () => RecipesGateway;
}

const PERSONA_KEY = 'mfp.dev-fake.foods-persona';

/** Same persona as the foods module (`?persona=dependente` or `?persona=vazio`, kept in sessionStorage); `?persona=flexivel`
 * is the family with flexible ingredients (RF-ALI-RECEITA-012). */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'dependente' ? 'dependent' : saved === 'vazio' ? 'emptyFamily' : saved === 'flexivel' ? 'flexible' : 'adult';
  } catch {
    return 'adult';
  }
}

let fake: RecipesGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeRecipesGateway(createFakeRecipesState(devPersona()), 150)),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

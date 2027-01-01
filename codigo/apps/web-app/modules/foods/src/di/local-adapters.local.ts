// Local-only adapters of the foods module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake, its personas
// and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeFoodsGateway, createFakeFoodsState, type FakePersona } from '../adapters/outbound/fake-foods-gateway.ts';
import type { FoodsGateway } from '../domain/foods-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load, shared by the module's screens. */
  readonly gateway: () => FoodsGateway;
  /** The example data's "today" (Saturday 2026-12-12, 16:10). */
  readonly now: () => Date;
}

/** "Now" of the example data: Saturday 2026-12-12, 16:10 (the tests use it too). */
export const FAKE_NOW = () => new Date(2026, 11, 12, 16, 10);

const PERSONA_KEY = 'mfp.dev-fake.foods-persona';

/** `?persona=dependente`, `vazio`, `acima`, `sem-meta`, `ja-na-familia`, `dia-vazio`, `meta-antiga`, `sem-flexivel`, `dois-planejados`, `varios`, `montar`, `sem-leitura`, `sem-lista` or `antes-do-almoco` picks the fake data for the tab (sessionStorage), as in the family module. */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'dependente' ? 'dependent' : saved === 'vazio' ? 'emptyFamily' : saved === 'antes-do-almoco' ? 'beforeLunch' : saved === 'sem-leitura' ? 'unreadMember' : saved === 'sem-lista' ? 'unreadMembers' : saved === 'montar' ? 'planning' : saved === 'varios' ? 'plannedPlate' : saved === 'dois-planejados' ? 'twoPlanned' : saved === 'sem-flexivel' ? 'noFlexible' : saved === 'acima' ? 'aboveTarget' : saved === 'sem-meta' ? 'noTarget' : saved === 'ja-na-familia' ? 'alreadyInFamily' : saved === 'dia-vazio' ? 'emptyDay' : saved === 'meta-antiga' ? 'staleTarget' : 'adult';
  } catch {
    return 'adult';
  }
}

let fake: FoodsGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeFoodsGateway(createFakeFoodsState(devPersona()), 150)),
  now: FAKE_NOW,
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

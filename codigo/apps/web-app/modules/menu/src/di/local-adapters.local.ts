// Local-only adapters of the menu module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake, its personas
// and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeMenuGateway, createFakeMenuState, type FakePersona } from '../adapters/outbound/fake-menu-gateway.ts';
import type { MenuGateway } from '../domain/menu-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load, shared by the module's screens. */
  readonly gateway: () => MenuGateway;
  /** The example data's "today" (Saturday 2026-12-12, 16:10). */
  readonly now: () => Date;
}

/** "Now" of the example data: Saturday 2026-12-12, 16:10 (the tests use it too). */
export const FAKE_NOW = () => new Date(2026, 11, 12, 16, 10);

const PERSONA_KEY = 'mfp.dev-fake.foods-persona';

/** Same persona as the foods module (`?persona=dependente` or `?persona=vazio`, kept in sessionStorage); `?persona=guia`
 * is a family that never had a menu (RF-ALI-CARDAPIO-013), `?persona=flexivel` has flexible ingredients (-014),
 * and in `?persona=atendida` Marina's target is met today (-003). */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'dependente' ? 'dependent' : saved === 'vazio' ? 'emptyFamily' : saved === 'guia' ? 'firstMenu' : saved === 'flexivel' ? 'flexible' : saved === 'atendida' ? 'targetMet' : 'adult';
  } catch {
    return 'adult';
  }
}

let fake: MenuGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeMenuGateway(createFakeMenuState(devPersona()), 150)),
  now: FAKE_NOW,
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

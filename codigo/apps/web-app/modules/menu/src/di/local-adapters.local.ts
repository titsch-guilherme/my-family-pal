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
 * is a family that never had a menu (RF-ALI-CARDAPIO-013), `?persona=flexivel` has flexible ingredients (-014), `?persona=varios`
 * also has a lunch of four foods (-021),
 * with `?persona=sem-leitura` Lia's restrictions cannot be read (RF-ALI-RESTRICAO-004 C05),
 * in `?persona=atendida` Marina's target is met today (-003), and `?persona=montar` has the recipes of the step by step (-016). */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'dependente' ? 'dependent' : saved === 'vazio' ? 'emptyFamily' : saved === 'guia' ? 'firstMenu' : saved === 'flexivel' ? 'flexible' : saved === 'varios' ? 'several' : saved === 'atendida' ? 'targetMet' : saved === 'montar' ? 'planning' : saved === 'sem-leitura' ? 'unreadMember' : 'adult';
  } catch {
    return 'adult';
  }
}

/** `mfp.dev-fake.slow: generateMenu` in sessionStorage: generating takes longer than usual (RF-ALI-CARDAPIO-018 C04). */
function generatingMs(): number | undefined {
  try {
    return sessionStorage.getItem('mfp.dev-fake.slow') === 'generateMenu' ? 30_000 : undefined;
  } catch {
    return undefined;
  }
}

let fake: MenuGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeMenuGateway(createFakeMenuState(devPersona()), 150, generatingMs())),
  now: FAKE_NOW,
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

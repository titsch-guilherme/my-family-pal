// Local-only adapters of the family module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fakes, their
// personas and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of
// config.json still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { HttpError } from '@mfp/web-networking';
import { createFakeFamilyGateway, createFakeStateFor, FAKE_PERSONAS, prototypeClock, type FakePersona } from '../adapters/outbound/fake-family-gateway.ts';
import { createFakeLicenseSource } from '../adapters/outbound/fake-license-source.ts';
import type { LicenseSource } from '../domain/about.ts';
import type { FamilyGateway } from '../domain/family-gateway.ts';

export interface LocalAdapters {
  /** The fake gateway of the page load, so /family and /invite see the same data. */
  readonly gateway: () => FamilyGateway;
  /** The sample license list of the prototype (About the app). */
  readonly licenseSource: () => LicenseSource;
}

const PERSONA_KEY = 'mfp.dev-fake.persona';

const isPersona = (value: string | null): value is FakePersona => FAKE_PERSONAS.some((persona) => persona === value);

/** `?persona=nova` (or another of FAKE_PERSONAS) on any page picks the dev persona for the tab (sessionStorage), as PERSONA_NOVA on Android. */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (isPersona(asked)) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return isPersona(saved) ? saved : 'admin';
  } catch {
    return 'admin';
  }
}

const MEMBERS_DELAY_KEY = 'mfp.dev-fake.members-delay';
const SLOW_KEY = 'mfp.dev-fake.slow';
const FAILING_KEY = 'mfp.dev-fake.failing';
const OLD_SIGN_IN_KEY = 'mfp.dev-fake.old-sign-in';
const SLOW_MS = 20_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The fake with the waits and failures asked in the sessionStorage, to look at the screens that only last a moment:
 * `mfp.dev-fake.members-delay` is the wait of the member list in ms, `mfp.dev-fake.slow` the call that takes 20 s and
 * `mfp.dev-fake.failing` the call that fails as without a connection (both with the name of a gateway method). With
 * `mfp.dev-fake.old-sign-in`, deleting the account asks to sign in again, until the simulated session does.
 */
function withFaults(gateway: FamilyGateway): FamilyGateway {
  return new Proxy(gateway, {
    get(target, name, receiver) {
      const method: unknown = Reflect.get(target, name, receiver);
      if (typeof method !== 'function') return method;
      return async (...args: unknown[]) => {
        const ms = name === 'listMembers' ? Number(sessionStorage.getItem(MEMBERS_DELAY_KEY)) || 0 : 0;
        if (ms) await sleep(ms);
        if (name === 'deleteUserAccount' && sessionStorage.getItem(OLD_SIGN_IN_KEY) !== null) {
          throw new HttpError({ kind: 'http', status: 403, correlationId: 'fake', problem: { type: 'about:blank', title: 'reauthentication-required', status: 403, code: 'reauthentication-required' } });
        }
        if (sessionStorage.getItem(SLOW_KEY) === name) await sleep(SLOW_MS);
        if (sessionStorage.getItem(FAILING_KEY) === name) throw new HttpError({ kind: 'network', correlationId: 'fake' });
        return method.apply(target, args);
      };
    },
  });
}

let fake: FamilyGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= withFaults(createFakeFamilyGateway(createFakeStateFor(devPersona(), prototypeClock()), 150))),
  licenseSource: () => createFakeLicenseSource(),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

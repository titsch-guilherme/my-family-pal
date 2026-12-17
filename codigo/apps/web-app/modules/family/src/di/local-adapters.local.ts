// Local-only adapters of the family module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fakes, their
// personas and fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of
// config.json still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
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

/** The fake with the member list answering after `mfp.dev-fake.members-delay` ms (sessionStorage), to look at the first load and at a refresh in progress. */
function withMembersDelay(gateway: FamilyGateway): FamilyGateway {
  return {
    ...gateway,
    listMembers: async (familyId, call) => {
      const ms = Number(sessionStorage.getItem(MEMBERS_DELAY_KEY)) || 0;
      if (ms) await new Promise((resolve) => setTimeout(resolve, ms));
      return gateway.listMembers(familyId, call);
    },
  };
}

let fake: FamilyGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= withMembersDelay(createFakeFamilyGateway(createFakeStateFor(devPersona(), prototypeClock()), 150))),
  licenseSource: () => createFakeLicenseSource(),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);

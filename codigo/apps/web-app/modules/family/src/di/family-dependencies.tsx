// Composition of the module: picks the gateway (HTTP or fake, by the `dev.fakeAdapters` flag) and creates
// the use cases. Only this layer knows adapters and application at the same time.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeFamilyGateway, createFakeStateFor, prototypeClock, type FakePersona } from '../adapters/outbound/fake-family-gateway.ts';
import { createHttpFamilyGateway } from '../adapters/outbound/http-family-gateway.ts';
import { createFamilyUseCases, type FamilyUseCases } from '../application/family-use-cases.ts';
import type { FamilyGateway } from '../domain/family-gateway.ts';

const FamilyContext = createContext<FamilyUseCases | null>(null);

// One fake per page load, so /family and /invite see the same data with `dev.fakeAdapters`.
let fake: FamilyGateway | undefined;
const PERSONA_KEY = 'mfp.dev-fake.persona';

/** `?persona=nova` (or `dependente`) on any page picks the dev persona for the tab (sessionStorage), as PERSONA_NOVA on Android. */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked === 'nova' || asked === 'admin' || asked === 'dependente') sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'nova' || saved === 'dependente' ? saved : 'admin';
  } catch {
    return 'admin';
  }
}

const sharedFake = () => (fake ??= createFakeFamilyGateway(createFakeStateFor(devPersona(), prototypeClock()), 150));

/**
 * Provider of the module. `gateway` lets tests inject a fake; without it, a provider nested in another one
 * reuses the outer use cases (the module mounts one provider per route tree).
 */
export function FamilyDependenciesProvider(props: { readonly gateway?: FamilyGateway; readonly children?: ReactNode }) {
  const outer = useContext(FamilyContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateway } = props;
  const useCases = useMemo(
    () =>
      !gateway && outer
        ? outer
        : createFamilyUseCases(gateway ?? (useFake ? sharedFake() : createHttpFamilyGateway(http))),
    [gateway, outer, useFake, http],
  );
  return <FamilyContext.Provider value={useCases}>{props.children}</FamilyContext.Provider>;
}

export function useFamilyUseCases(): FamilyUseCases {
  const value = useContext(FamilyContext);
  if (!value) throw new Error('FamilyDependenciesProvider ausente');
  return value;
}

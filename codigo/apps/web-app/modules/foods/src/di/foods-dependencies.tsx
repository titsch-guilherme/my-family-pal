// Composition of the foods module: picks the gateway (HTTP or fake, by the `dev.fakeAdapters` flag). Only this layer
// knows adapters and the domain at the same time.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeFoodsGateway, createFakeFoodsState, type FakePersona } from '../adapters/outbound/fake-foods-gateway.ts';
import { createHttpFoodsGateway } from '../adapters/outbound/http-foods-gateway.ts';
import type { FoodsGateway } from '../domain/foods-gateway.ts';

const FoodsContext = createContext<FoodsGateway | null>(null);

let fake: FoodsGateway | undefined;
const PERSONA_KEY = 'mfp.dev-fake.foods-persona';

/** `?persona=dependente` or `?persona=vazio` picks the fake data for the tab (sessionStorage), as in the family module. */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'dependente' ? 'dependent' : saved === 'vazio' ? 'emptyFamily' : 'adult';
  } catch {
    return 'adult';
  }
}

const sharedFake = () => (fake ??= createFakeFoodsGateway(createFakeFoodsState(devPersona()), 150));

export function FoodsDependenciesProvider(props: { readonly gateway?: FoodsGateway; readonly children?: ReactNode }) {
  const outer = useContext(FoodsContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateway } = props;
  const value = useMemo(() => (!gateway && outer ? outer : (gateway ?? (useFake ? sharedFake() : createHttpFoodsGateway(http)))), [gateway, outer, useFake, http]);
  return <FoodsContext.Provider value={value}>{props.children}</FoodsContext.Provider>;
}

export function useFoodsGateway(): FoodsGateway {
  const value = useContext(FoodsContext);
  if (!value) throw new Error('FoodsDependenciesProvider is missing');
  return value;
}

// Composition of the recipes module: picks the gateway (HTTP or fake, by the `dev.fakeAdapters` flag). Only this
// layer knows adapters and the domain at the same time.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeRecipesGateway, createFakeRecipesState, type FakePersona } from '../adapters/outbound/fake-recipes-gateway.ts';
import { createHttpRecipesGateway } from '../adapters/outbound/http-recipes-gateway.ts';
import type { RecipesGateway } from '../domain/recipes-gateway.ts';

const RecipesContext = createContext<RecipesGateway | null>(null);

let fake: RecipesGateway | undefined;
const PERSONA_KEY = 'mfp.dev-fake.foods-persona';

/** Same persona as the foods module (`?persona=dependente` or `?persona=vazio`, kept in sessionStorage). */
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

const sharedFake = () => (fake ??= createFakeRecipesGateway(createFakeRecipesState(devPersona()), 150));

export function RecipesDependenciesProvider(props: { readonly gateway?: RecipesGateway; readonly children?: ReactNode }) {
  const outer = useContext(RecipesContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateway } = props;
  const value = useMemo(() => (!gateway && outer ? outer : (gateway ?? (useFake ? sharedFake() : createHttpRecipesGateway(http)))), [gateway, outer, useFake, http]);
  return <RecipesContext.Provider value={value}>{props.children}</RecipesContext.Provider>;
}

export function useRecipesGateway(): RecipesGateway {
  const value = useContext(RecipesContext);
  if (!value) throw new Error('RecipesDependenciesProvider is missing');
  return value;
}

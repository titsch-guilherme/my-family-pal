// Composition of the recipes module: picks the gateway (HTTP, or the fake of the local build with the `dev.fakeAdapters`
// flag, ADR-0067). Only this layer knows adapters and the domain at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpRecipesGateway } from '../adapters/outbound/http-recipes-gateway.ts';
import type { RecipesGateway } from '../domain/recipes-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

const RecipesContext = createContext<RecipesGateway | null>(null);

export function RecipesDependenciesProvider(props: { readonly gateway?: RecipesGateway; readonly children?: ReactNode }) {
  const outer = useContext(RecipesContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway } = props;
  const value = useMemo(() => (!gateway && outer ? outer : (gateway ?? (fakes ? fakes.gateway() : createHttpRecipesGateway(http)))), [gateway, outer, fakes, http]);
  return <RecipesContext.Provider value={value}>{props.children}</RecipesContext.Provider>;
}

export function useRecipesGateway(): RecipesGateway {
  const value = useContext(RecipesContext);
  if (!value) throw new Error('RecipesDependenciesProvider is missing');
  return value;
}

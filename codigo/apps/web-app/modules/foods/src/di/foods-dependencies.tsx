// Composition of the foods module. While there is no HTTP contract: the fake adapter in the local build, an empty
// repository in the dev and prod artifacts (ADR-0067).

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createListFoods, type ListFoods } from '../application/list-foods.ts';
import type { FoodRepository } from '../domain/food-repository.ts';
import { localRepository } from './local-adapters.local.ts';

/** No HTTP contract yet: outside the local build the module shows its empty state (ADR-0067). */
const EMPTY: FoodRepository = { list: async () => [] };

export interface FoodsUseCases {
  readonly listFoods: ListFoods;
}

const FoodsContext = createContext<FoodsUseCases | null>(null);

export function FoodsDependenciesProvider(props: { readonly repository?: FoodRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listFoods: createListFoods({ repository: repository ?? localRepository?.() ?? EMPTY }) }), [repository]);
  return <FoodsContext.Provider value={useCases}>{props.children}</FoodsContext.Provider>;
}

export function useFoodsUseCases(): FoodsUseCases {
  const value = useContext(FoodsContext);
  if (!value) throw new Error('FoodsDependenciesProvider ausente');
  return value;
}

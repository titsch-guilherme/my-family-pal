// Composição do módulo foods. Enquanto não houver contrato HTTP, usa sempre o adaptador fake.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeFoodRepository } from '../adapters/outbound/fake-food-repository.ts';
import { createListFoods, type ListFoods } from '../application/list-foods.ts';
import type { FoodRepository } from '../domain/food-repository.ts';

export interface FoodsUseCases {
  readonly listFoods: ListFoods;
}

const FoodsContext = createContext<FoodsUseCases | null>(null);

export function FoodsDependenciesProvider(props: { readonly repository?: FoodRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listFoods: createListFoods({ repository: repository ?? createFakeFoodRepository() }) }), [repository]);
  return <FoodsContext.Provider value={useCases}>{props.children}</FoodsContext.Provider>;
}

export function useFoodsUseCases(): FoodsUseCases {
  const value = useContext(FoodsContext);
  if (!value) throw new Error('FoodsDependenciesProvider ausente');
  return value;
}

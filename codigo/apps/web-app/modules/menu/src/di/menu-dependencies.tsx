// Composition of the menu module. While there is no HTTP contract, it always uses the fake adapter.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakePlannedMealRepository } from '../adapters/outbound/fake-planned-meal-repository.ts';
import { createListPlannedMeals, type ListPlannedMeals } from '../application/list-planned-meals.ts';
import type { PlannedMealRepository } from '../domain/planned-meal-repository.ts';

export interface MenuUseCases {
  readonly listPlannedMeals: ListPlannedMeals;
}

const MenuContext = createContext<MenuUseCases | null>(null);

export function MenuDependenciesProvider(props: { readonly repository?: PlannedMealRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listPlannedMeals: createListPlannedMeals({ repository: repository ?? createFakePlannedMealRepository() }) }), [repository]);
  return <MenuContext.Provider value={useCases}>{props.children}</MenuContext.Provider>;
}

export function useMenuUseCases(): MenuUseCases {
  const value = useContext(MenuContext);
  if (!value) throw new Error('MenuDependenciesProvider ausente');
  return value;
}

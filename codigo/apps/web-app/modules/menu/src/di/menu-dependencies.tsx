// Composition of the menu module. While there is no HTTP contract: the fake adapter in the local build, an empty
// repository in the dev and prod artifacts (ADR-0067).

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createListPlannedMeals, type ListPlannedMeals } from '../application/list-planned-meals.ts';
import type { PlannedMealRepository } from '../domain/planned-meal-repository.ts';
import { localRepository } from './local-adapters.local.ts';

/** No HTTP contract yet: outside the local build the module shows its empty state (ADR-0067). */
const EMPTY: PlannedMealRepository = { list: async () => [] };

export interface MenuUseCases {
  readonly listPlannedMeals: ListPlannedMeals;
}

const MenuContext = createContext<MenuUseCases | null>(null);

export function MenuDependenciesProvider(props: { readonly repository?: PlannedMealRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listPlannedMeals: createListPlannedMeals({ repository: repository ?? localRepository?.() ?? EMPTY }) }), [repository]);
  return <MenuContext.Provider value={useCases}>{props.children}</MenuContext.Provider>;
}

export function useMenuUseCases(): MenuUseCases {
  const value = useContext(MenuContext);
  if (!value) throw new Error('MenuDependenciesProvider ausente');
  return value;
}

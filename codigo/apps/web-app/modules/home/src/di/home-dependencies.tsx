// Composition of the home module. While there is no HTTP contract: the fake adapter in the local build, an empty
// repository in the dev and prod artifacts (ADR-0067).

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createListDayHighlights, type ListDayHighlights } from '../application/list-day-highlights.ts';
import type { DayHighlightRepository } from '../domain/day-highlight-repository.ts';
import { localRepository } from './local-adapters.local.ts';

/** No HTTP contract yet: outside the local build the module shows its empty state (ADR-0067). */
const EMPTY: DayHighlightRepository = { list: async () => [] };

export interface HomeUseCases {
  readonly listDayHighlights: ListDayHighlights;
}

const HomeContext = createContext<HomeUseCases | null>(null);

export function HomeDependenciesProvider(props: { readonly repository?: DayHighlightRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listDayHighlights: createListDayHighlights({ repository: repository ?? localRepository?.() ?? EMPTY }) }), [repository]);
  return <HomeContext.Provider value={useCases}>{props.children}</HomeContext.Provider>;
}

export function useHomeUseCases(): HomeUseCases {
  const value = useContext(HomeContext);
  if (!value) throw new Error('HomeDependenciesProvider ausente');
  return value;
}

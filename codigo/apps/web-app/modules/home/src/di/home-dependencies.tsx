// Composition of the home module. While there is no HTTP contract, it always uses the fake adapter.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeDayHighlightRepository } from '../adapters/outbound/fake-day-highlight-repository.ts';
import { createListDayHighlights, type ListDayHighlights } from '../application/list-day-highlights.ts';
import type { DayHighlightRepository } from '../domain/day-highlight-repository.ts';

export interface HomeUseCases {
  readonly listDayHighlights: ListDayHighlights;
}

const HomeContext = createContext<HomeUseCases | null>(null);

export function HomeDependenciesProvider(props: { readonly repository?: DayHighlightRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listDayHighlights: createListDayHighlights({ repository: repository ?? createFakeDayHighlightRepository() }) }), [repository]);
  return <HomeContext.Provider value={useCases}>{props.children}</HomeContext.Provider>;
}

export function useHomeUseCases(): HomeUseCases {
  const value = useContext(HomeContext);
  if (!value) throw new Error('HomeDependenciesProvider ausente');
  return value;
}

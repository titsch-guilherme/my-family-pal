// Composição do módulo goals. Enquanto não houver contrato HTTP, usa sempre o adaptador fake.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeGoalRepository } from '../adapters/outbound/fake-goal-repository.ts';
import { createListGoals, type ListGoals } from '../application/list-goals.ts';
import type { GoalRepository } from '../domain/goal-repository.ts';

export interface GoalsUseCases {
  readonly listGoals: ListGoals;
}

const GoalsContext = createContext<GoalsUseCases | null>(null);

export function GoalsDependenciesProvider(props: { readonly repository?: GoalRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listGoals: createListGoals({ repository: repository ?? createFakeGoalRepository() }) }), [repository]);
  return <GoalsContext.Provider value={useCases}>{props.children}</GoalsContext.Provider>;
}

export function useGoalsUseCases(): GoalsUseCases {
  const value = useContext(GoalsContext);
  if (!value) throw new Error('GoalsDependenciesProvider ausente');
  return value;
}

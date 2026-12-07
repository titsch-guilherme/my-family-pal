// Composição do módulo workouts. Enquanto não houver contrato HTTP, usa sempre o adaptador fake.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeWorkoutRepository } from '../adapters/outbound/fake-workout-repository.ts';
import { createListWorkouts, type ListWorkouts } from '../application/list-workouts.ts';
import type { WorkoutRepository } from '../domain/workout-repository.ts';

export interface WorkoutsUseCases {
  readonly listWorkouts: ListWorkouts;
}

const WorkoutsContext = createContext<WorkoutsUseCases | null>(null);

export function WorkoutsDependenciesProvider(props: { readonly repository?: WorkoutRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listWorkouts: createListWorkouts({ repository: repository ?? createFakeWorkoutRepository() }) }), [repository]);
  return <WorkoutsContext.Provider value={useCases}>{props.children}</WorkoutsContext.Provider>;
}

export function useWorkoutsUseCases(): WorkoutsUseCases {
  const value = useContext(WorkoutsContext);
  if (!value) throw new Error('WorkoutsDependenciesProvider ausente');
  return value;
}

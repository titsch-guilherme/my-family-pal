// The muscles of the family's exercises, kept in the query cache of the app: when the assistant changes something, it marks
// every query as stale, and these go with them (DIV-2934). Their key is not one of the module's (`keys`), because every
// command of the module reads those again, and these would be asked for each time.

import type { QueryClient } from '@tanstack/react-query';
import type { KeptMuscles } from '../../domain/library-gateway.ts';
import type { ExerciseMuscles } from '../../domain/workouts.ts';

const keyOf = (exerciseId: string) => ['health-family-muscles', exerciseId] as const;

export const createQueryKeptMuscles = (cache: QueryClient): KeptMuscles => ({
  get: (exerciseId) => {
    const kept = cache.getQueryState<ExerciseMuscles>(keyOf(exerciseId));
    return kept && !kept.isInvalidated ? kept.data : undefined;
  },
  set: (exerciseId, muscles) => void cache.setQueryData<ExerciseMuscles>(keyOf(exerciseId), muscles),
  delete: (exerciseId) => cache.removeQueries({ queryKey: keyOf(exerciseId), exact: true }),
});

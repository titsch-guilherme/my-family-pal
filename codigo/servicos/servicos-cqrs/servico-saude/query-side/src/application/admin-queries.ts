// The operators' queries on the workouts, the plan, the goals and the progress of a member (RF-BKO-API-009): the family's own.
// All of it is health data: without an open reveal, only that it is hidden (RN-BKO-VISAO-005).

import { assertFamilyExists, familyMember } from '../domain/access.ts';
import { hiddenFrom, isOpen, type Viewer } from '../domain/reveal.ts';
import type { WriteModelSource } from '../ports/read-model.ts';
import { createQueryHandlers, type Caller, type QueryDeps, type QueryHandlers } from './queries.ts';

/** Only the session in progress comes from the write model, and no operator asks for it. */
const NO_WRITE_MODEL: WriteModelSource = {
  get: () => Promise.reject(new Error('The management queries do not read the write model.')),
  list: () => Promise.reject(new Error('The management queries do not read the write model.')),
};

interface OfFamily {
  readonly familyId: string;
}

export const createAdminQueries = ({ read, clock }: Pick<QueryDeps, 'read' | 'clock'>) => {
  const family = createQueryHandlers({ read, clock, source: NO_WRITE_MODEL, actsAs: 'team' });

  const revealed =
    <Q extends OfFamily, R>(memberOf: (q: Q) => string | undefined | Promise<string | undefined>, handle: (caller: Caller, q: Q) => Promise<R>) =>
    async (caller: Caller, q: Q, viewer: Viewer) => {
      const directory = (await read.getDirectory(q.familyId))?.directory;
      assertFamilyExists(directory);
      const memberId = await memberOf(q);
      // No such workout or goal: the query answers its own 404, or that the projection is behind.
      if (memberId === undefined) return handle(caller, q);
      familyMember(directory, memberId);
      const open = isOpen(await read.getReveal(q.familyId, memberId, viewer.operatorId), viewer, clock.now());
      return open ? handle(caller, q) : hiddenFrom(viewer, memberId);
    };
  const ofMember = ({ memberId }: { readonly memberId: string }) => memberId;
  type Query<N extends keyof QueryHandlers> = Parameters<QueryHandlers[N]>[1];

  return {
    listWorkouts: revealed(ofMember, family.listWorkouts),
    getWorkout: revealed(async ({ familyId, workoutId }: Query<'getWorkout'>) => (await read.get(familyId, 'WORKOUT', workoutId))?.memberId, family.getWorkout),
    getWorkoutPlan: revealed(ofMember, family.getWorkoutPlan),
    listGoals: revealed(ofMember, family.listGoals),
    getGoal: revealed(async ({ familyId, goalId }: Query<'getGoal'>) => (await read.get(familyId, 'GOAL', goalId))?.memberId, family.getGoal),
    getProgressHistory: revealed(ofMember, family.getProgressHistory),
    listBodyAssessments: revealed(ofMember, family.listBodyAssessments),
  };
};

export type AdminQueries = ReturnType<typeof createAdminQueries>;

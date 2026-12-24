import { ForbiddenError } from '@mfp/service-kit/errors';
import { assertAccess } from './access.ts';
import type { DirectoryMember, FamilyDirectory } from './model.ts';
import type { Work } from './work.ts';

// Set defaults of a member (RN-SAU-TREINO-019, DEC-1150). Whoever sees the member's workouts reads them; only the adult
// changes their own, and a guardian those of a dependent. The limits of each value are in the contract.

export interface TrainingDefaultsInput {
  readonly memberId: string;
  readonly sets: number;
  readonly reps: number;
  readonly durationSeconds: number;
  readonly restSeconds: number;
}

/** CMD-SetTrainingDefaults (RF-SAU-TREINO-019). The four values are saved together; no workout changes. */
export const setTrainingDefaults = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: TrainingDefaultsInput) => {
  const target = assertAccess(directory, actor, input.memberId, 'manage-not-dependent');
  if (target.kind === 'adult' && target.memberId !== actor.memberId) {
    throw new ForbiddenError('Cada adulto muda os próprios padrões de treino.', 'own-training-defaults-only');
  }
  const { memberId, sets, reps, durationSeconds, restSeconds } = input;
  work.put({
    kind: 'TRAININGDEFAULTS',
    id: memberId,
    familyId: work.familyId,
    memberId,
    version: work.get('TRAININGDEFAULTS', memberId)?.version ?? 0,
    sets,
    reps,
    durationSeconds,
    restSeconds,
    updatedBy: actor.memberId,
    updatedAt: work.now,
  });
  work.emit('TrainingDefaultsSet', { memberId, updatedBy: actor.memberId }, memberId, memberId);
  return { memberId };
};

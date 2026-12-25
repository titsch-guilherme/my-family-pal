import { DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import { baseExercise, timerModeOf, type Equipment, type LogType, type MuscleGroup, type TimerMode } from './catalogs.ts';
import type { CustomExercise, DirectoryMember, ExerciseVideo } from './model.ts';
import type { Work } from './work.ts';

/** What the rules need of an exercise of the library, base or custom (RN-SAU-EXERCICIO-001, -002). */
export interface ExerciseInfo {
  readonly exerciseId: string;
  readonly origin: 'base' | 'family';
  /** Custom name; base exercises are named from the catalog in the reader's language. */
  readonly customName: string | null;
  readonly logType: LogType;
  readonly equipment: Equipment;
  readonly primaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly status: 'active' | 'inactive';
  readonly createdBy: string | null;
}

/** Looks up an exercise in the base catalog or among the family's custom exercises the command read. */
export const findExercise = (work: Work, exerciseId: string): ExerciseInfo | undefined => {
  const base = baseExercise(exerciseId);
  if (base) {
    return {
      exerciseId,
      origin: 'base',
      customName: null,
      logType: base.logType,
      equipment: base.equipment,
      primaryMuscles: base.primaryMuscles,
      secondaryMuscles: base.secondaryMuscles,
      status: base.status,
      createdBy: null,
    };
  }
  const custom = work.get('EXERCISE', exerciseId);
  if (!custom) return undefined;
  return {
    exerciseId,
    origin: 'family',
    customName: custom.name,
    logType: custom.logType,
    equipment: custom.equipment,
    primaryMuscles: custom.primaryMuscles,
    secondaryMuscles: custom.secondaryMuscles,
    status: 'active',
    createdBy: custom.createdBy,
  };
};

export const requireExercise = (work: Work, exerciseId: string, pointer: string): ExerciseInfo => {
  const info = findExercise(work, exerciseId);
  if (!info) {
    throw new DomainError('exercise-not-found', 'Exercício não encontrado na biblioteca.', 422, [
      { pointer, detail: 'exercício inexistente' },
    ]);
  }
  return info;
};

const distinct = <T>(values: ReadonlyArray<T>): T[] => [...new Set(values)];

/** Name: 1 to 80 characters after trimming (RN-SAU-EXERCICIO-002). */
const exerciseName = (raw: string): string => {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length === 0 || name.length > 80) {
    throw new DomainError('invalid-exercise-name', 'O nome deve ter de 1 a 80 caracteres.', 422, [
      { pointer: '/name', detail: 'obrigatório' },
    ]);
  }
  return name;
};

export interface CustomExerciseInput {
  readonly name: string;
  readonly primaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly equipment: Equipment;
  readonly logType: LogType;
  readonly timerMode?: TimerMode;
  readonly duplicatedFrom?: string;
}

/** CMD-CreateCustomExercise (RF-SAU-EXERCICIO-003): adults and dependents with an account; belongs to the family. */
export const createCustomExercise = (work: Work, actor: DirectoryMember, input: CustomExerciseInput): { exerciseId: string } => {
  if (input.duplicatedFrom) requireExercise(work, input.duplicatedFrom, '/duplicatedFrom');
  const exerciseId = work.ctx.newId();
  const timerMode = timerModeOf(input.logType, input.timerMode);
  const doc: CustomExercise = {
    kind: 'EXERCISE',
    id: exerciseId,
    familyId: work.familyId,
    memberId: null,
    version: 0,
    name: exerciseName(input.name),
    primaryMuscles: distinct(input.primaryMuscles),
    secondaryMuscles: distinct(input.secondaryMuscles).filter((m) => !input.primaryMuscles.includes(m)),
    equipment: input.equipment,
    logType: input.logType,
    ...(timerMode ? { timerMode } : {}),
    duplicatedFrom: input.duplicatedFrom ?? null,
    createdBy: actor.memberId,
    createdAt: work.now,
    updatedAt: work.now,
  };
  work.put(doc);
  work.emit('CustomExerciseCreated', { exerciseId, createdBy: actor.memberId }, null, exerciseId);
  return { exerciseId };
};

/** Custom exercise the actor may edit or delete (RN-SAU-EXERCICIO-003, -005); base exercises are read-only. */
const editableCustom = (work: Work, actor: DirectoryMember, exerciseId: string): CustomExercise => {
  if (baseExercise(exerciseId)) {
    throw new DomainError(
      'base-exercise-not-editable',
      'Exercícios da biblioteca base não são editados nem excluídos; duplique como exercício da família.',
      422,
    );
  }
  const custom = work.get('EXERCISE', exerciseId);
  if (!custom) throw new NotFoundError('Exercício não encontrado.', 'exercise-not-found');
  if (actor.kind === 'dependent' && custom.createdBy !== actor.memberId) {
    throw new ForbiddenError('O dependente altera só os exercícios que criou.', 'dependent-own-exercises-only');
  }
  return custom;
};

export interface CustomExercisePatch {
  readonly name?: string;
  readonly primaryMuscles?: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles?: ReadonlyArray<MuscleGroup>;
  readonly equipment?: Equipment;
  readonly logType?: LogType;
  readonly timerMode?: TimerMode;
}

/** CMD-UpdateCustomExercise (RF-SAU-EXERCICIO-004): workouts show the new name; sessions keep the old one. */
export const updateCustomExercise = (work: Work, actor: DirectoryMember, exerciseId: string, patch: CustomExercisePatch) => {
  const current = editableCustom(work, actor, exerciseId);
  const primaryMuscles = distinct(patch.primaryMuscles ?? current.primaryMuscles);
  const logType = patch.logType ?? current.logType;
  const { timerMode: before, ...rest } = current;
  // Out of distance and time, always a stopwatch, a mode nobody chose does not stay: the default of the new type does.
  const timerMode = timerModeOf(logType, patch.timerMode ?? (logType === current.logType ? before : undefined));
  work.put({
    ...rest,
    name: patch.name !== undefined ? exerciseName(patch.name) : current.name,
    primaryMuscles,
    secondaryMuscles: distinct(patch.secondaryMuscles ?? current.secondaryMuscles).filter((m) => !primaryMuscles.includes(m)),
    equipment: patch.equipment ?? current.equipment,
    logType,
    ...(timerMode ? { timerMode } : {}),
    updatedAt: work.now,
  });
  work.emit('CustomExerciseUpdated', { exerciseId }, null, exerciseId);
  return { exerciseId };
};

/**
 * CMD-DeleteCustomExercise (RF-SAU-EXERCICIO-004, RN-SAU-EXERCICIO-005): leaves the workouts that use it (the command
 * read every workout of the family) and keeps sessions, history and records with the name of the time.
 */
export const deleteCustomExercise = (work: Work, actor: DirectoryMember, exerciseId: string) => {
  // RN-SAU-EXERCICIO-003: a dependent creates and edits own exercises but does not delete; deleting changes the
  // workouts of every member (cr01 SAU-015).
  if (actor.kind === 'dependent') throw new ForbiddenError('Só um adulto exclui exercícios da família.', 'dependent-not-allowed');
  editableCustom(work, actor, exerciseId);
  const removedFrom: string[] = [];
  for (const workout of work.all('WORKOUT')) {
    if (!workout.exercises.some((e) => e.exerciseId === exerciseId)) continue;
    const exercises = workout.exercises.filter((e) => e.exerciseId !== exerciseId);
    if (exercises.length === 0) {
      // A workout needs one exercise (RN-SAU-TREINO-004): the family edits or deletes that workout first.
      throw new DomainError(
        'exercise-is-only-exercise-of-workout',
        'O exercício é o único de um treino; edite ou exclua o treino antes.',
        409,
        [{ pointer: '/exerciseId', detail: workout.id }],
      );
    }
    work.put({ ...workout, exercises: dissolveBrokenSupersets(exercises), updatedAt: work.now, updatedBy: actor.memberId });
    removedFrom.push(workout.id);
  }
  work.remove('EXERCISE', exerciseId);
  work.remove('VIDEO', exerciseId);
  work.emit('CustomExerciseDeleted', { exerciseId, removedFromWorkoutIds: removedFrom }, null, exerciseId);
  return { exerciseId, removedFromWorkoutIds: removedFrom, removedFromWorkoutCount: removedFrom.length };
};

/**
 * CMD-SetExerciseVideo (RF-SAU-EXERCICIO-007, RN-SAU-EXERCICIO-009): one YouTube link per exercise and family, for every
 * member to see; only adults add, change or take it out (`url: null`). `normalize` answers the form kept, or `null` for a
 * link that is not accepted (`@mfp/contracts/health/video-link`, given by the application layer).
 */
export const setExerciseVideo = (
  work: Work,
  actor: DirectoryMember,
  exerciseId: string,
  url: string | null,
  normalize: (url: string) => string | null,
): { exerciseId: string } => {
  if (actor.kind === 'dependent') throw new ForbiddenError('Só um adulto muda o vídeo do exercício.', 'dependent-not-allowed');
  if (!findExercise(work, exerciseId)) throw new NotFoundError('Exercício não encontrado.', 'exercise-not-found');
  const link = url === null ? null : normalize(url);
  if (url !== null && link === null) {
    throw new DomainError('invalid-video-link', 'Use um link do YouTube.', 422, [{ pointer: '/url', detail: 'link não aceito' }]);
  }
  const current = work.get('VIDEO', exerciseId);
  // The same link again, or nothing to take out: who added it and when stay.
  if ((current?.video?.url ?? null) === link) return { exerciseId };
  const doc: ExerciseVideo = {
    kind: 'VIDEO',
    id: exerciseId,
    familyId: work.familyId,
    memberId: null,
    version: 0,
    video: link === null ? null : { url: link, addedBy: actor.memberId, addedAt: work.now },
    updatedBy: actor.memberId,
    updatedAt: work.now,
  };
  work.put(doc);
  work.emit('ExerciseVideoSet', { exerciseId }, null, exerciseId);
  return { exerciseId };
};

/** A superset left with one exercise is no superset (RN-SAU-TREINO-013: 2 to 4). */
export const dissolveBrokenSupersets = <E extends { readonly supersetGroup: number | null }>(exercises: ReadonlyArray<E>): E[] => {
  const sizes = new Map<number, number>();
  for (const e of exercises) if (e.supersetGroup !== null) sizes.set(e.supersetGroup, (sizes.get(e.supersetGroup) ?? 0) + 1);
  return exercises.map((e) => (e.supersetGroup !== null && (sizes.get(e.supersetGroup) ?? 0) < 2 ? { ...e, supersetGroup: null } : e));
};

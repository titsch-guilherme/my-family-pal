import { DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import { assertAccess, type Access } from './access.ts';
import { requireExercise, type ExerciseInfo } from './exercises.ts';
import {
  DEFAULT_DURATION_SECONDS,
  DEFAULT_REPS,
  DEFAULT_REST_SECONDS,
  WEEKDAYS,
  type DirectoryMember,
  type FamilyDirectory,
  type Plan,
  type PlanDay,
  type PlanPosition,
  type TargetSet,
  type Workout,
  type WorkoutExercise,
} from './model.ts';
import type { Work } from './work.ts';

const invalid = (code: string, message: string, pointer?: string): DomainError =>
  new DomainError(code, message, 422, pointer ? [{ pointer, detail: message }] : undefined);

/** Workout name: 1 to 60 characters (RN-SAU-TREINO-001); names may repeat (RN-SAU-TREINO-004). */
const workoutName = (raw: string): string => {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length === 0 || name.length > 60) throw invalid('invalid-workout-name', 'O nome deve ter de 1 a 60 caracteres.', '/name');
  return name;
};

export interface WorkoutExerciseInput {
  readonly exerciseId: string;
  readonly sets: ReadonlyArray<TargetSet>;
  readonly restSeconds?: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
}

const isTimed = (info: ExerciseInfo): boolean => info.logType === 'duration' || info.logType === 'distance_duration';

/** The target of a set follows the exercise's log type (RN-SAU-TREINO-003, RN-SAU-EXERCICIO-002). */
const targetSet = (info: ExerciseInfo, set: TargetSet, pointer: string): TargetSet => {
  const byDuration = isTimed(info);
  if (byDuration ? set.durationSeconds === undefined : set.reps === undefined) {
    throw invalid('set-target-required', 'Informe repetições ou duração.', pointer);
  }
  return {
    ...(byDuration ? { durationSeconds: set.durationSeconds as number } : { reps: set.reps as number }),
    ...(set.loadKg !== undefined && !byDuration ? { loadKg: set.loadKg } : {}),
  };
};

/**
 * Supersets: 2 to 4 consecutive exercises with the same group (RN-SAU-TREINO-013). Groups are renumbered 1..n in
 * order, so moving a superset as a block keeps it valid. In a session, an exercise swapped after some sets shares the
 * place of the one that took it, so it does not count towards the 4.
 */
export const normalizeSupersets = <E extends { readonly supersetGroup: number | null; readonly replaced?: boolean }>(exercises: ReadonlyArray<E>): E[] => {
  const seen = new Set<number>();
  const renumber = new Map<number, number>();
  exercises.forEach((e, index) => {
    const group = e.supersetGroup;
    if (group === null) return;
    const previous = index > 0 ? exercises[index - 1]?.supersetGroup : null;
    if (seen.has(group) && previous !== group) {
      throw invalid(
        'superset-not-consecutive',
        'Os exercícios de um superset ficam juntos. Mova-os para ficarem em sequência.',
        `/exercises/${index}/supersetGroup`,
      );
    }
    seen.add(group);
    if (!renumber.has(group)) renumber.set(group, renumber.size + 1);
  });
  for (const group of seen) {
    const members = exercises.filter((e) => e.supersetGroup === group);
    if (members.length < 2 || members.filter((e) => !e.replaced).length > 4) throw invalid('superset-size', 'Um superset tem de 2 a 4 exercícios.', '/exercises');
  }
  return exercises.map((e) => (e.supersetGroup === null ? e : { ...e, supersetGroup: renumber.get(e.supersetGroup) ?? null }));
};

/**
 * An exercise saved in the workout may have changed its log type since (a review of the catalog, or the family editing
 * its own exercise). The app sends back the targets it read, of the old type; they become the default target of the new
 * one (DEC-645), so the rest of the workout can still be saved. An exercise that was not in the workout, or whose saved
 * targets already follow the log type, gets no such help.
 */
const retarget = (info: ExerciseInfo, sets: ReadonlyArray<TargetSet>, saved: ReadonlyArray<WorkoutExercise>): ReadonlyArray<TargetSet> => {
  const follows = (set: TargetSet) => (isTimed(info) ? set.durationSeconds : set.reps) !== undefined;
  const outdated = saved.some((e) => e.exerciseId === info.exerciseId && !e.sets.every(follows));
  if (!outdated) return sets;
  return sets.map((set) => (follows(set) ? set : isTimed(info) ? { durationSeconds: DEFAULT_DURATION_SECONDS } : { reps: DEFAULT_REPS }));
};

/**
 * Validates the exercises of a workout against the library (RN-SAU-TREINO-003, -004, -013, -015). `saved` are the ones
 * the workout has today.
 */
export const workoutExercises = (
  work: Work,
  input: ReadonlyArray<WorkoutExerciseInput>,
  saved: ReadonlyArray<WorkoutExercise> = [],
): WorkoutExercise[] => {
  if (input.length === 0) throw invalid('workout-without-exercises', 'Adicione ao menos um exercício.', '/exercises');
  const exercises = input.map((e, i): WorkoutExercise => {
    const info = requireExercise(work, e.exerciseId, `/exercises/${i}/exerciseId`);
    if (e.sets.length === 0) throw invalid('set-target-required', 'Informe repetições ou duração.', `/exercises/${i}/sets`);
    return {
      exerciseId: e.exerciseId,
      sets: retarget(info, e.sets, saved).map((s, j) => targetSet(info, s, `/exercises/${i}/sets/${j}`)),
      restSeconds: e.restSeconds ?? DEFAULT_REST_SECONDS,
      supersetGroup: e.supersetGroup ?? null,
      ...(e.note ? { note: e.note } : {}),
    };
  });
  return normalizeSupersets(exercises);
};

export interface WorkoutInput {
  readonly name: string;
  readonly estimatedMinutes?: number;
  readonly exercises: ReadonlyArray<WorkoutExerciseInput>;
}

/** Where a new workout goes in the active plan (RN-SAU-TREINO-017): the end of the cycle or a day of the week. */
export type PlanPlacement = { readonly cycle: 'end' } | { readonly weekday: PlanDay['weekday'] };

/** The longest cycle a plan may have (RN-SAU-TREINO-010). */
const MAX_CYCLE = 28;

/**
 * The new workout takes its place in the member's active plan (RN-SAU-TREINO-017). A weekday that already has a workout
 * changes to the new one, keeping its time, and the previous workout becomes free. Without an active plan (it may have
 * been archived meanwhile) the workout is free.
 */
const placeInPlan = (work: Work, workout: Workout, placement: PlanPlacement): void => {
  const plan = work.all('PLAN', workout.memberId).find((p) => p.active);
  if (!plan) return;
  let next: Plan;
  if ('cycle' in placement) {
    if (plan.model !== 'cycle') throw invalid('plan-placement-invalid', 'O plano semanal pede o dia da semana do treino.', '/placement');
    const cycle = plan.cycle ?? [];
    if (cycle.length >= MAX_CYCLE) throw invalid('plan-cycle-full', `O plano de treino vai até ${MAX_CYCLE} dias.`, '/placement');
    next = { ...plan, cycle: [...cycle, { workoutId: workout.id }], updatedAt: work.now };
  } else {
    if (plan.model !== 'weekly') throw invalid('plan-placement-invalid', 'No plano por estrutura o treino entra no fim do ciclo.', '/placement');
    next = {
      ...plan,
      days: (plan.days ?? []).map((d) => (d.weekday === placement.weekday ? { ...d, workoutId: workout.id } : d)),
      updatedAt: work.now,
    };
  }
  work.put(next);
  work.emit('WorkoutPlanSet', { planId: plan.id, memberId: plan.memberId, model: plan.model, deactivatedPlanId: null }, plan.memberId, plan.id);
};

/**
 * CMD-CreateWorkout (RF-SAU-TREINO-003, -008, -009): for a member the actor may manage; author recorded. With a
 * `placement` it also enters the active plan, in the same transaction (RN-SAU-TREINO-017); without one it is free.
 */
export const createWorkout = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  memberId: string,
  input: WorkoutInput & { readonly placement?: PlanPlacement },
): Workout => {
  assertAccess(directory, actor, memberId);
  const workout: Workout = {
    kind: 'WORKOUT',
    id: work.ctx.newId(),
    familyId: work.familyId,
    memberId,
    version: 0,
    name: workoutName(input.name),
    estimatedMinutes: input.estimatedMinutes ?? null,
    exercises: workoutExercises(work, input.exercises),
    createdBy: actor.memberId,
    updatedBy: actor.memberId,
    createdAt: work.now,
    updatedAt: work.now,
    copiedFrom: null,
    copiedFromMemberId: null,
  };
  work.put(workout);
  work.emit(
    'WorkoutCreated',
    { workoutId: workout.id, memberId, name: workout.name, exerciseCount: workout.exercises.length, copiedFrom: null },
    memberId,
    workout.id,
  );
  if (input.placement) placeInPlan(work, workout, input.placement);
  return workout;
};

/** The workout and the check that the actor manages its member. */
export const managedWorkout = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  workoutId: string,
  access: Access = 'manage',
): Workout => {
  const workout = work.get('WORKOUT', workoutId);
  if (!workout) throw new NotFoundError('Treino não encontrado.', 'workout-not-found');
  assertAccess(directory, actor, workout.memberId, access);
  return workout;
};

/** CMD-UpdateWorkout (RF-SAU-TREINO-004, -011 to -015): sessions already saved do not change (RN-SAU-TREINO-006). */
export const updateWorkout = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  workoutId: string,
  input: WorkoutInput,
): Workout => {
  const current = managedWorkout(work, directory, actor, workoutId);
  const workout: Workout = {
    ...current,
    name: workoutName(input.name),
    estimatedMinutes: input.estimatedMinutes ?? null,
    exercises: workoutExercises(work, input.exercises, current.exercises),
    updatedBy: actor.memberId,
    updatedAt: work.now,
  };
  work.put(workout);
  work.emit('WorkoutUpdated', { workoutId, memberId: workout.memberId, exerciseCount: workout.exercises.length }, workout.memberId, workoutId);
  return workout;
};

/** CMD-DeleteWorkout (RF-SAU-TREINO-005, RN-SAU-TREINO-007): leaves the plans (rest day); sessions stay. */
export const deleteWorkout = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, workoutId: string) => {
  const workout = managedWorkout(work, directory, actor, workoutId);
  for (const plan of work.all('PLAN', workout.memberId)) {
    const uses = plan.days?.some((d) => d.workoutId === workoutId) || plan.cycle?.some((p) => p.workoutId === workoutId);
    if (!uses) continue;
    work.put({
      ...plan,
      days: plan.days?.map((d) => (d.workoutId === workoutId ? { ...d, workoutId: null, time: null } : d)) ?? null,
      cycle: plan.cycle?.map((p) => (p.workoutId === workoutId ? { workoutId: null } : p)) ?? null,
      updatedAt: work.now,
    });
  }
  work.remove('WORKOUT', workoutId);
  work.emit('WorkoutDeleted', { workoutId, memberId: workout.memberId }, workout.memberId, workoutId);
  return { workoutId };
};

export interface PlanInput {
  readonly name: string;
  readonly model: 'weekly' | 'cycle';
  readonly days?: ReadonlyArray<PlanDay>;
  readonly cycle?: ReadonlyArray<PlanPosition>;
}

/** Plan contents, checked against the member's workouts (RN-SAU-TREINO-005, -010). */
const planContents = (work: Work, memberId: string, input: PlanInput) => {
  const own = (workoutId: string | null, pointer: string) => {
    if (workoutId !== null && work.get('WORKOUT', workoutId)?.memberId !== memberId) {
      throw invalid('plan-workout-not-found', 'O plano só usa treinos do próprio membro.', pointer);
    }
  };
  const name = input.name.trim();
  if (name.length === 0 || name.length > 60) throw invalid('invalid-plan-name', 'O nome deve ter de 1 a 60 caracteres.', '/plan/name');
  if (input.model === 'weekly') {
    const days = input.days ?? [];
    if (days.length !== 7 || WEEKDAYS.some((w) => days.filter((d) => d.weekday === w).length !== 1)) {
      throw invalid('plan-days-invalid', 'O plano semanal tem os sete dias da semana, um de cada.', '/plan/days');
    }
    days.forEach((d, i) => own(d.workoutId, `/plan/days/${i}/workoutId`));
    if (days.every((d) => d.workoutId === null)) throw invalid('plan-without-workouts', 'Adicione ao menos um treino ao plano.', '/plan/days');
    const ordered = WEEKDAYS.map((w) => days.find((d) => d.weekday === w) as PlanDay).map((d) => ({
      weekday: d.weekday,
      workoutId: d.workoutId,
      time: d.workoutId === null ? null : (d.time ?? null),
    }));
    return { name, days: ordered, cycle: null };
  }
  const cycle = input.cycle ?? [];
  if (cycle.length === 0) throw invalid('plan-without-workouts', 'Adicione ao menos um treino ao plano.', '/plan/cycle');
  cycle.forEach((p, i) => own(p.workoutId, `/plan/cycle/${i}/workoutId`));
  if (cycle.every((p) => p.workoutId === null)) throw invalid('plan-without-workouts', 'Adicione ao menos um treino ao plano.', '/plan/cycle');
  return { name, days: null, cycle: cycle.map((p) => ({ workoutId: p.workoutId })) };
};

type Cycle = NonNullable<Plan['cycle']>;

/**
 * Where the last position done goes when the cycle changes: it follows the workout it pointed to (RN-SAU-TREINO-010,
 * -018), so the next workout is the one after it in the new order. A workout that repeats keeps its turn (first, second…).
 * A position whose workout was swapped for another in place stays; one whose workout left passes to the previous workout.
 */
const followedPosition = (before: Cycle, last: number | null, after: Cycle): number | null => {
  if (last === null || last >= before.length) return null;
  const same = (i: number, j: number): boolean => before[i]?.workoutId === after[j]?.workoutId;
  // The part before the change keeps its numbers, and the part after it moves along with the size of the cycle.
  const shift = after.length - before.length;
  const until = Math.min(before.length, after.length);
  let head = 0;
  while (head < until && same(head, head)) head += 1;
  if (last < head) return last;
  let tail = 0;
  while (tail < until - head && same(before.length - 1 - tail, after.length - 1 - tail)) tail += 1;
  if (last >= before.length - tail) return last + shift;

  // One position changed (what the apps save each time): what happened to it is known, even when the workout repeats.
  const from = before.slice(head, before.length - tail);
  const to = after.slice(head, after.length - tail);
  if (to.length === 0) return head === 0 ? after.length - 1 : head - 1;
  if (from.length === 1 && to.length === 1) return last;
  if (from.length === to.length) {
    const size = from.length;
    const at = last - head;
    const movedToEnd = from.every((p, i) => p.workoutId === to[(i + size - 1) % size]?.workoutId);
    const movedToStart = from.every((p, i) => p.workoutId === to[(i + 1) % size]?.workoutId);
    if (movedToEnd !== movedToStart) return head + ((at + (movedToEnd ? size - 1 : 1)) % size);
  }

  // Several changes at once, or a move that can be read both ways: by the workout and its turn.
  const turnsOf = (workoutId: string): number[] => after.flatMap((p, i) => (p.workoutId === workoutId ? [i] : []));
  for (let step = 0; step < before.length; step += 1) {
    const at = (last - step + before.length) % before.length;
    const workoutId = before[at]?.workoutId;
    if (!workoutId) continue;
    const turns = turnsOf(workoutId);
    const turn = before.slice(0, at).filter((p) => p.workoutId === workoutId).length;
    if (turns.length > 0) return turns[Math.min(turn, turns.length - 1)] ?? null;
    if (step === 0 && shift === 0) return last;
  }
  return null;
};

/**
 * CMD-SetWorkoutPlan (RF-SAU-TREINO-006, -010): creates, changes or reactivates a plan; it becomes the only active one.
 * No reminder is scheduled in this phase (SAU-P-03): the only effect besides the state is `WorkoutPlanSet`.
 */
export const setWorkoutPlan = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  memberId: string,
  planId: string | undefined,
  input: PlanInput,
): Plan => {
  assertAccess(directory, actor, memberId);
  const contents = planContents(work, memberId, input);
  const existing = planId ? work.get('PLAN', planId) : undefined;
  if (planId && (!existing || existing.memberId !== memberId)) throw new NotFoundError('Plano não encontrado.', 'plan-not-found');
  const previous = work.all('PLAN', memberId).find((p) => p.active && p.id !== planId);
  if (previous) work.put({ ...previous, active: false, updatedAt: work.now });
  const plan: Plan = {
    kind: 'PLAN',
    id: existing?.id ?? work.ctx.newId(),
    familyId: work.familyId,
    memberId,
    version: existing?.version ?? 0,
    ...contents,
    model: input.model,
    active: true,
    lastPosition: contents.cycle && existing?.cycle ? followedPosition(existing.cycle, existing.lastPosition, contents.cycle) : null,
    createdBy: existing?.createdBy ?? actor.memberId,
    createdAt: existing?.createdAt ?? work.now,
    updatedAt: work.now,
    copiedFrom: existing?.copiedFrom ?? null,
  };
  work.put(plan);
  work.emit(
    'WorkoutPlanSet',
    { planId: plan.id, memberId, model: plan.model, deactivatedPlanId: previous?.id ?? null },
    memberId,
    plan.id,
  );
  return plan;
};

/** The plan and the check that the actor manages its member. */
const managedPlan = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, planId: string): Plan => {
  const plan = work.get('PLAN', planId);
  if (!plan) throw new NotFoundError('Plano não encontrado.', 'plan-not-found');
  assertAccess(directory, actor, plan.memberId);
  return plan;
};

const planNeedsAWorkout = (): DomainError =>
  new DomainError('plan-needs-a-workout', 'O plano de treino precisa de ao menos um treino. Para deixar de seguir o plano, arquive-o.', 422);

/**
 * CMD-RemoveWorkoutFromPlan (RF-SAU-TREINO-017, RN-SAU-TREINO-018): the workout leaves the plan and becomes free, with
 * its sessions. In a cycle the position leaves and the next ones are renumbered; the last position done follows the
 * workout it pointed to (when it is the position taken out, it passes to the previous one). In a weekly plan the day
 * becomes a rest day. Taking out the last workout is refused (the app offers to archive the plan).
 */
export const removeWorkoutFromPlan = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  input: { readonly planId: string; readonly position?: number; readonly weekday?: string },
): Plan => {
  const plan = managedPlan(work, directory, actor, input.planId);
  if (!plan.active) throw new DomainError('plan-not-active', 'Só o plano ativo tem treinos a tirar.', 409);
  let next: Plan;
  if (plan.model === 'cycle') {
    const cycle = plan.cycle ?? [];
    const at = input.position;
    if (at === undefined || at >= cycle.length || cycle[at]?.workoutId === null) {
      throw invalid('plan-position-invalid', 'Escolha um dia do ciclo que tenha treino.', '/position');
    }
    const rest = cycle.filter((_, i) => i !== at);
    if (rest.every((p) => p.workoutId === null)) throw planNeedsAWorkout();
    const last = plan.lastPosition;
    const lastPosition =
      last === null ? null : last > at ? last - 1 : last < at ? last : at === 0 ? rest.length - 1 : at - 1;
    next = { ...plan, cycle: rest, lastPosition, updatedAt: work.now };
  } else {
    const days = plan.days ?? [];
    const day = days.find((d) => d.weekday === input.weekday);
    if (!day || day.workoutId === null) throw invalid('plan-weekday-invalid', 'Escolha um dia da semana que tenha treino.', '/weekday');
    const rest = days.map((d) => (d.weekday === input.weekday ? { ...d, workoutId: null, time: null } : d));
    if (rest.every((d) => d.workoutId === null)) throw planNeedsAWorkout();
    next = { ...plan, days: rest, updatedAt: work.now };
  }
  work.put(next);
  work.emit('WorkoutPlanSet', { planId: plan.id, memberId: plan.memberId, model: plan.model, deactivatedPlanId: null }, plan.memberId, plan.id);
  return next;
};

/** CMD-ArchiveWorkoutPlan (RF-SAU-TREINO-018): the active plan goes to the saved plans; its workouts become free. */
export const archiveWorkoutPlan = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, planId: string): Plan => {
  const plan = managedPlan(work, directory, actor, planId);
  if (!plan.active) throw new DomainError('plan-not-active', 'O plano já está guardado.', 409);
  const archived: Plan = { ...plan, active: false, updatedAt: work.now };
  work.put(archived);
  work.emit('WorkoutPlanArchived', { planId, memberId: plan.memberId }, plan.memberId, planId);
  return archived;
};

/** CMD-DeleteWorkoutPlan (RF-SAU-TREINO-018): only a saved plan; its workouts stay as free workouts, with the sessions. */
export const deleteWorkoutPlan = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, planId: string) => {
  const plan = managedPlan(work, directory, actor, planId);
  if (plan.active) throw new DomainError('plan-active', 'Guarde o plano antes de excluí-lo.', 409);
  work.remove('PLAN', planId);
  work.emit('WorkoutPlanDeleted', { planId, memberId: plan.memberId }, plan.memberId, planId);
  return { planId };
};

/**
 * CMD-ChooseWorkoutPlan (RF-SAU-TREINO-018): a saved plan of the member becomes active again, with the same workouts
 * and the history; a saved plan of someone else becomes an independent copy (RN-SAU-TREINO-016, CopyWorkout). Either
 * way the plan that was active goes to the saved plans.
 */
export const chooseWorkoutPlan = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  memberId: string,
  planId: string,
): { readonly planId: string; readonly copied: boolean } => {
  assertAccess(directory, actor, memberId);
  const plan = work.get('PLAN', planId);
  if (!plan) throw new NotFoundError('Plano não encontrado.', 'plan-not-found');
  if (plan.memberId !== memberId) {
    const copy = copyWorkout(work, directory, actor, 'plan', planId, memberId);
    return { planId: copy.planId as string, copied: true };
  }
  if (plan.active) return { planId, copied: false };
  const previous = work.all('PLAN', memberId).find((p) => p.active);
  if (previous) work.put({ ...previous, active: false, updatedAt: work.now });
  work.put({ ...plan, active: true, updatedAt: work.now });
  work.emit('WorkoutPlanSet', { planId, memberId, model: plan.model, deactivatedPlanId: previous?.id ?? null }, memberId, planId);
  return { planId, copied: false };
};

/**
 * Cycle position a session of `workoutId` fulfills: the first position with that workout after the last one done,
 * wrapping around (RN-SAU-TREINO-010). Days are free: time passed does not skip positions.
 */
export const cyclePositionFor = (plan: Plan, workoutId: string): number | null => {
  const cycle = plan.cycle ?? [];
  if (cycle.length === 0) return null;
  const start = plan.lastPosition === null ? 0 : plan.lastPosition + 1;
  for (let step = 0; step < cycle.length; step += 1) {
    const position = (start + step) % cycle.length;
    if (cycle[position]?.workoutId === workoutId) return position;
  }
  return null;
};

/** Copy of a workout for another member (RN-SAU-TREINO-016); target loads blank for a dependent. */
const copyOf = (work: Work, source: Workout, actor: DirectoryMember, target: DirectoryMember): Workout => ({
  ...source,
  id: work.ctx.newId(),
  memberId: target.memberId,
  version: 0,
  exercises:
    target.kind === 'dependent'
      ? source.exercises.map((e) => ({ ...e, sets: e.sets.map(({ loadKg: _load, ...rest }) => rest) }))
      : source.exercises,
  createdBy: actor.memberId,
  updatedBy: actor.memberId,
  createdAt: work.now,
  updatedAt: work.now,
  copiedFrom: source.id,
  copiedFromMemberId: source.memberId,
});

/**
 * CMD-CopyWorkout (RF-SAU-TREINO-016): independent copy of a workout or of a plan and its workouts, for a member the
 * actor manages (a dependent only copies to himself). Sessions and records are not copied; custom exercises are shared.
 */
export const copyWorkout = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  scope: 'workout' | 'plan',
  sourceId: string,
  targetMemberId: string,
) => {
  const target = assertAccess(directory, actor, targetMemberId);
  const createdIds: string[] = [];
  let planId: string | null = null;
  let sourceMemberId: string;
  if (scope === 'workout') {
    const source = managedWorkout(work, directory, actor, sourceId);
    sourceMemberId = source.memberId;
    const copy = copyOf(work, source, actor, target);
    work.put(copy);
    createdIds.push(copy.id);
    work.emit('WorkoutCreated', { workoutId: copy.id, memberId: target.memberId, name: copy.name, exerciseCount: copy.exercises.length, copiedFrom: source.id }, target.memberId, copy.id);
  } else {
    const plan = work.get('PLAN', sourceId);
    if (!plan) throw new NotFoundError('Plano não encontrado.', 'plan-not-found');
    assertAccess(directory, actor, plan.memberId);
    sourceMemberId = plan.memberId;
    const mapping = new Map<string, string>();
    const workoutIds = [...(plan.days ?? []), ...(plan.cycle ?? [])].flatMap((p) => (p.workoutId ? [p.workoutId] : []));
    for (const workoutId of new Set(workoutIds)) {
      const source = work.get('WORKOUT', workoutId);
      if (!source) continue;
      const copy = copyOf(work, source, actor, target);
      mapping.set(workoutId, copy.id);
      work.put(copy);
      createdIds.push(copy.id);
      work.emit('WorkoutCreated', { workoutId: copy.id, memberId: target.memberId, name: copy.name, exerciseCount: copy.exercises.length, copiedFrom: source.id }, target.memberId, copy.id);
    }
    const remap = (id: string | null) => (id === null ? null : (mapping.get(id) ?? null));
    const previous = work.all('PLAN', target.memberId).find((p) => p.active);
    if (previous) work.put({ ...previous, active: false, updatedAt: work.now });
    const copy: Plan = {
      ...plan,
      id: work.ctx.newId(),
      memberId: target.memberId,
      version: 0,
      days: plan.days?.map((d) => ({ ...d, workoutId: remap(d.workoutId) })) ?? null,
      cycle: plan.cycle?.map((p) => ({ workoutId: remap(p.workoutId) })) ?? null,
      active: true,
      lastPosition: null,
      createdBy: actor.memberId,
      createdAt: work.now,
      updatedAt: work.now,
      copiedFrom: plan.id,
    };
    work.put(copy);
    createdIds.push(copy.id);
    planId = copy.id;
    work.emit('WorkoutPlanSet', { planId: copy.id, memberId: target.memberId, model: copy.model, deactivatedPlanId: previous?.id ?? null }, target.memberId, copy.id);
  }
  if (sourceMemberId !== target.memberId && actor.kind === 'dependent') {
    throw new ForbiddenError('O dependente copia só para o próprio perfil.', 'dependent-own-data-only');
  }
  work.emit('WorkoutCopied', { scope, sourceId, sourceMemberId, targetMemberId: target.memberId, createdIds }, target.memberId, sourceId);
  // Shape of `x-result` in CopyWorkout.v1.json: the copied workouts and, for a plan, the new plan.
  return { workoutIds: createdIds.filter((id) => id !== planId), planId };
};

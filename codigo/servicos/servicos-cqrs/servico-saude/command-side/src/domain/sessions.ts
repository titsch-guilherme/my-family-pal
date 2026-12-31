import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { assertAccess, type Access } from './access.ts';
import { findExercise, requireExercise, type ExerciseInfo } from './exercises.ts';
import { daysBefore, localDateOf } from './local-date.ts';
import type { DirectoryMember, FamilyDirectory, Session, SessionExercise, SessionSet, TargetSet, Workout, WorkoutExercise } from './model.ts';
import { cyclePositionFor, normalizeSupersets } from './workouts.ts';
import type { Work } from './work.ts';

const invalid = (code: string, message: string, pointer?: string): DomainError =>
  new DomainError(code, message, 422, pointer ? [{ pointer, detail: message }] : undefined);

/** Tolerance for clocks of devices a little ahead of the service's. */
const CLOCK_SKEW_MS = 5 * 60 * 1000;

const isDone = (set: SessionSet): boolean => set.completedAt !== undefined;

/** Sets done: the ones with `completedAt` (every set of a quick log gets one). */
export const doneSets = (session: Pick<Session, 'exercises'>): number =>
  session.exercises.reduce((sum, e) => sum + e.sets.filter(isDone).length, 0);

/** Volume (RN-SAU-EXECUCAO-007): load × reps of the sets done; a pair of dumbbells counts twice; no load, no volume. */
export const volumeKg = (session: Pick<Session, 'exercises'>): number =>
  Math.round(
    session.exercises.reduce(
      (sum, e) =>
        sum +
        e.sets
          .filter(isDone)
          .reduce((s, set) => s + (set.loadKg ?? 0) * (set.reps ?? 0) * (e.equipment === 'dumbbell_pair' ? 2 : 1), 0),
      0,
    ) * 10,
  ) / 10;

export interface SessionExerciseInput {
  readonly exerciseId: string;
  readonly exerciseName?: string;
  readonly sets: ReadonlyArray<SessionSet>;
  readonly restSeconds?: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
  readonly skipped?: boolean;
  readonly replacesExerciseId?: string | null;
  readonly replaced?: boolean;
}

/** The values of a set follow the exercise's log type (RN-SAU-EXECUCAO-003, RN-SAU-EXERCICIO-002). */
const followsLogType = (info: Pick<ExerciseInfo, 'logType'>, set: SessionSet): boolean =>
  info.logType === 'duration'
    ? set.durationSeconds !== undefined
    : info.logType === 'distance_duration'
      ? set.durationSeconds !== undefined || set.distanceMeters !== undefined
      : set.reps !== undefined;

const checkSetValues = (info: Pick<ExerciseInfo, 'logType'>, set: SessionSet, pointer: string): void => {
  if (!followsLogType(info, set)) throw invalid('set-values-required', 'Informe os valores da série conforme o tipo de registro do exercício.', pointer);
};

const noteOf = (note: string | undefined, pointer: string): string | undefined => {
  if (note === undefined || note.trim() === '') return undefined;
  if (note.length > 500) throw invalid('note-too-long', 'A nota tem até 500 caracteres.', pointer);
  return note;
};

/** Attributes of an exercise kept with the session (name of the time for custom ones, RN-SAU-TREINO-006). */
const snapshot = (info: ExerciseInfo, previous?: SessionExercise): Omit<SessionExercise, 'sets' | 'targets' | 'restSeconds' | 'supersetGroup'> => ({
  exerciseId: info.exerciseId,
  ...(info.customName ? { exerciseName: info.customName } : previous?.exerciseName ? { exerciseName: previous.exerciseName } : {}),
  logType: info.logType,
  equipment: info.equipment,
  primaryMuscles: info.primaryMuscles,
  secondaryMuscles: info.secondaryMuscles,
});

/**
 * Exercises sent by a client (guided draft, guided finish, quick log or correction). An exercise no longer in the
 * library (custom deleted after the session started) keeps the attributes the session already had.
 */
export const sessionExercises = (
  work: Work,
  input: ReadonlyArray<SessionExerciseInput>,
  previous: ReadonlyArray<SessionExercise>,
  options: { readonly allDone?: string } = {},
): SessionExercise[] => {
  const exercises = input.map((e, i): SessionExercise => {
    const before = previous.find((p) => p.exerciseId === e.exerciseId);
    const today: ExerciseInfo =
      findExercise(work, e.exerciseId) ??
      (before
        ? { exerciseId: e.exerciseId, origin: 'family', customName: before.exerciseName ?? e.exerciseName ?? null, logType: before.logType, equipment: before.equipment, primaryMuscles: before.primaryMuscles, secondaryMuscles: before.secondaryMuscles, status: 'active', createdBy: null }
        : requireExercise(work, e.exerciseId, `/exercises/${i}/exerciseId`));
    // The exercise may have changed its log type since the session (a review of the catalog, or the family editing its own
    // exercise): what was done with the old one stays valid, under the type the session kept (RN-SAU-TREINO-006).
    const info = before && !e.sets.filter(isDone).every((set) => followsLogType(today, set)) ? { ...today, logType: before.logType } : today;
    const indexes = new Set<number>();
    const sets = e.sets.map((set, j) => {
      if (indexes.has(set.setIndex)) throw invalid('duplicate-set-index', 'Série repetida.', `/exercises/${i}/sets/${j}/setIndex`);
      indexes.add(set.setIndex);
      const done = options.allDone !== undefined && set.completedAt === undefined ? { ...set, completedAt: options.allDone } : set;
      if (isDone(done)) checkSetValues(info, done, `/exercises/${i}/sets/${j}`);
      return done;
    });
    const note = noteOf(e.note, `/exercises/${i}/note`);
    // A client that does not say it (another browser, the phones) does not take away what the session already knew.
    const replaces = e.replacesExerciseId !== undefined ? e.replacesExerciseId : before?.replacesExerciseId;
    return {
      ...snapshot(info, before),
      sets: [...sets].sort((a, b) => a.setIndex - b.setIndex),
      targets: before?.targets ?? [],
      restSeconds: e.restSeconds ?? before?.restSeconds ?? 90,
      supersetGroup: e.supersetGroup ?? null,
      ...(note ? { note } : {}),
      ...(e.skipped ? { skipped: true } : {}),
      ...(replaces !== undefined ? { replacesExerciseId: replaces } : {}),
      ...(e.replaced ? { replaced: true } : {}),
    };
  });
  return normalizeSupersets(exercises);
};

/** The session and the check that the actor manages its member. */
export const managedSession = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  sessionId: string,
  access: Access = 'manage',
): Session => {
  const session = work.get('SESSION', sessionId);
  if (!session) throw new NotFoundError('Sessão não encontrada.', 'session-not-found');
  assertAccess(directory, actor, session.memberId, access);
  return session;
};

const notFuture = (work: Work, iso: string, pointer: string): void => {
  if (new Date(iso).getTime() > work.ctx.now.getTime() + CLOCK_SKEW_MS) {
    throw invalid('future-date', 'Informe uma data até agora.', pointer);
  }
};

/** Days back a quick log may go, today excluded (RF-SAU-TREINO-007 C05). */
const QUICK_LOG_MAX_DAYS = 30;

/** Counted in the client's calendar (DEC-120): the whole day 30 days ago is still accepted, whatever the hour. */
const notTooOld = (work: Work, iso: string, pointer: string): void => {
  if (localDateOf(iso, work.ctx.timeZone) < daysBefore(work.today, QUICK_LOG_MAX_DAYS)) {
    throw invalid('date-too-old', `Informe uma data dos últimos ${QUICK_LOG_MAX_DAYS} dias.`, pointer);
  }
};

/**
 * Suggested values of each set (RN-SAU-EXECUCAO-003): the target of the set; without a target load, the load of the
 * same set in the last completed session of the exercise; otherwise blank.
 */
const suggestedSets = (exercise: WorkoutExercise, last: ReadonlyArray<SessionSet> | undefined): SessionSet[] =>
  exercise.sets.map((target, setIndex) => {
    const previousLoad = last?.find((s) => s.setIndex === setIndex)?.loadKg;
    const loadKg = target.loadKg ?? previousLoad;
    return {
      setIndex,
      ...(target.reps !== undefined ? { reps: target.reps } : {}),
      ...(target.durationSeconds !== undefined ? { durationSeconds: target.durationSeconds } : {}),
      ...(loadKg !== undefined ? { loadKg } : {}),
    };
  });

/** Copy of the workout taken by the session at the start (RN-SAU-EXECUCAO-002). */
const fromWorkout = (work: Work, workout: Workout, lastSets: ReadonlyMap<string, ReadonlyArray<SessionSet>>): SessionExercise[] =>
  workout.exercises.map((e, i) => {
    const info = requireExercise(work, e.exerciseId, `/exercises/${i}/exerciseId`);
    return {
      ...snapshot(info),
      sets: suggestedSets(e, info.logType === 'weight_reps' ? lastSets.get(e.exerciseId) : undefined),
      targets: e.sets,
      restSeconds: e.restSeconds,
      supersetGroup: e.supersetGroup,
      ...(e.note ? { note: e.note } : {}),
    };
  });

const activeSessionOf = (work: Work, memberId: string): Session | undefined =>
  work.all('SESSION', memberId).find((s) => s.status === 'in_progress');

export interface StartInput {
  readonly memberId: string;
  readonly sessionId: string;
  readonly workoutId: string | null;
  readonly startedAt?: string;
}

/**
 * CMD-StartWorkoutSession (RF-SAU-EXECUCAO-001, -010): one session in progress per member (other members are
 * independent). The client generates `sessionId`; repeating it returns the same session (RN-SAU-EXECUCAO-010).
 */
export const startSession = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  input: StartInput,
  lastSets: ReadonlyMap<string, ReadonlyArray<SessionSet>>,
): Session => {
  assertAccess(directory, actor, input.memberId);
  const existing = work.get('SESSION', input.sessionId);
  if (existing) {
    if (existing.memberId !== input.memberId) throw new ConflictError('Sessão de outro membro.', 'session-id-conflict');
    return existing;
  }
  const active = activeSessionOf(work, input.memberId);
  if (active) {
    throw new DomainError('session-in-progress', 'Já há uma sessão em andamento: continue ou descarte.', 409, [
      { pointer: '/sessionId', detail: active.id },
    ]);
  }
  let workout: Workout | undefined;
  if (input.workoutId !== null) {
    workout = work.get('WORKOUT', input.workoutId);
    if (!workout || workout.memberId !== input.memberId) throw new NotFoundError('Treino não encontrado.', 'workout-not-found');
  }
  const startedAt = input.startedAt ?? work.now;
  notFuture(work, startedAt, '/startedAt');
  const session: Session = {
    kind: 'SESSION',
    id: input.sessionId,
    familyId: work.familyId,
    memberId: input.memberId,
    version: 0,
    status: 'in_progress',
    mode: 'guided',
    workoutId: workout?.id ?? null,
    workoutName: workout?.name ?? null,
    ...(workout ? { workoutVersion: workout.version } : {}),
    startedAt,
    finishedAt: null,
    performedAt: startedAt,
    durationMinutes: null,
    exercises: workout ? fromWorkout(work, workout, lastSets) : [],
    recordedBy: actor.memberId,
    lastActivityAt: work.now,
    revision: 1,
    planId: null,
    planPosition: null,
    createdAt: work.now,
  };
  work.put(session);
  // The marker is written with the version read (absent: must not exist), so a second concurrent start of the same
  // member fails the commit, retries and then sees this session in progress (cr01 SAU-009).
  const marker = work.get('ACTIVE', input.memberId);
  work.put({ kind: 'ACTIVE', id: input.memberId, familyId: work.familyId, memberId: input.memberId, version: marker?.version ?? 0, sessionId: session.id });
  work.emit('WorkoutSessionStarted', { sessionId: session.id, memberId: session.memberId, workoutId: session.workoutId, recordedBy: actor.memberId }, session.memberId, session.id);
  return session;
};

/** Removes the member's in-progress marker when it points to this session (Finish, Discard). */
const releaseMarker = (work: Work, memberId: string, sessionId: string): void => {
  if (work.get('ACTIVE', memberId)?.sessionId === sessionId) work.remove('ACTIVE', memberId);
};

/** Longest session the contract accepts (`durationMinutes` up to 1440 in FinishWorkoutSession's result). */
const MAX_SESSION_MINUTES = 1440;

const inProgress = (session: Session): Session => {
  if (session.status !== 'in_progress') throw new ConflictError('A sessão já foi concluída.', 'session-already-completed');
  return session;
};

/** Paused seconds of the session up to `at`, the pause still running included (RN-SAU-EXECUCAO-014). */
const pausedUntil = (session: Pick<Session, 'pausedSeconds' | 'pausedAt'> | undefined, at: string): number => {
  const closed = session?.pausedSeconds ?? 0;
  if (!session?.pausedAt) return closed;
  return closed + Math.max(0, Math.round((new Date(at).getTime() - new Date(session.pausedAt).getTime()) / 1000));
};

/**
 * Rest to start after a set (RN-SAU-EXECUCAO-005, RN-SAU-TREINO-013): the exercise's rest; inside a superset nothing
 * until the last exercise of the group, then the sum of the group's rests. The timer itself runs on the device
 * (ADR-0039); the service only answers how long.
 */
export const restAfter = (exercises: ReadonlyArray<SessionExercise>, exerciseIndex: number): number => {
  const exercise = exercises[exerciseIndex];
  if (!exercise) return 0;
  if (exercise.supersetGroup === null) return exercise.restSeconds;
  const group = exercises.filter((e) => e.supersetGroup === exercise.supersetGroup && !e.replaced);
  const last = exercises[exerciseIndex + 1]?.supersetGroup !== exercise.supersetGroup;
  return last ? group.reduce((sum, e) => sum + e.restSeconds, 0) : 0;
};

export interface LogSetInput {
  readonly sessionId: string;
  readonly exerciseIndex: number;
  readonly setIndex: number;
  readonly reps?: number;
  readonly durationSeconds?: number;
  readonly distanceMeters?: number;
  readonly loadKg?: number;
  readonly completedAt?: string;
}

/**
 * CMD-LogWorkoutSet (RF-SAU-EXECUCAO-002, -003): records the values shown and marks the set done (button, keyboard
 * send key or the row's check: the same command). A set already done is corrected; a new index adds a set.
 */
export const logSet = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: LogSetInput) => {
  const session = inProgress(managedSession(work, directory, actor, input.sessionId));
  const exercise = session.exercises[input.exerciseIndex];
  if (!exercise) throw invalid('exercise-index-out-of-range', 'Exercício fora da sessão.', '/exerciseIndex');
  if (input.setIndex > exercise.sets.length) throw invalid('set-index-out-of-range', 'Série fora da sessão.', '/setIndex');
  const set: SessionSet = {
    setIndex: input.setIndex,
    ...(input.reps !== undefined ? { reps: input.reps } : {}),
    ...(input.durationSeconds !== undefined ? { durationSeconds: input.durationSeconds } : {}),
    ...(input.distanceMeters !== undefined ? { distanceMeters: input.distanceMeters } : {}),
    ...(input.loadKg !== undefined && exercise.logType === 'weight_reps' ? { loadKg: input.loadKg } : {}),
    completedAt: input.completedAt ?? work.now,
  };
  checkSetValues(exercise, set, '/');
  const sets = [...exercise.sets.filter((s) => s.setIndex !== input.setIndex), set].sort((a, b) => a.setIndex - b.setIndex);
  const exercises = session.exercises.map((e, i) => (i === input.exerciseIndex ? { ...e, sets, skipped: false } : e)).map(({ skipped, ...e }) => (skipped ? { ...e, skipped } : e));
  // Logging a set resumes a paused workout (RN-SAU-EXECUCAO-014); correcting one already done does not.
  const corrected = exercise.sets.some((s) => s.setIndex === input.setIndex && s.completedAt);
  const resumed = session.pausedAt && !corrected ? { pausedSeconds: pausedUntil(session, work.now), pausedAt: null } : {};
  const next: Session = { ...session, ...resumed, exercises, lastActivityAt: work.now, revision: session.revision + 1 };
  work.put(next);
  return {
    sessionId: session.id,
    revision: next.revision,
    doneSetCount: doneSets(next),
    volumeKg: volumeKg(next),
    restSeconds: restAfter(exercises, input.exerciseIndex),
  };
};

export interface DraftInput {
  readonly sessionId: string;
  readonly revision: number;
  readonly exercises: ReadonlyArray<SessionExerciseInput>;
  readonly note?: string;
  readonly pausedSeconds?: number;
  readonly pausedAt?: string | null;
}

/**
 * CMD-UpdateWorkoutSessionDraft (RF-SAU-EXECUCAO-003, -005, -006, -009): the web-app sends the whole draft (swap, add,
 * skip, reorder, notes). Changes stay in the session (RN-SAU-EXECUCAO-006). An older revision is refused.
 */
export const updateDraft = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: DraftInput) => {
  const session = inProgress(managedSession(work, directory, actor, input.sessionId));
  if (input.revision <= session.revision) {
    throw new DomainError('stale-draft', 'O rascunho mudou em outro envio; leia a sessão de novo.', 409, [
      { pointer: '/revision', detail: String(session.revision) },
    ]);
  }
  const note = noteOf(input.note, '/note');
  const { note: _old, ...rest } = session;
  const next: Session = {
    ...rest,
    exercises: sessionExercises(work, input.exercises, session.exercises),
    ...(note ? { note } : {}),
    // An app build without the pause leaves what the draft has (RF-SAU-EXECUCAO-011).
    ...(input.pausedSeconds !== undefined ? { pausedSeconds: input.pausedSeconds } : {}),
    ...(input.pausedAt !== undefined ? { pausedAt: input.pausedAt } : {}),
    lastActivityAt: work.now,
    revision: input.revision,
  };
  work.put(next);
  return { sessionId: session.id, revision: next.revision, doneSetCount: doneSets(next) };
};

export interface FinishInput {
  readonly memberId: string;
  readonly sessionId: string;
  readonly workoutId: string | null;
  readonly startedAt: string;
  readonly finishedAt: string;
  /** Version of the workout that a session kept on the device copied; a session opened here has its own (DIV-2349). */
  readonly workoutVersion?: number;
  /** Total paused time; absent: the one of the draft. */
  readonly pausedSeconds?: number;
  readonly exercises: ReadonlyArray<SessionExerciseInput>;
  readonly note?: string;
  readonly updateWorkout?: boolean;
  readonly useTodayLoadsAsTargets?: boolean;
  readonly saveAsNewWorkoutName?: string;
}

export interface SessionOutput {
  readonly sessionId: string;
  readonly status: 'completed';
  readonly setCount: number;
  readonly plannedSetCount: number;
  readonly durationMinutes: number | null;
  readonly volumeKg: number;
  readonly planPosition: number | null;
  readonly workoutUpdated: boolean;
  readonly createdWorkoutId: string | null;
  readonly recordedBy: string;
}

export const sessionOutput = (session: Session, extra: { workoutUpdated?: boolean; createdWorkoutId?: string | null } = {}): SessionOutput => ({
  sessionId: session.id,
  status: 'completed',
  setCount: doneSets(session),
  plannedSetCount: session.exercises.reduce((sum, e) => sum + e.sets.length, 0),
  durationMinutes: session.durationMinutes,
  volumeKg: volumeKg(session),
  planPosition: session.planPosition,
  workoutUpdated: extra.workoutUpdated ?? false,
  createdWorkoutId: extra.createdWorkoutId ?? null,
  recordedBy: session.recordedBy,
});

/** The plan moves forward when a session is saved (RN-SAU-EXECUCAO-008, RN-SAU-TREINO-010). */
const advancePlan = (work: Work, session: Session): Session => {
  const plan = work.all('PLAN', session.memberId).find((p) => p.active);
  if (!plan || session.workoutId === null) return { ...session, planId: plan?.id ?? null, planPosition: null };
  if (plan.model !== 'cycle') return { ...session, planId: plan.id, planPosition: null };
  const position = cyclePositionFor(plan, session.workoutId);
  if (position !== null) work.put({ ...plan, lastPosition: position, updatedAt: work.now });
  return { ...session, planId: plan.id, planPosition: position };
};

/**
 * Targets taken from what was done today (RN-SAU-EXECUCAO-008). Without today's loads, a set of the workout keeps its
 * target even when it has no load; only a set new to the workout brings the one of the session.
 */
const targetsFrom = (exercise: SessionExercise, original: WorkoutExercise | undefined, todayLoads: boolean): TargetSet[] =>
  exercise.sets.map((set) => {
    const before = original?.exerciseId === exercise.exerciseId ? original.sets[set.setIndex] : undefined;
    const byDuration = exercise.logType === 'duration' || exercise.logType === 'distance_duration';
    const reps = before?.reps ?? set.reps;
    const durationSeconds = before?.durationSeconds ?? set.durationSeconds;
    const loadKg = todayLoads && set.completedAt !== undefined ? (set.loadKg ?? before?.loadKg) : (before ?? set).loadKg;
    return {
      ...(byDuration ? { durationSeconds: durationSeconds ?? 60 } : { reps: reps ?? 1 }),
      ...(loadKg !== undefined && exercise.logType === 'weight_reps' ? { loadKg } : {}),
    };
  });

/** Exercise of the workout an exercise of the session stands for: itself, the one it replaced, or null when added today. */
const placeOf = (e: SessionExercise): string | null => (e.replacesExerciseId === undefined ? e.exerciseId : e.replacesExerciseId);

/**
 * Exercises swapped after some of their sets (`replaced`), by the one that took their place: the next with the same
 * place in the workout, or the next one at all when both were added today. One that nobody took is not here, so the
 * workout does not lose it.
 */
const replacedBy = (exercises: ReadonlyArray<SessionExercise>): ReadonlyMap<SessionExercise, SessionExercise[]> => {
  const byTaker = new Map<SessionExercise, SessionExercise[]>();
  exercises.forEach((e, i) => {
    if (!e.replaced) return;
    const later = exercises.slice(i + 1).filter((x) => !x.replaced);
    const taker = placeOf(e) === null ? later.slice(0, 1).find((x) => placeOf(x) === null) : later.find((x) => placeOf(x) === placeOf(e));
    if (taker) byTaker.set(taker, [...(byTaker.get(taker) ?? []), e]);
  });
  return byTaker;
};

/**
 * What a skipped exercise leaves in the workout: skipping is only for today (DEC-566), so the workout keeps its own
 * exercise. One of the workout stays; one swapped today gives the place back to the exercise it took; one added today
 * does not enter (null). `replacesExerciseId` says which is which (DIV-166). Without it, it follows from the order:
 * between two exercises that are in both, the ones missing in the session were swapped. When that gap has fewer missing
 * than new ones, a missing one goes back to a skipped one first: the workout never loses an exercise to a skip.
 */
const keptBySkipped = (session: Pick<Session, 'exercises'>, workout: Workout): ReadonlyMap<SessionExercise, WorkoutExercise | null> => {
  const kept = new Map<SessionExercise, WorkoutExercise | null>();
  const missing = new Set(workout.exercises);
  const before = new Map<WorkoutExercise | null, SessionExercise[]>([[null, []]]);
  let last: WorkoutExercise | null = null;
  for (const e of session.exercises) {
    const said = e.replacesExerciseId;
    const own = [...missing].find((w) => w.exerciseId === (said === undefined ? e.exerciseId : said));
    if (own) {
      missing.delete(own);
      before.set(own, []);
      if (e.skipped) kept.set(e, own);
      last = own;
    } else if (said !== null) before.get(last)!.push(e);
    else if (e.skipped) kept.set(e, null);
  }
  for (const [anchor, fresh] of before) {
    const gap: WorkoutExercise[] = [];
    for (const w of workout.exercises.slice(anchor ? workout.exercises.indexOf(anchor) + 1 : 0)) {
      if (!missing.has(w)) break;
      gap.push(w);
    }
    const skipped = fresh.filter((e) => e.skipped);
    for (const e of skipped) kept.set(e, gap[(gap.length < fresh.length ? skipped : fresh).indexOf(e)] ?? null);
  }
  return kept;
};

/**
 * Targets of a skipped exercise of the workout. The web-app sends every set, so a set still to do shows the list is whole
 * and the sets follow it. Android and iPhone send only the sets done (none, when it was skipped at once): the workout
 * keeps the sets it has, and the ones done only bring today's loads or a set added today (DEC-566).
 */
const skippedTargets = (exercise: SessionExercise, original: WorkoutExercise, todayLoads: boolean): TargetSet[] => {
  const targets = targetsFrom(exercise, original, todayLoads);
  if (exercise.sets.some((set) => set.completedAt === undefined)) return targets;
  const done = new Map(exercise.sets.map((set, i) => [set.setIndex, targets[i]!]));
  return [
    ...original.sets.map((target, setIndex) => done.get(setIndex) ?? target),
    ...[...done].filter(([setIndex]) => setIndex >= original.sets.length).map(([, target]) => target),
  ];
};

/**
 * Targets of the exercise that took the place of another halfway: today it only did the sets that were left, and the
 * workout keeps the number it had (RN-SAU-EXECUCAO-006). One added today has no such number: the sets of both count.
 */
const takerTargets = (exercise: SessionExercise, replaced: ReadonlyArray<SessionExercise>, workout: Workout | undefined, todayLoads: boolean): TargetSet[] => {
  const original = workout?.exercises.find((w) => w.exerciseId === placeOf(exercise));
  const own = original?.exerciseId === exercise.exerciseId ? original : undefined;
  const targets = targetsFrom(exercise, own, todayLoads);
  const last = targets.at(-1) ?? (exercise.logType === 'duration' || exercise.logType === 'distance_duration' ? { durationSeconds: 60 } : { reps: 12 });
  const count = original?.sets.length ?? targets.length + replaced.reduce((sum, e) => sum + e.sets.length, 0);
  return Array.from({ length: count }, (_, i) => targets[i] ?? own?.sets[i] ?? last);
};

/**
 * Workout exercises from the session. A free workout saved as a new one has no workout to keep, so it takes only what was
 * not skipped.
 */
const workoutExercisesFrom = (session: Session, workout: Workout | undefined, todayLoads: boolean): WorkoutExercise[] => {
  const replaced = replacedBy(session.exercises);
  const left = new Set([...replaced.values()].flat());
  const entering = session.exercises.filter((e) => !left.has(e));
  const kept = workout ? keptBySkipped({ exercises: entering }, workout) : new Map<SessionExercise, WorkoutExercise | null>();
  const exercises = entering.flatMap((e): WorkoutExercise[] => {
    const original = e.skipped ? (kept.get(e) ?? undefined) : workout?.exercises.find((w) => w.exerciseId === e.exerciseId);
    if (e.skipped && !original) return [];
    // Swapped today and skipped: the exercise of the workout as it was, in the place it had.
    if (original && original.exerciseId !== e.exerciseId) return [{ ...original, supersetGroup: e.supersetGroup }];
    const before = replaced.get(e);
    const sets = e.skipped && original ? skippedTargets(e, original, todayLoads) : before ? takerTargets(e, before, workout, todayLoads) : targetsFrom(e, original, todayLoads);
    if (sets.length === 0) return [];
    return [
      {
        exerciseId: e.exerciseId,
        sets,
        restSeconds: e.restSeconds,
        supersetGroup: e.supersetGroup,
        ...(e.note ? { note: e.note } : {}),
      },
    ];
  });
  // A superset whose other exercises were skipped and do not enter the workout has one exercise left: it is none
  // (RN-SAU-TREINO-013).
  const sizes = new Map<number, number>();
  for (const { supersetGroup: g } of exercises) if (g !== null) sizes.set(g, (sizes.get(g) ?? 0) + 1);
  return normalizeSupersets(exercises.map((e) => (e.supersetGroup !== null && sizes.get(e.supersetGroup) === 1 ? { ...e, supersetGroup: null } : e)));
};

/**
 * Somebody edited the workout after the session started: taking the session to it would undo that edit
 * (RN-SAU-EXECUCAO-006, -018). By the version the session copied, because the start is of the clock of the device and the
 * edit of the clock of the service (DIV-2349). Without it (sessions and apps of before), as instants: the app may send
 * the start with an offset.
 */
const editedSince = (workout: Workout, session: Session): boolean =>
  session.workoutVersion !== undefined ? workout.version > session.workoutVersion : Date.parse(workout.updatedAt) > Date.parse(session.startedAt);

/** What the person takes from the session to the workout, all unchecked until they choose (RN-SAU-EXECUCAO-006). */
interface TakeOptions {
  readonly updateWorkout?: boolean;
  readonly useTodayLoadsAsTargets?: boolean;
  readonly saveAsNewWorkoutName?: string;
}

/** Takes the session to its workout, or creates one from a free session (RN-SAU-EXECUCAO-006, -018). */
const takeToWorkout = (work: Work, actor: DirectoryMember, session: Session, workout: Workout | undefined, options: TakeOptions): { workoutUpdated: boolean; createdWorkoutId: string | null } => {
  let workoutUpdated = false;
  let createdWorkoutId: string | null = null;
  if (workout && (options.updateWorkout || options.useTodayLoadsAsTargets)) {
    const exercisesForWorkout = options.updateWorkout
      ? workoutExercisesFrom(session, workout, options.useTodayLoadsAsTargets ?? false)
      : workout.exercises.map((w) => {
          const done = session.exercises.find((e) => e.exerciseId === w.exerciseId);
          return {
            ...w,
            sets: w.sets.map((target, setIndex) => {
              const load = done?.sets.find((s) => s.setIndex === setIndex && s.completedAt !== undefined)?.loadKg;
              return load !== undefined ? { ...target, loadKg: load } : target;
            }),
          };
        });
    if (exercisesForWorkout.length > 0) {
      work.put({ ...workout, exercises: exercisesForWorkout, updatedBy: actor.memberId, updatedAt: work.now });
      work.emit('WorkoutUpdated', { workoutId: workout.id, memberId: workout.memberId, exerciseCount: exercisesForWorkout.length }, workout.memberId, workout.id);
      workoutUpdated = true;
    }
  } else if (session.workoutId === null && options.saveAsNewWorkoutName) {
    const name = options.saveAsNewWorkoutName.trim();
    const exercisesForWorkout = workoutExercisesFrom(session, undefined, true);
    if (exercisesForWorkout.length > 0) {
      createdWorkoutId = work.ctx.newId();
      work.put({
        kind: 'WORKOUT',
        id: createdWorkoutId,
        familyId: work.familyId,
        memberId: session.memberId,
        version: 0,
        name,
        estimatedMinutes: null,
        exercises: exercisesForWorkout,
        createdBy: actor.memberId,
        updatedBy: actor.memberId,
        createdAt: work.now,
        updatedAt: work.now,
        copiedFrom: null,
        copiedFromMemberId: null,
      });
      work.emit('WorkoutCreated', { workoutId: createdWorkoutId, memberId: session.memberId, name, exerciseCount: exercisesForWorkout.length, copiedFrom: null }, session.memberId, createdWorkoutId);
    }
  }
  return { workoutUpdated, createdWorkoutId };
};

/**
 * CMD-FinishWorkoutSession (RF-SAU-EXECUCAO-006 to -010): saves the session sent by the device (mobile) or the draft
 * kept in the service (web-app). Without any set done it cannot be saved, only discarded. Repeating the same
 * `sessionId` returns the saved result without duplicating (offline sync, RN-SAU-EXECUCAO-010).
 */
export const finishSession = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: FinishInput) => {
  assertAccess(directory, actor, input.memberId);
  const existing = work.get('SESSION', input.sessionId);
  if (existing && existing.memberId !== input.memberId) throw new ConflictError('Sessão de outro membro.', 'session-id-conflict');
  // Sent again because the answer was lost: it answers the same, also that the workout was updated.
  if (existing?.status === 'completed') return sessionOutput(existing, { workoutUpdated: !!existing.takenToWorkoutAt });
  notFuture(work, input.finishedAt, '/finishedAt');
  const started = new Date(input.startedAt).getTime();
  const finished = new Date(input.finishedAt).getTime();
  if (finished < started) throw invalid('invalid-session-period', 'O fim vem depois do início.', '/finishedAt');
  const pausedSeconds = input.pausedSeconds ?? pausedUntil(existing, input.finishedAt);
  let workout: Workout | undefined;
  if (input.workoutId !== null) {
    workout = work.get('WORKOUT', input.workoutId);
    if (workout && workout.memberId !== input.memberId) throw new NotFoundError('Treino não encontrado.', 'workout-not-found');
  }
  const workoutVersion = input.workoutId === null ? undefined : (existing?.workoutVersion ?? input.workoutVersion);
  // A session the device kept to itself (mobile, never started here) sends only the sets that were done. When none of
  // them carries `completedAt` (app builds before cr01 SAU-001), every set sent counts as done at `finishedAt`.
  const marked = input.exercises.some((e) => e.sets.some((set) => set.completedAt !== undefined));
  const exercises = sessionExercises(work, input.exercises, existing?.exercises ?? [], !existing && !marked ? { allDone: input.finishedAt } : {});
  const note = noteOf(input.note, '/note');
  const draft: Session = {
    kind: 'SESSION',
    id: input.sessionId,
    familyId: work.familyId,
    memberId: input.memberId,
    version: existing?.version ?? 0,
    status: 'completed',
    mode: 'guided',
    workoutId: input.workoutId,
    workoutName: workout?.name ?? existing?.workoutName ?? null,
    ...(workoutVersion !== undefined ? { workoutVersion } : {}),
    startedAt: input.startedAt,
    finishedAt: input.finishedAt,
    performedAt: input.startedAt,
    durationMinutes: Math.min(MAX_SESSION_MINUTES, Math.max(1, Math.round((finished - started - pausedSeconds * 1000) / 60000))),
    exercises,
    ...(note ? { note } : {}),
    ...(pausedSeconds > 0 ? { pausedSeconds } : {}),
    recordedBy: existing?.recordedBy ?? actor.memberId,
    lastActivityAt: work.now,
    revision: (existing?.revision ?? 0) + 1,
    planId: null,
    planPosition: null,
    createdAt: existing?.createdAt ?? work.now,
  };
  const setCount = doneSets(draft);
  if (setCount === 0) {
    throw invalid('no-sets-done', 'Nenhuma série foi registrada: a sessão só pode ser descartada.', '/exercises');
  }
  const session = advancePlan(work, draft);
  work.put(session);
  releaseMarker(work, session.memberId, session.id);
  work.emit(
    'WorkoutSessionCompleted',
    {
      sessionId: session.id,
      memberId: session.memberId,
      workoutId: session.workoutId,
      mode: 'guided',
      performedAt: session.performedAt,
      durationMinutes: session.durationMinutes,
      setCount,
      recordedBy: session.recordedBy,
    },
    session.memberId,
    session.id,
  );

  // The options may have been marked before the edit got there: the session is saved and the workout stays (C07).
  const taken = takeToWorkout(work, actor, session, workout, workout && editedSince(workout, session) ? {} : input);
  if (taken.createdWorkoutId) work.put({ ...session, savedAsWorkoutId: taken.createdWorkoutId });
  else if (taken.workoutUpdated) work.put({ ...session, takenToWorkoutAt: work.now });
  return sessionOutput(session, taken);
};

export interface UpdateFromSessionInput extends TakeOptions {
  readonly sessionId: string;
}

/**
 * CMD-UpdateWorkoutFromSession (RF-SAU-EXECUCAO-017): the options of the summary, chosen after the session was saved.
 * A workout edited since the session started is refused, so that an older session never undoes a newer edit; repeating the command
 * changes nothing (RN-SAU-EXECUCAO-018).
 */
export const updateWorkoutFromSession = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: UpdateFromSessionInput) => {
  const session = managedSession(work, directory, actor, input.sessionId);
  if (session.status !== 'completed' || session.mode !== 'guided') throw new ConflictError('A sessão ainda não foi salva.', 'session-not-saved');
  const name = input.saveAsNewWorkoutName?.trim();
  if (session.workoutId === null ? !name : !input.updateWorkout && !input.useTodayLoadsAsTargets) {
    throw invalid('no-option', 'Escolha o que levar para o treino.', '/updateWorkout');
  }
  const done = (createdWorkoutId: string | null) => ({ sessionId: session.id, workoutId: session.workoutId, createdWorkoutId });
  if (session.savedAsWorkoutId) return done(session.savedAsWorkoutId);
  let workout: Workout | undefined;
  if (session.workoutId !== null) {
    workout = work.get('WORKOUT', session.workoutId);
    if (workout && session.takenToWorkoutAt === workout.updatedAt) return done(null);
    if (!workout || editedSince(workout, session)) throw new ConflictError('O treino mudou depois que esta sessão começou.', 'workout-changed');
  }
  const { createdWorkoutId } = takeToWorkout(work, actor, session, workout, input);
  work.put({ ...session, ...(createdWorkoutId ? { savedAsWorkoutId: createdWorkoutId } : { takenToWorkoutAt: work.now }) });
  return done(createdWorkoutId);
};

/** CMD-DiscardWorkoutSession (RF-SAU-EXECUCAO-008, -009): nothing of the session stays; the plan does not move. */
export const discardSession = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, sessionId: string) => {
  const session = inProgress(managedSession(work, directory, actor, sessionId));
  work.remove('SESSION', sessionId);
  releaseMarker(work, session.memberId, sessionId);
  work.emit('WorkoutSessionDiscarded', { sessionId, memberId: session.memberId }, session.memberId, sessionId);
  return { sessionId, discarded: true };
};

export interface QuickLogInput {
  readonly memberId: string;
  readonly sessionId: string;
  readonly workoutId: string | null;
  readonly performedAt: string;
  readonly durationMinutes?: number;
  readonly exercises?: ReadonlyArray<SessionExerciseInput>;
  readonly note?: string;
}

/** CMD-LogWorkoutSession (RF-SAU-TREINO-007): quick log; the workout does not change (RN-SAU-TREINO-006). */
export const logQuickSession = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: QuickLogInput) => {
  assertAccess(directory, actor, input.memberId);
  const existing = work.get('SESSION', input.sessionId);
  if (existing) {
    if (existing.memberId !== input.memberId) throw new ConflictError('Sessão de outro membro.', 'session-id-conflict');
    if (existing.status === 'completed') return sessionOutput(existing);
    throw new ConflictError('A sessão está em andamento.', 'session-in-progress');
  }
  notFuture(work, input.performedAt, '/performedAt');
  notTooOld(work, input.performedAt, '/performedAt');
  let workout: Workout | undefined;
  if (input.workoutId !== null) {
    workout = work.get('WORKOUT', input.workoutId);
    if (!workout || workout.memberId !== input.memberId) throw new NotFoundError('Treino não encontrado.', 'workout-not-found');
  }
  const note = noteOf(input.note, '/note');
  const draft: Session = {
    kind: 'SESSION',
    id: input.sessionId,
    familyId: work.familyId,
    memberId: input.memberId,
    version: 0,
    status: 'completed',
    mode: 'quick',
    workoutId: input.workoutId,
    workoutName: workout?.name ?? null,
    startedAt: input.performedAt,
    finishedAt: null,
    performedAt: input.performedAt,
    durationMinutes: input.durationMinutes ?? null,
    exercises: sessionExercises(work, input.exercises ?? [], [], { allDone: input.performedAt }),
    ...(note ? { note } : {}),
    recordedBy: actor.memberId,
    lastActivityAt: work.now,
    revision: 1,
    planId: null,
    planPosition: null,
    createdAt: work.now,
  };
  const session = advancePlan(work, draft);
  work.put(session);
  work.emit(
    'WorkoutSessionCompleted',
    {
      sessionId: session.id,
      memberId: session.memberId,
      workoutId: session.workoutId,
      mode: 'quick',
      performedAt: session.performedAt,
      durationMinutes: session.durationMinutes,
      setCount: doneSets(session),
      recordedBy: actor.memberId,
    },
    session.memberId,
    session.id,
  );
  return sessionOutput(session);
};

export interface SessionPatch {
  readonly performedAt?: string;
  readonly durationMinutes?: number;
  readonly exercises?: ReadonlyArray<SessionExerciseInput>;
  readonly note?: string;
}

/** CMD-UpdateWorkoutSession (RF-SAU-TREINO-007, RF-SAU-EXERCICIO-006): corrects a saved session; records are recalculated. */
export const updateSession = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, sessionId: string, patch: SessionPatch) => {
  const session = managedSession(work, directory, actor, sessionId);
  if (session.status !== 'completed') throw new ConflictError('A sessão ainda está em andamento.', 'session-in-progress');
  if (patch.performedAt) notFuture(work, patch.performedAt, '/performedAt');
  const note = patch.note !== undefined ? noteOf(patch.note, '/note') : session.note;
  const { note: _old, ...rest } = session;
  const performedAt = patch.performedAt ?? session.performedAt;
  const exercises = patch.exercises
    ? sessionExercises(work, patch.exercises, session.exercises, session.mode === 'quick' ? { allDone: performedAt } : {})
    : session.exercises;
  // A saved session keeps at least one set done, as when it was finished (cr01 SAU-013): otherwise it is deleted.
  if (doneSets({ exercises }) === 0) {
    throw invalid('no-sets-done', 'Nenhuma série foi registrada: exclua a sessão em vez de salvá-la vazia.', '/exercises');
  }
  // A corrected date moves the whole period, so start, end and date stay coherent.
  const shift = new Date(performedAt).getTime() - new Date(session.performedAt).getTime();
  const moved = (at: string | null) => (at === null || shift === 0 ? at : new Date(new Date(at).getTime() + shift).toISOString());
  const next: Session = {
    ...rest,
    performedAt,
    startedAt: moved(session.startedAt) ?? session.startedAt,
    finishedAt: moved(session.finishedAt),
    durationMinutes: patch.durationMinutes ?? session.durationMinutes,
    exercises,
    ...(note ? { note } : {}),
    lastActivityAt: work.now,
    revision: session.revision + 1,
  };
  work.put(next);
  work.emit('WorkoutSessionUpdated', { sessionId, memberId: session.memberId }, session.memberId, sessionId);
  return sessionOutput(next);
};

/** CMD-DeleteWorkoutSession: not by a dependent (RN-SAU-EXECUCAO-011); records are recalculated. */
export const deleteSession = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, sessionId: string) => {
  const session = managedSession(work, directory, actor, sessionId, 'manage-not-dependent');
  if (session.status !== 'completed') throw new ConflictError('A sessão ainda está em andamento; descarte-a.', 'session-in-progress');
  work.remove('SESSION', sessionId);
  work.emit('WorkoutSessionDeleted', { sessionId, memberId: session.memberId }, session.memberId, sessionId);
  return { sessionId, deleted: true };
};

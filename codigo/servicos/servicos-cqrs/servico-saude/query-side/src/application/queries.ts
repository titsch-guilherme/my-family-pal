import type { Actor } from '@mfp/service-kit';
import { searchExercises } from '@mfp/contracts/health/exercise-search.ts';
import { rankSwaps } from '@mfp/contracts/health/exercise-swap.ts';
import { HEALTH_READ_SCOPES, type HealthDocKind, type HealthQueryName, type HealthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { DomainError, ForbiddenError, NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import { actingMember, assertAccess, assertFamilyExists } from '../domain/access.ts';
import { TEAM, authorOf } from '../domain/team.ts';
import type { Equipment, Locale, MuscleGroup } from '../domain/catalogs.ts';
import { datesOf, sessionsOn, todayWorkout, trainingDay, type MemberTraining } from '../domain/home.ts';
import { addDays, compareInstants, daysBetween, localNow } from '../domain/local-date.ts';
import { APP_TRAINING_DEFAULTS, statusChangedAtOf, type CustomExercise, type DocKind, type DirectoryMember, type FamilyDirectory, type ProgressEntry, type Session, type SessionExercise, type Workout } from '../domain/model.ts';
import {
  assessmentSummary,
  byAssessmentRecency,
  currentRecords,
  doneSets,
  estimatedMinutes,
  exerciseName,
  exerciseVolume,
  fromBase,
  fromCustom,
  goalProgress,
  goalTitle,
  isStale,
  library,
  nextWorkout,
  workoutsDoneToday,
  recordEvents,
  search,
  sessionOneRepMax,
  sessionVolume,
  type PersonalRecord,
} from '../domain/views.ts';
import { workoutChanges, type NameOf, type WorkoutChanges } from '../domain/workout-changes.ts';
import type { Clock, ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';
import { assertCaughtUp, type ReadScope } from './read-your-writes.ts';

export interface QueryDeps {
  readonly read: ReadModelRepository;
  /** Consistent reads of the write model, only for the session in progress (resume after closing the app). */
  readonly source: WriteModelSource;
  readonly clock: Clock;
  /** Set only by the operators' mirrors (`admin-queries.ts`): the management API already let the operator in (ADR-0061 item 2). */
  readonly actsAs?: 'team';
}

export interface Caller {
  readonly actor: Actor;
  readonly locale: Locale;
  /** IANA time zone of the client (`X-Time-Zone`, DEC-120): the plan's local weekday and clock. */
  readonly timeZone: string;
}

const DEFAULT_LIMIT = 50;

/** Days of one GetHomeHealthSummary, `date` included (a longer streak asks for the period before). */
const MAX_HOME_DAYS = 92;

/** The acting member on the service's own family projection (never the token claims alone). */
const membership = async (deps: QueryDeps, actor: Actor, familyId: string): Promise<{ directory: FamilyDirectory; me: DirectoryMember }> => {
  if (deps.actsAs === 'team') {
    const directory = (await deps.read.getDirectory(familyId))?.directory;
    assertFamilyExists(directory);
    return { directory, me: TEAM };
  }
  if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Consulta permitida só a membros da família.', 'user-required');
  const stored = await deps.read.getDirectory(familyId);
  const me = actingMember(stored?.directory, actor.userId);
  return { directory: stored?.directory as FamilyDirectory, me };
};

/** Reading a member's data follows the same matrix as changing it (RN-SAU-TREINO-002, RN-SAU-OBJETIVO-008). */
const reader = async (deps: QueryDeps, actor: Actor, familyId: string, memberId: string) => {
  const { directory, me } = await membership(deps, actor, familyId);
  assertAccess(directory, me, memberId);
  return { directory, me };
};

const page = <T>(items: ReadonlyArray<T>, familyId: string, limit = DEFAULT_LIMIT, nextToken?: string) => {
  let offset = 0;
  if (nextToken) {
    const token = decodePageToken(nextToken);
    if (!token || token.f !== familyId || typeof token.o !== 'number') throw new ValidationError('nextToken inválido.', [{ pointer: '/nextToken', detail: 'inválido' }]);
    offset = token.o;
  }
  const slice = items.slice(offset, offset + limit);
  const more = offset + limit < items.length;
  return { items: slice, nextToken: more ? encodePageToken({ f: familyId, o: offset + limit }) : null };
};

const lastUsedBy = (sessions: ReadonlyArray<Session>): Map<string, string> => {
  const map = new Map<string, string>();
  for (const s of sessions) {
    if (s.status !== 'completed') continue;
    for (const e of s.exercises) {
      const last = map.get(e.exerciseId);
      if (last === undefined || compareInstants(last, s.performedAt) < 0) map.set(e.exerciseId, s.performedAt);
    }
  }
  return map;
};

const sessionExerciseView = (e: SessionExercise) => ({
  exerciseId: e.exerciseId,
  ...(e.exerciseName ? { exerciseName: e.exerciseName } : {}),
  sets: e.sets,
  restSeconds: e.restSeconds,
  supersetGroup: e.supersetGroup,
  ...(e.note ? { note: e.note } : {}),
  ...(e.skipped ? { skipped: true } : {}),
  ...(e.replacesExerciseId !== undefined ? { replacesExerciseId: e.replacesExerciseId } : {}),
  ...(e.replaced ? { replaced: true } : {}),
});

/**
 * Somebody edited the workout after the session copied it: by version, because the start is of the clock of the device
 * (DIV-2349). Sessions of before have no version: as instants, as the app may send the start with an offset.
 */
const editedSince = (workout: Workout, session: Session): boolean =>
  session.workoutVersion !== undefined ? workout.version > session.workoutVersion : Date.parse(workout.updatedAt) > Date.parse(session.startedAt);

/**
 * What the summary of a saved session can still take to the workout (RN-SAU-EXECUCAO-018). Nothing when the workout
 * changed after the session started, so that it never undoes that edit, nor when it was already taken.
 */
const takeable = (session: Session, workout: Workout | undefined, nameOf: NameOf): { workoutChanges?: WorkoutChanges; canSaveAsWorkout?: true } => {
  if (session.mode !== 'guided') return {};
  if (session.workoutId === null) return session.savedAsWorkoutId ? {} : { canSaveAsWorkout: true };
  if (session.takenToWorkoutAt) return {};
  if (!workout || editedSince(workout, session)) return {};
  const changes = workoutChanges(session, workout, nameOf);
  return changes ? { workoutChanges: changes } : {};
};

const recordView = (r: PersonalRecord, locale: Locale, customs: ReadonlyArray<CustomExercise>, sessions: ReadonlyArray<Session>) => {
  const snapshot = sessions.find((s) => s.id === r.sessionId)?.exercises.find((e) => e.exerciseId === r.exerciseId)?.exerciseName;
  return { ...r, exerciseName: exerciseName(r.exerciseId, locale, customs, snapshot) };
};

const sortEntries = (entries: ReadonlyArray<ProgressEntry>) =>
  [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));

/** Use cases of the query side (one per contract in `codigo/contratos/health/queries`). */
const handlersOf = (deps: QueryDeps) => {
  const { read } = deps;
  const completed = async (familyId: string, memberId: string) =>
    (await read.list(familyId, 'SESSION', memberId)).filter((s) => s.status === 'completed');

  const workoutView = async (familyId: string, workout: Workout, locale: Locale) => {
    const customs = await read.list(familyId, 'EXERCISE', null);
    return {
      workoutId: workout.id,
      memberId: workout.memberId,
      name: workout.name,
      estimatedMinutes: workout.estimatedMinutes ?? estimatedMinutes(workout),
      estimatedMinutesSource: workout.estimatedMinutes ? ('manual' as const) : ('calculated' as const),
      exercises: workout.exercises.map((e) => {
        const info = fromBase(e.exerciseId, locale) ?? customs.filter((c) => c.id === e.exerciseId).map(fromCustom)[0];
        return {
          ...e,
          exerciseName: exerciseName(e.exerciseId, locale, customs),
          logType: info?.logType ?? 'weight_reps',
          ...(info?.timerMode ? { timerMode: info.timerMode } : {}),
          equipment: info?.equipment ?? 'other',
        };
      }),
      copiedFrom: workout.copiedFrom,
      updatedAt: workout.updatedAt,
      version: workout.version,
    };
  };

  const goalView = async (familyId: string, goalId: string) => {
    const goal = await read.get(familyId, 'GOAL', goalId);
    if (!goal) throw new NotFoundError('Objetivo não encontrado.', 'goal-not-found');
    return goal;
  };

  return {
    // --- exercícios -------------------------------------------------------------------------------------------
    searchExercises: async (
      { actor, locale }: Caller,
      q: { familyId: string; memberId?: string; text?: string; muscle?: MuscleGroup; equipment?: Equipment; curated?: boolean; similarTo?: string; locale?: Locale; limit?: number; nextToken?: string },
    ) => {
      if (q.memberId) await reader(deps, actor, q.familyId, q.memberId);
      else await membership(deps, actor, q.familyId);
      const lang = q.locale ?? locale;
      const all = library(await read.list(q.familyId, 'EXERCISE', null), lang);
      const similarTo = q.similarTo ? all.find((e) => e.exerciseId === q.similarTo) : undefined;
      if (q.similarTo && !similarTo) throw new NotFoundError('Exercício não encontrado.', 'exercise-not-found');
      const lastUsed = q.memberId ? lastUsedBy(await read.list(q.familyId, 'SESSION', q.memberId)) : new Map<string, string>();
      const found = search(all, {
        ...(q.text ? { text: q.text } : {}),
        ...(q.muscle ? { muscle: q.muscle } : {}),
        ...(q.equipment ? { equipment: q.equipment } : {}),
        ...(q.curated ? { curated: true } : {}),
        ...(similarTo ? { similarTo } : {}),
        lastUsed,
      }, lang, (items, text, used, locale) => searchExercises(items, text, { used, locale }), rankSwaps);
      const result = page(found, q.familyId, q.limit, q.nextToken);
      return {
        items: result.items.map((e) => ({
          exerciseId: e.exerciseId,
          origin: e.origin,
          name: e.name,
          primaryMuscles: e.primaryMuscles,
          secondaryMuscles: e.secondaryMuscles,
          equipment: e.equipment,
          logType: e.logType,
          ...(e.timerMode ? { timerMode: e.timerMode } : {}),
          synonyms: e.synonyms,
          curated: e.curated,
          lastUsedAt: lastUsed.get(e.exerciseId) ?? null,
        })),
        nextToken: result.nextToken,
      };
    },

    getExercise: async ({ actor, locale }: Caller, q: { familyId: string; exerciseId: string; locale?: Locale }) => {
      await membership(deps, actor, q.familyId);
      const lang = q.locale ?? locale;
      const [custom, saved] = await Promise.all([read.get(q.familyId, 'EXERCISE', q.exerciseId), read.get(q.familyId, 'VIDEO', q.exerciseId)]);
      const e = fromBase(q.exerciseId, lang) ?? (custom ? fromCustom(custom) : undefined);
      if (!e) throw new NotFoundError('Exercício não encontrado.', 'exercise-not-found');
      return {
        exerciseId: e.exerciseId,
        origin: e.origin,
        name: e.name,
        primaryMuscles: e.primaryMuscles,
        secondaryMuscles: e.secondaryMuscles,
        equipment: e.equipment,
        logType: e.logType,
        ...(e.timerMode ? { timerMode: e.timerMode } : {}),
        steps: e.steps,
        illustration: e.illustration,
        status: e.status,
        createdBy: e.createdBy,
        video: saved?.video ?? null,
      };
    },

    /** History of an exercise for a member, newest first (RF-SAU-EXERCICIO-005; "Nota da última vez", RF-SAU-EXECUCAO-006). */
    getExerciseHistory: async ({ actor }: Caller, q: { familyId: string; memberId: string; exerciseId: string; limit?: number; nextToken?: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const items = (await completed(q.familyId, q.memberId))
        .flatMap((s) => {
          const e = s.exercises.find((x) => x.exerciseId === q.exerciseId && x.sets.some((set) => set.completedAt !== undefined));
          return e ? [{ s, e }] : [];
        })
        .sort((a, b) => compareInstants(b.s.performedAt, a.s.performedAt))
        .map(({ s, e }) => ({
          sessionId: s.id,
          performedAt: s.performedAt,
          workoutName: s.workoutName,
          sets: e.sets.filter((set) => set.completedAt !== undefined),
          estimatedOneRepMaxKg: sessionOneRepMax(e),
          volumeKg: exerciseVolume(e),
          ...(e.note ? { note: e.note } : {}),
        }));
      return page(items, q.familyId, q.limit, q.nextToken);
    },

    listPersonalRecords: async ({ actor, locale }: Caller, q: { familyId: string; memberId: string; exerciseId?: string; sessionId?: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const sessions = await completed(q.familyId, q.memberId);
      const customs = await read.list(q.familyId, 'EXERCISE', null);
      const records = q.sessionId ? recordEvents(sessions).filter((r) => r.sessionId === q.sessionId) : currentRecords(sessions);
      return {
        items: records.filter((r) => !q.exerciseId || r.exerciseId === q.exerciseId).map((r) => recordView(r, locale, customs, sessions)),
      };
    },

    // --- treinos e plano --------------------------------------------------------------------------------------
    listWorkouts: async ({ actor }: Caller, q: { familyId: string; memberId: string; limit?: number; nextToken?: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const [workouts, sessions, plans] = await Promise.all([
        read.list(q.familyId, 'WORKOUT', q.memberId),
        completed(q.familyId, q.memberId),
        read.list(q.familyId, 'PLAN', q.memberId),
      ]);
      const active = plans.find((p) => p.active);
      const inPlan = new Set([...(active?.days ?? []), ...(active?.cycle ?? [])].flatMap((p) => (p.workoutId ? [p.workoutId] : [])));
      const items = [...workouts]
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
        .map((w) => ({
          workoutId: w.id,
          name: w.name,
          exerciseCount: w.exercises.length,
          estimatedMinutes: w.estimatedMinutes ?? estimatedMinutes(w),
          lastSessionAt: sessions.filter((s) => s.workoutId === w.id).map((s) => s.performedAt).sort(compareInstants).at(-1) ?? null,
          inActivePlan: inPlan.has(w.id),
        }));
      return page(items, q.familyId, q.limit, q.nextToken);
    },

    getWorkout: async ({ actor, locale }: Caller, q: { familyId: string; workoutId: string }) => {
      const workout = await read.get(q.familyId, 'WORKOUT', q.workoutId);
      if (!workout) {
        await membership(deps, actor, q.familyId);
        throw new NotFoundError('Treino não encontrado.', 'workout-not-found');
      }
      await reader(deps, actor, q.familyId, workout.memberId);
      return workoutView(q.familyId, workout, locale);
    },

    getWorkoutPlan: async ({ actor, timeZone }: Caller, q: { familyId: string; memberId: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const plans = await read.list(q.familyId, 'PLAN', q.memberId);
      const active = plans.find((p) => p.active);
      const local = localNow(deps.clock.now(), timeZone);
      const doneToday = active?.model === 'weekly' ? workoutsDoneToday(await completed(q.familyId, q.memberId), local, timeZone) : new Set<string>();
      const next = active ? nextWorkout(active, local, doneToday) : null;
      const nextName = next ? (await read.get(q.familyId, 'WORKOUT', next.workoutId))?.name : undefined;
      return {
        active: active
          ? {
              planId: active.id,
              name: active.name,
              model: active.model,
              ...(active.days ? { days: active.days } : {}),
              ...(active.cycle ? { cycle: active.cycle } : {}),
              createdBy: authorOf(active.createdBy),
            }
          : null,
        next: next && nextName ? { ...next, workoutName: nextName } : null,
        inactivePlans: plans.filter((p) => !p.active).map((p) => ({ planId: p.id, name: p.name, model: p.model })),
      };
    },

    /**
     * Planos de treino (RF-SAU-TREINO-018): the member's active plan, the saved plans of the family the caller may see
     * (RN-SAU-TREINO-002: a dependent's only for guardians and the dependent) and the member's free workouts.
     */
    listWorkoutPlans: async ({ actor }: Caller, q: { familyId: string; memberId: string }) => {
      const { directory, me } = await reader(deps, actor, q.familyId, q.memberId);
      const visible = directory.members.filter((m) => {
        if (m.status === 'removed') return false;
        try {
          assertAccess(directory, me, m.memberId);
          return true;
        } catch {
          return false;
        }
      });
      const [plans, workouts, sessions] = await Promise.all([
        Promise.all(visible.map((m) => read.list(q.familyId, 'PLAN', m.memberId))).then((all) => all.flat()),
        Promise.all(visible.map((m) => read.list(q.familyId, 'WORKOUT', m.memberId))).then((all) => all.flat()),
        completed(q.familyId, q.memberId),
      ]);
      const byId = new Map(workouts.map((w) => [w.id, w]));
      const position = (p: { readonly workoutId: string | null; readonly weekday?: string }) => {
        const w = p.workoutId ? byId.get(p.workoutId) : undefined;
        return {
          ...(p.weekday ? { weekday: p.weekday } : {}),
          workoutId: p.workoutId,
          ...(w ? { workoutName: w.name, exerciseCount: w.exercises.length } : {}),
        };
      };
      const summary = (p: (typeof plans)[number]) => {
        const slots = p.model === 'cycle' ? (p.cycle ?? []) : (p.days ?? []);
        const count = slots.filter((s) => s.workoutId !== null).length;
        return {
          planId: p.id,
          memberId: p.memberId,
          name: p.name,
          model: p.model,
          days: slots.length,
          workouts: count,
          rests: slots.length - count,
          updatedAt: p.updatedAt,
          positions: slots.map(position),
        };
      };
      const active = plans.find((p) => p.active && p.memberId === q.memberId);
      const inPlan = new Set([...(active?.days ?? []), ...(active?.cycle ?? [])].flatMap((p) => (p.workoutId ? [p.workoutId] : [])));
      return {
        active: active ? summary(active) : null,
        saved: plans
          .filter((p) => !p.active)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
          .map(summary),
        freeWorkouts: workouts
          .filter((w) => w.memberId === q.memberId && !inPlan.has(w.id))
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
          .map((w) => ({
            workoutId: w.id,
            name: w.name,
            exerciseCount: w.exercises.length,
            estimatedMinutes: w.estimatedMinutes ?? estimatedMinutes(w),
            lastSessionAt: sessions.filter((x) => x.workoutId === w.id).map((x) => x.performedAt).sort(compareInstants).at(-1) ?? null,
          })),
      };
    },

    // --- Início -----------------------------------------------------------------------------------------------
    /**
     * Saúde do Início (RN-INI-PAINEL-011): one read per opening for every widget of the panel, never one per member or
     * per day. Each kind of document is read once for the family.
     */
    getHomeHealthSummary: async ({ actor, timeZone }: Caller, q: { familyId: string; date: string; from: string }) => {
      const { directory, me } = await membership(deps, actor, q.familyId);
      if (me.kind !== 'adult') throw new ForbiddenError('O painel do Início é dos adultos da família.', 'adult-required');
      const span = daysBetween(q.from, q.date) + 1;
      if (span < 1 || span > MAX_HOME_DAYS) {
        throw new ValidationError(`O período vai de 1 a ${MAX_HOME_DAYS} dias.`, [{ pointer: '/from', detail: 'invalid-period' }]);
      }
      const { familyId } = q;
      const [plans, logs, workouts, sessions, goals, entries, assessments] = await Promise.all([
        read.list(familyId, 'PLAN'),
        read.list(familyId, 'PLANLOG'),
        read.list(familyId, 'WORKOUT'),
        read.listSessionHeaders(familyId),
        read.list(familyId, 'GOAL'),
        read.list(familyId, 'ENTRY'),
        read.list(familyId, 'ASSESSMENT'),
      ]);
      const today = localNow(deps.clock.now(), timeZone).date;
      const dates = Array.from({ length: span }, (_, i) => addDays(q.from, i));
      const names = new Map(workouts.map((w) => [w.id, w.name]));
      const sessionDates = datesOf(sessions, timeZone);
      // Adults see each other and the dependents (RN-INI-PAINEL-010); whoever asks comes first.
      const members = directory.members.filter((m) => m.status === 'active').sort((a, b) => Number(b.memberId === me.memberId) - Number(a.memberId === me.memberId));

      const memberView = ({ memberId }: DirectoryMember) => {
        const training: MemberTraining = {
          active: plans.find((p) => p.active && p.memberId === memberId),
          log: logs.find((l) => l.memberId === memberId),
          sessions: sessions.filter((s) => s.memberId === memberId),
          dates: sessionDates,
          timeZone,
          today,
        };
        const now = todayWorkout(training, q.date);
        const active = goals
          .filter((g) => g.memberId === memberId && g.status === 'active')
          .map((g) => ({ goal: g, percentComplete: goalProgress(g, entries).percentComplete }))
          .sort((a, b) => b.percentComplete - a.percentComplete || a.goal.createdAt.localeCompare(b.goal.createdAt) || a.goal.id.localeCompare(b.goal.id));
        const top = active[0];
        return {
          memberId,
          today: {
            state: now.state,
            workoutId: now.workoutId,
            workoutName: now.workoutId ? (names.get(now.workoutId) ?? now.session?.workoutName ?? null) : null,
            time: now.time,
            sessionId: now.session?.id ?? null,
          },
          days: dates.map((date) => {
            const day = trainingDay(training, date);
            const required = day?.required ?? false;
            return { date, sessions: sessionsOn(training, date), workoutRequired: required, workoutComplete: !required || day?.done !== undefined };
          }),
          topGoal: top ? { goalId: top.goal.id, title: goalTitle(top.goal), percentComplete: top.percentComplete } : null,
          activeGoals: active.length,
        };
      };

      const mine = <T extends { readonly memberId: string | null }>(docs: ReadonlyArray<T>): T[] => docs.filter((d) => d.memberId === me.memberId);
      return {
        date: q.date,
        from: q.from,
        members: members.map(memberView),
        setup: {
          workouts: mine(workouts).length,
          hasPlan: mine(plans).some((p) => p.active),
          everHadGoal: mine(goals).length > 0,
          // The entry a goal starts with is not a progress the person recorded.
          hasProgress: mine(entries).some((e) => e.source !== 'goal_initial') || mine(assessments).length > 0,
        },
      };
    },

    // --- sessões ----------------------------------------------------------------------------------------------
    getActiveWorkoutSession: async ({ actor }: Caller, q: { familyId: string; memberId: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const session = (await deps.source.list(q.familyId, 'SESSION', q.memberId)).find((s) => s.status === 'in_progress');
      if (!session) return { session: null };
      return {
        session: {
          sessionId: session.id,
          memberId: session.memberId,
          workoutId: session.workoutId,
          workoutName: session.workoutName,
          ...(session.workoutVersion !== undefined ? { workoutVersion: session.workoutVersion } : {}),
          startedAt: session.startedAt,
          lastActivityAt: session.lastActivityAt,
          // Base of the next draft revision, so another browser resumes without stale-draft (cr01 SAU-008).
          revision: session.revision,
          exercises: session.exercises.map(sessionExerciseView),
          ...(session.note ? { note: session.note } : {}),
          pausedSeconds: session.pausedSeconds ?? 0,
          pausedAt: session.pausedAt ?? null,
          recordedBy: session.recordedBy,
          stale: isStale(session, deps.clock.now()),
        },
      };
    },

    getWorkoutSessionSummary: async ({ actor, locale }: Caller, q: { familyId: string; sessionId: string }) => {
      const session = await read.get(q.familyId, 'SESSION', q.sessionId);
      if (!session || session.status !== 'completed') {
        await membership(deps, actor, q.familyId);
        throw new NotFoundError('Sessão não encontrada.', 'session-not-found');
      }
      await reader(deps, actor, q.familyId, session.memberId);
      const sessions = await completed(q.familyId, session.memberId);
      const customs = await read.list(q.familyId, 'EXERCISE', null);
      const workout = session.workoutId === null ? undefined : await read.get(q.familyId, 'WORKOUT', session.workoutId);
      const worked = session.exercises.filter((e) => e.sets.some((s) => s.completedAt !== undefined));
      const primary = [...new Set(worked.flatMap((e) => e.primaryMuscles))];
      const secondary = [...new Set(worked.flatMap((e) => e.secondaryMuscles))].filter((m) => !primary.includes(m));
      return {
        sessionId: session.id,
        memberId: session.memberId,
        workoutName: session.workoutName,
        performedAt: session.performedAt,
        durationMinutes: session.durationMinutes ?? 0,
        setCount: doneSets(session),
        volumeKg: sessionVolume(session),
        musclesPrimary: primary,
        musclesSecondary: secondary,
        records: recordEvents(sessions).filter((r) => r.sessionId === session.id).map((r) => recordView(r, locale, customs, sessions)),
        exercises: session.exercises.map(sessionExerciseView),
        ...(session.note ? { note: session.note } : {}),
        ...takeable(session, workout, (id, snapshot) => exerciseName(id, locale, customs, snapshot)),
      };
    },

    // --- objetivos e progresso --------------------------------------------------------------------------------
    listGoals: async ({ actor }: Caller, q: { familyId: string; memberId: string; status?: 'active' | 'completed' | 'archived' }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const [goals, entries] = await Promise.all([read.list(q.familyId, 'GOAL', q.memberId), read.list(q.familyId, 'ENTRY', q.memberId)]);
      return {
        items: goals
          .filter((g) => !q.status || g.status === q.status)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
          .map((g) => ({
            goalId: g.id,
            memberId: g.memberId,
            type: g.type,
            measureId: g.measureId,
            performanceName: g.performanceName,
            unit: g.unit,
            title: goalTitle(g),
            initialValue: g.initialValue,
            targetValue: g.targetValue,
            deadline: g.deadline,
            status: g.status,
            createdAt: g.createdAt,
            statusChangedAt: statusChangedAtOf(g),
            ...goalProgress(g, entries),
          })),
      };
    },

    getGoal: async ({ actor }: Caller, q: { familyId: string; goalId: string }) => {
      const goal = await read.get(q.familyId, 'GOAL', q.goalId);
      if (!goal) {
        await membership(deps, actor, q.familyId);
        throw new NotFoundError('Objetivo não encontrado.', 'goal-not-found');
      }
      await reader(deps, actor, q.familyId, goal.memberId);
      const entries = await read.list(q.familyId, 'ENTRY', goal.memberId);
      return {
        goalId: goal.id,
        memberId: goal.memberId,
        type: goal.type,
        measureId: goal.measureId,
        performanceName: goal.performanceName,
        unit: goal.unit,
        title: goalTitle(goal),
        initialValue: goal.initialValue,
        targetValue: goal.targetValue,
        deadline: goal.deadline,
        status: goal.status,
        createdAt: goal.createdAt,
        statusChangedAt: statusChangedAtOf(goal),
        ...goalProgress(goal, entries),
      };
    },

    /**
     * History of a measure, a performance or a goal, by date (RN-SAU-PROGRESSO-005); with none of them, every entry of
     * the member. For a goal: its entries and the
     * earlier entries of the same measure (RN-SAU-PROGRESSO-008), with the target as reference. The chart's default
     * window (2 months) is the client's `from`; without it every entry is listed.
     */
    getProgressHistory: async (
      { actor }: Caller,
      q: { familyId: string; memberId: string; goalId?: string; measureId?: string; performanceName?: string; from?: string; to?: string },
    ) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const [entries, goals] = await Promise.all([read.list(q.familyId, 'ENTRY', q.memberId), read.list(q.familyId, 'GOAL', q.memberId)]);
      // The initial value of a goal may count for the others too (RN-SAU-PROGRESSO-008): it starts only its own.
      const initials = new Set(goals.map((g) => g.initialEntryId));
      const initialOf = goals.find((g) => g.id === q.goalId)?.initialEntryId;
      let selected: ProgressEntry[];
      let targetValue: number | null = null;
      if (q.goalId) {
        const goal = await goalView(q.familyId, q.goalId);
        if (goal.memberId !== q.memberId) throw new NotFoundError('Objetivo não encontrado.', 'goal-not-found');
        targetValue = goal.targetValue;
        // The goal starts on the local date of its initial entry (B3: never the UTC date of `createdAt`).
        const start = entries.find((e) => e.id === goal.initialEntryId)?.date ?? sortEntries(entries.filter((e) => e.goalIds.includes(goal.id)))[0]?.date ?? '';
        const sameMeasure = (e: ProgressEntry) =>
          goal.measureId ? e.measureId === goal.measureId : e.performanceName?.toLowerCase() === goal.performanceName?.toLowerCase() && e.unit === goal.unit;
        selected = entries.filter((e) => e.goalIds.includes(goal.id) || (sameMeasure(e) && e.date < start && !e.goalIds.includes(goal.id)));
      } else if (q.measureId) {
        selected = entries.filter((e) => e.measureId === q.measureId);
      } else if (q.performanceName) {
        const name = q.performanceName.toLowerCase();
        selected = entries.filter((e) => e.performanceName?.toLowerCase() === name);
      } else {
        // Only the member (the contract requires no more): every entry, as the web's measures overview asks (DEC-193).
        selected = entries;
      }
      return {
        items: sortEntries(selected)
          .filter((e) => (!q.from || e.date >= q.from) && (!q.to || e.date <= q.to))
          .map((e) => ({
            entryId: e.id,
            measureId: e.measureId,
            performanceName: e.performanceName,
            value: e.value,
            unit: e.unit,
            date: e.date,
            ...(e.note ? { note: e.note } : {}),
            source: e.source === 'goal_initial' ? ('manual' as const) : e.source,
            assessmentId: e.assessmentId,
            isGoalInitial: q.goalId ? e.id === initialOf : initials.has(e.id),
            ...(initials.has(e.id) && q.goalId && e.id !== initialOf ? { isOtherGoalInitial: true } : {}),
            // Decided when the entry was written: a client cannot tell from the values, which may be corrected (DIV-2336).
            ...(q.goalId ? {} : { goalIds: e.goalIds }),
            createdBy: authorOf(e.createdBy),
            createdAt: e.createdAt,
            editedBy: e.editedBy && authorOf(e.editedBy),
            editedAt: e.editedAt,
          })),
        targetValue,
      };
    },

    /**
     * Body assessments of a member for the Medidas screen (RF-SAU-PROGRESSO-007, DEC-050): one line per assessment with
     * its date, protocol, number of measures and estimated body fat, newest first. The values stay in
     * GetProgressHistory (by `assessmentId`).
     */
    listBodyAssessments: async ({ actor }: Caller, q: { familyId: string; memberId: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const [assessments, entries] = await Promise.all([read.list(q.familyId, 'ASSESSMENT', q.memberId), read.list(q.familyId, 'ENTRY', q.memberId)]);
      return { items: [...assessments].sort(byAssessmentRecency).map((a) => assessmentSummary(a, entries)) };
    },

    // --- perfil de saúde ---------------------------------------------------------------------------------------
    /**
     * Health profile of an adult member (RN-SAU-PROGRESSO-011, DEC-121): read by whoever reads the member's health data;
     * `null` in what was not informed. Dependents have no profile (422).
     */
    getHealthProfile: async ({ actor }: Caller, q: { familyId: string; memberId: string }) => {
      const { directory, me } = await membership(deps, actor, q.familyId);
      const target = assertAccess(directory, me, q.memberId);
      if (target.kind !== 'adult') throw new DomainError('dependent-no-health-profile', 'Dependents have no health profile.', 422);
      const profile = await read.get(q.familyId, 'PROFILE', q.memberId);
      return {
        memberId: q.memberId,
        sex: profile?.sex ?? null,
        birthDate: profile?.birthDate ?? null,
        heightCm: profile?.heightCm ?? null,
        activityLevel: profile?.activityLevel ?? null,
        restingEnergyKcal: profile?.restingEnergyKcal ?? null,
        updatedAt: profile?.updatedAt ?? null,
      };
    },

    // --- padrões de série --------------------------------------------------------------------------------------
    /** What a new exercise gets in the member's workouts (RN-SAU-TREINO-019): theirs, or the app's when never set. */
    getTrainingDefaults: async ({ actor }: Caller, q: { familyId: string; memberId: string }) => {
      await reader(deps, actor, q.familyId, q.memberId);
      const { sets, reps, durationSeconds, restSeconds, updatedAt } = (await read.get(q.familyId, 'TRAININGDEFAULTS', q.memberId)) ?? { ...APP_TRAINING_DEFAULTS, updatedAt: null };
      return { sets, reps, durationSeconds, restSeconds, updatedAt };
    },
  };
};

type Handlers = ReturnType<typeof handlersOf>;

/**
 * What each query reads from the projection, for read-your-writes (ADR-0078, DEC-900): `HEALTH_READ_SCOPES` of the
 * contracts, the same table the web app sends by, with the kinds as this service names them. A pair of `versions` of
 * another kind is not waited for. `GetActiveWorkoutSession` reads the write model, so it never waits. The test
 * `adr-0078-versoes` reads every query through a recording read model and fails when a kind is missing in the table.
 */
const scopesByHandler: Record<Uncapitalize<HealthQueryName>, ReadScope> = Object.fromEntries(
  Object.entries(HEALTH_READ_SCOPES).map(([query, scope]: [string, HealthReadScope]) => {
    const kind = (k: HealthDocKind) => k.toUpperCase() as DocKind;
    const { kinds, item } = scope;
    return [query.charAt(0).toLowerCase() + query.slice(1), { kinds: kinds.map(kind), ...(item ? { item: { kind: kind(item.kind), param: item.param } } : {}) }];
  }),
) as Record<string, ReadScope> as Record<Uncapitalize<HealthQueryName>, ReadScope>;
/** Typed by the handlers: a handler with no contract entry does not compile. */
export const READ_SCOPES: { readonly [K in keyof Handlers]: ReadScope } = scopesByHandler;

/** The query handlers, each one waiting first for the versions the client sent (ADR-0078). */
export const createQueryHandlers = (deps: QueryDeps): Handlers => {
  const handlers = handlersOf(deps);
  const wrapped = {} as Record<string, unknown>;
  for (const [name, handle] of Object.entries(handlers) as Array<[keyof Handlers, (caller: Caller, params: Record<string, unknown>) => Promise<unknown>]>) {
    wrapped[name] = async (caller: Caller, params: Record<string, unknown>) => {
      await assertCaughtUp(deps.read, READ_SCOPES[name], params, (familyId) => membership(deps, caller.actor, familyId));
      return handle(caller, params);
    };
  }
  return wrapped as Handlers;
};

export type QueryHandlers = Handlers;

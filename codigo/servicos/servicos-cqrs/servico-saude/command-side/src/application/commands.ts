import { normalizeVideoLink } from '@mfp/contracts/health/video-link.ts';
import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { ConflictError, DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember, assertFamilyExists } from '../domain/access.ts';
import * as exercises from '../domain/exercises.ts';
import * as goals from '../domain/goals.ts';
import type { Locale } from '../domain/catalogs.ts';
import type { AnyDoc, DirectoryMember, DocKey, DocKind, FamilyDirectory, Session, SessionExercise, SessionSet } from '../domain/model.ts';
import { compareInstants } from '../domain/local-date.ts';
import * as profiles from '../domain/profile.ts';
import { setTrainingDefaults, type TrainingDefaultsInput } from '../domain/training-defaults.ts';
import * as sessions from '../domain/sessions.ts';
import { finishSummary } from '../domain/summary.ts';
import { TEAM } from '../domain/team.ts';
import { versionsOf } from '../domain/versions.ts';
import { Work, type Change } from '../domain/work.ts';
import { logPlansInForce } from '../domain/plan-log.ts';
import * as workouts from '../domain/workouts.ts';
import {
  ConcurrentUpdateError,
  MAX_TRANSACTION_BYTES,
  MAX_TRANSACTION_ITEMS,
  transactionSize,
  type Clock,
  type Commit,
  type HealthRepository,
  type IdGenerator,
  type MemberDirectory,
} from '../ports/health-repository.ts';

export interface CommandDeps {
  readonly repo: HealthRepository;
  readonly directory: MemberDirectory;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  /**
   * Set only by the operators' mirrors (`admin-mirror.ts`): the same use cases, for an operator the management API already
   * let in instead of for a member of the family (ADR-0061 item 2).
   */
  readonly actsAs?: 'team';
}

/** What every command receives from the HTTP adapter. */
export interface CommandEnvelope {
  readonly actor: Actor;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
  /** Language of the names in the answer (base exercises in a session summary). */
  readonly locale: Locale;
  /** IANA time zone of the client (`X-Time-Zone`, DEC-120): "today" and the plan's local clock. */
  readonly timeZone: string;
}

const MAX_ATTEMPTS = 3;

interface Plan<R> {
  readonly familyId: string;
  /** Documents the rule needs (read before applying; the rule itself does no I/O). */
  readonly load: (repo: HealthRepository) => Promise<ReadonlyArray<AnyDoc | undefined>>;
  readonly apply: (work: Work, directory: FamilyDirectory, actor: DirectoryMember) => R;
  /**
   * Aggregate the command acted on; always in `CommandAccepted.aggregateId`. A command that creates an aggregate answers
   * the new id (DEC-050: CreateGoal → goalId), declared in `x-contract.aggregateId` of its schema.
   */
  readonly aggregateId: (result: R) => string;
  /**
   * The `result` of `CommandAccepted`: exactly the `x-result` of the command's schema, or `none` when the schema has
   * no `x-result` (the contract is the source of truth; the rule's own return may carry more).
   */
  readonly result: (result: R) => object | undefined;
  /**
   * Kind of the aggregate of a command that may touch more documents than one transaction holds (DeleteGoal,
   * DeleteCustomExercise; B6): the other documents go first, in batches, and the aggregate, the events and the
   * idempotency record go in the last one. Commands without it answer 422 `command-too-large` instead.
   */
  readonly batchable?: DocKind;
}

const fits = (commit: Pick<Commit, 'change' | 'idempotency'>): boolean => {
  const size = transactionSize(commit);
  return size.items <= MAX_TRANSACTION_ITEMS && size.bytes <= MAX_TRANSACTION_BYTES;
};

const tooLarge = (): DomainError =>
  new DomainError('command-too-large', 'This change touches more records than one operation can save; split it in smaller changes.', 422);

const keyOf = (ref: DocKey): string => `${ref.kind}#${ref.id}`;

/** Part of a change with only the given documents (and their expected versions), without events. */
const slice = (change: Change, keys: ReadonlySet<string>, events: Change['events']): Change => ({
  expected: change.expected.filter((e) => keys.has(keyOf(e))),
  puts: change.puts.filter((d) => keys.has(keyOf(d))),
  deletes: change.deletes.filter((d) => keys.has(keyOf(d))),
  events,
});

/**
 * Commits a change in one transaction or, when it is too big and the command allows it, in batches: the documents
 * other than the aggregate first, then the aggregate with the events and the idempotency record (B6). A retry after a
 * failed batch reads again and continues from what was saved.
 */
const commitChange = async (
  repo: HealthRepository,
  base: Omit<Commit, 'change' | 'idempotency'>,
  change: Change,
  idempotency: Commit['idempotency'],
  aggregate: DocKey | undefined,
): Promise<void> => {
  if (fits({ change, idempotency })) return repo.commit({ ...base, change, idempotency });
  if (!aggregate) throw tooLarge();
  const lastKey = keyOf(aggregate);
  const last = slice(change, new Set([lastKey]), change.events);
  if (!fits({ change: last, idempotency })) throw tooLarge();
  const others = [...change.puts, ...change.deletes].map(keyOf).filter((k) => k !== lastKey);
  let batch = new Set<string>();
  for (const key of others) {
    const next = new Set([...batch, key]);
    if (batch.size > 0 && !fits({ change: slice(change, next, []), idempotency: undefined })) {
      await repo.commit({ ...base, change: slice(change, batch, []), idempotency: undefined });
      batch = new Set([key]);
    } else {
      batch = next;
    }
  }
  if (batch.size > 0) await repo.commit({ ...base, change: slice(change, batch, []), idempotency: undefined });
  await repo.commit({ ...base, change: last, idempotency });
};

/** For commands whose contract answers only `aggregateId`. */
const none = (): undefined => undefined;

/** Who acts in the family. In a mirror of the operators, the team stands for an adult. */
const memberActing = ({ actsAs }: CommandDeps, directory: FamilyDirectory | undefined, actor: Actor): DirectoryMember => {
  if (actsAs !== 'team') return actingMember(directory, actor.userId);
  assertFamilyExists(directory);
  return TEAM;
};

/**
 * Runs one command: authorizes the acting member on the service's own family projection, reads the documents,
 * applies the rule and commits documents + outbox + idempotency in one transaction. A concurrent change is retried on
 * fresh state.
 */
const run = async <R>(deps: CommandDeps, envelope: CommandEnvelope, plan: Plan<R>): Promise<CommandOutput> => {
  const { actor } = envelope;
  if (deps.actsAs !== 'team' && actor.type !== 'user' && actor.type !== 'assistant') {
    throw new ForbiddenError('Operação permitida só a membros da família.', 'user-required');
  }
  for (let attempt = 1; ; attempt += 1) {
    const directory = await deps.directory.get(plan.familyId);
    const member = memberActing(deps, directory, actor);
    const docs = (await plan.load(deps.repo)).filter((d): d is AnyDoc => d !== undefined);
    const work = new Work({ now: deps.clock.now(), timeZone: envelope.timeZone, newId: () => deps.ids.next() }, plan.familyId, docs);
    const result = plan.apply(work, directory as FamilyDirectory, member);
    logPlansInForce(work);
    const change = work.change();
    const answer = plan.result(result);
    const versions = versionsOf(change);
    const output: CommandOutput = {
      aggregateId: plan.aggregateId(result),
      ...(answer !== undefined ? { result: answer } : {}),
      // ADR-0078 (DEC-900): what the client waits for on its next read; repeated as is by the idempotent replay.
      ...(versions.length > 0 ? { versions } : {}),
    };
    try {
      const meta = {
        correlationId: envelope.correlationId,
        traceparent: envelope.traceparent,
        causationId: envelope.idempotency.key,
        actorType: actor.type,
        actorId: actor.userId,
        origin: actor.origin,
      };
      const aggregate = plan.batchable ? { kind: plan.batchable, id: plan.aggregateId(result) } : undefined;
      await commitChange(deps.repo, { familyId: plan.familyId, meta }, change, envelope.idempotency.recordFor(output), aggregate);
      return output;
    } catch (error) {
      if (!(error instanceof ConcurrentUpdateError)) throw error;
      if (attempt >= MAX_ATTEMPTS) {
        throw new ConflictError('Outra alteração foi feita ao mesmo tempo; tente de novo.', 'concurrent-update');
      }
    }
  }
};

type Fam = { readonly familyId: string };

/** Custom exercises of the family (looked up by the rules as part of the library). */
const customs = (repo: HealthRepository, familyId: string) => repo.list(familyId, 'EXERCISE', null);

/** The plans of a member and the log of which one was in force (`logPlansInForce`). */
const plansOf = async (repo: HealthRepository, familyId: string, memberId: string) => [
  ...(await repo.list(familyId, 'PLAN', memberId)),
  await repo.get(familyId, 'PLANLOG', memberId),
];

/** Documents of a member a session or a plan change may touch. */
const memberWorkoutState = async (repo: HealthRepository, familyId: string, memberId: string) => [
  ...(await repo.list(familyId, 'WORKOUT', memberId)),
  ...(await plansOf(repo, familyId, memberId)),
];

/** The plan and the other plans of its member (the plan rules look at the active one). */
const planState = async (repo: HealthRepository, familyId: string, planId: string) => {
  const plan = await repo.get(familyId, 'PLAN', planId);
  return plan ? [plan, ...(await plansOf(repo, familyId, plan.memberId))] : [plan];
};

const memberProgress = async (repo: HealthRepository, familyId: string, memberId: string) => [
  ...(await repo.list(familyId, 'GOAL', memberId)),
  ...(await repo.list(familyId, 'ENTRY', memberId)),
];

/** An exercise of a session as the contracts show it (StartWorkoutSession, GetActiveWorkoutSession). */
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

/** Sets of the last completed session of each exercise (suggested loads, RN-SAU-EXECUCAO-003). */
const lastSetsByExercise = (docs: ReadonlyArray<AnyDoc>, memberId: string): Map<string, ReadonlyArray<SessionSet>> => {
  const last = new Map<string, ReadonlyArray<SessionSet>>();
  const done = docs
    .filter((d) => d.kind === 'SESSION' && d.memberId === memberId && d.status === 'completed')
    .sort((a, b) => compareInstants((a as { performedAt: string }).performedAt, (b as { performedAt: string }).performedAt));
  for (const doc of done) {
    if (doc.kind !== 'SESSION') continue;
    for (const e of doc.exercises) {
      const sets = e.sets.filter((s) => s.completedAt !== undefined);
      if (sets.length > 0) last.set(e.exerciseId, sets);
    }
  }
  return last;
};

/** Use cases of the command side (one per contract in `codigo/contratos/health/commands`). */
export const createCommandHandlers = (deps: CommandDeps) => {
  const { repo } = deps;
  return {
    // --- exercícios -------------------------------------------------------------------------------------------
    createCustomExercise: (env: CommandEnvelope, body: Fam & exercises.CustomExerciseInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => customs(r, body.familyId),
        apply: (work, _dir, actor) => exercises.createCustomExercise(work, actor, body),
        aggregateId: (r) => r.exerciseId,
        result: none,
      }),

    updateCustomExercise: (env: CommandEnvelope, body: Fam & { exerciseId: string } & exercises.CustomExercisePatch) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => customs(r, body.familyId),
        apply: (work, _dir, actor) => exercises.updateCustomExercise(work, actor, body.exerciseId, body),
        aggregateId: (r) => r.exerciseId,
        result: none,
      }),

    deleteCustomExercise: (env: CommandEnvelope, body: Fam & { exerciseId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [...(await customs(r, body.familyId)), ...(await r.list(body.familyId, 'WORKOUT')), await r.get(body.familyId, 'VIDEO', body.exerciseId)],
        apply: (work, _dir, actor) => exercises.deleteCustomExercise(work, actor, body.exerciseId),
        aggregateId: (r) => r.exerciseId,
        result: none,
        batchable: 'EXERCISE',
      }),

    setExerciseVideo: (env: CommandEnvelope, body: Fam & { exerciseId: string; url: string | null }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => Promise.all([r.get(body.familyId, 'EXERCISE', body.exerciseId), r.get(body.familyId, 'VIDEO', body.exerciseId)]),
        apply: (work, _dir, actor) => exercises.setExerciseVideo(work, actor, body.exerciseId, body.url, normalizeVideoLink),
        aggregateId: (r) => r.exerciseId,
        result: none,
      }),

    // --- treinos e plano --------------------------------------------------------------------------------------
    createWorkout: (env: CommandEnvelope, body: Fam & { memberId: string; placement?: workouts.PlanPlacement } & workouts.WorkoutInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [...(await customs(r, body.familyId)), ...(body.placement ? await plansOf(r, body.familyId, body.memberId) : [])],
        apply: (work, dir, actor) => {
          const w = workouts.createWorkout(work, dir, actor, body.memberId, body);
          return { workoutId: w.id, memberId: w.memberId, createdBy: w.createdBy };
        },
        aggregateId: (r) => r.workoutId,
        result: none,
      }),

    updateWorkout: (env: CommandEnvelope, body: Fam & { workoutId: string } & workouts.WorkoutInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'WORKOUT', body.workoutId), ...(await customs(r, body.familyId))],
        apply: (work, dir, actor) => {
          const w = workouts.updateWorkout(work, dir, actor, body.workoutId, body);
          return { workoutId: w.id, memberId: w.memberId, updatedBy: w.updatedBy };
        },
        aggregateId: (r) => r.workoutId,
        result: none,
      }),

    deleteWorkout: (env: CommandEnvelope, body: Fam & { workoutId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const workout = await r.get(body.familyId, 'WORKOUT', body.workoutId);
          return workout ? [workout, ...(await plansOf(r, body.familyId, workout.memberId))] : [];
        },
        apply: (work, dir, actor) => workouts.deleteWorkout(work, dir, actor, body.workoutId),
        aggregateId: (r) => r.workoutId,
        result: none,
      }),

    setWorkoutPlan: (env: CommandEnvelope, body: Fam & { memberId: string; planId?: string; plan: workouts.PlanInput }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => memberWorkoutState(r, body.familyId, body.memberId),
        apply: (work, dir, actor) => {
          const plan = workouts.setWorkoutPlan(work, dir, actor, body.memberId, body.planId, body.plan);
          return { planId: plan.id, memberId: plan.memberId, model: plan.model, active: plan.active };
        },
        aggregateId: (r) => r.planId,
        result: none,
      }),

    copyWorkout: (env: CommandEnvelope, body: Fam & { scope: 'workout' | 'plan'; sourceId: string; targetMemberId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const source = body.scope === 'workout' ? await r.get(body.familyId, 'WORKOUT', body.sourceId) : await r.get(body.familyId, 'PLAN', body.sourceId);
          const sourceState = source ? await memberWorkoutState(r, body.familyId, source.memberId as string) : [];
          return [source, ...sourceState, ...(await plansOf(r, body.familyId, body.targetMemberId))];
        },
        apply: (work, dir, actor) => workouts.copyWorkout(work, dir, actor, body.scope, body.sourceId, body.targetMemberId),
        // The copy is the new aggregate: the plan (scope plan) or the workout (scope workout).
        aggregateId: (r) => r.planId ?? (r.workoutIds[0] as string),
        result: (r) => ({ workoutIds: r.workoutIds, planId: r.planId }),
      }),

    removeWorkoutFromPlan: (env: CommandEnvelope, body: Fam & { planId: string; position?: number; weekday?: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => planState(r, body.familyId, body.planId),
        apply: (work, dir, actor) => workouts.removeWorkoutFromPlan(work, dir, actor, body),
        aggregateId: (r) => r.id,
        result: none,
      }),

    archiveWorkoutPlan: (env: CommandEnvelope, body: Fam & { planId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => planState(r, body.familyId, body.planId),
        apply: (work, dir, actor) => workouts.archiveWorkoutPlan(work, dir, actor, body.planId),
        aggregateId: (r) => r.id,
        result: none,
      }),

    deleteWorkoutPlan: (env: CommandEnvelope, body: Fam & { planId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => planState(r, body.familyId, body.planId),
        apply: (work, dir, actor) => workouts.deleteWorkoutPlan(work, dir, actor, body.planId),
        aggregateId: (r) => r.planId,
        result: none,
      }),

    chooseWorkoutPlan: (env: CommandEnvelope, body: Fam & { memberId: string; planId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const source = await r.get(body.familyId, 'PLAN', body.planId);
          const sourceState = source && source.memberId !== body.memberId ? await memberWorkoutState(r, body.familyId, source.memberId as string) : [];
          return [source, ...sourceState, ...(await memberWorkoutState(r, body.familyId, body.memberId))];
        },
        apply: (work, dir, actor) => workouts.chooseWorkoutPlan(work, dir, actor, body.memberId, body.planId),
        aggregateId: (r) => r.planId,
        result: (r) => ({ planId: r.planId, copied: r.copied }),
      }),

    // --- sessões ----------------------------------------------------------------------------------------------
    logWorkoutSession: (env: CommandEnvelope, body: Fam & sessions.QuickLogInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [
          await r.get(body.familyId, 'SESSION', body.sessionId),
          ...(await memberWorkoutState(r, body.familyId, body.memberId)),
          ...(await customs(r, body.familyId)),
        ],
        apply: (work, dir, actor) => sessions.logQuickSession(work, dir, actor, body),
        aggregateId: (r) => r.sessionId,
        result: none,
      }),

    updateWorkoutSession: (env: CommandEnvelope, body: Fam & { sessionId: string } & sessions.SessionPatch) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'SESSION', body.sessionId), ...(await customs(r, body.familyId))],
        apply: (work, dir, actor) => sessions.updateSession(work, dir, actor, body.sessionId, body),
        aggregateId: (r) => r.sessionId,
        result: none,
      }),

    deleteWorkoutSession: (env: CommandEnvelope, body: Fam & { sessionId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'SESSION', body.sessionId)],
        apply: (work, dir, actor) => sessions.deleteSession(work, dir, actor, body.sessionId),
        aggregateId: (r) => r.sessionId,
        result: none,
      }),

    startWorkoutSession: (env: CommandEnvelope, body: Fam & sessions.StartInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [
          await r.get(body.familyId, 'ACTIVE', body.memberId),
          ...(await r.list(body.familyId, 'SESSION', body.memberId)),
          ...(await memberWorkoutState(r, body.familyId, body.memberId)),
          ...(await customs(r, body.familyId)),
        ],
        apply: (work, dir, actor) => {
          const session = sessions.startSession(work, dir, actor, body, lastSetsByExercise(work.all('SESSION', body.memberId), body.memberId));
          return {
            sessionId: session.id,
            memberId: session.memberId,
            workoutId: session.workoutId,
            recordedBy: session.recordedBy,
            revision: session.revision,
            exerciseCount: session.exercises.length,
            exercises: session.exercises,
          };
        },
        aggregateId: (r) => r.sessionId,
        result: (r) => ({ sessionId: r.sessionId, revision: r.revision, exercises: r.exercises.map(sessionExerciseView) }),
      }),

    logWorkoutSet: (env: CommandEnvelope, body: Fam & sessions.LogSetInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'SESSION', body.sessionId)],
        apply: (work, dir, actor) => sessions.logSet(work, dir, actor, body),
        aggregateId: (r) => r.sessionId,
        result: (r) => ({ revision: r.revision, restSeconds: r.restSeconds }),
      }),

    updateWorkoutSessionDraft: (env: CommandEnvelope, body: Fam & sessions.DraftInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'SESSION', body.sessionId), ...(await customs(r, body.familyId))],
        apply: (work, dir, actor) => sessions.updateDraft(work, dir, actor, body),
        aggregateId: (r) => r.sessionId,
        result: none,
      }),

    finishWorkoutSession: (env: CommandEnvelope, body: Fam & sessions.FinishInput) =>
      run(deps, env, {
        familyId: body.familyId,
        // Every session of the member: the summary answers the records this session set (RF-SAU-EXECUCAO-007).
        load: async (r) => [
          await r.get(body.familyId, 'SESSION', body.sessionId),
          await r.get(body.familyId, 'ACTIVE', body.memberId),
          ...(await r.list(body.familyId, 'SESSION', body.memberId)),
          ...(await memberWorkoutState(r, body.familyId, body.memberId)),
          ...(await customs(r, body.familyId)),
        ],
        apply: (work, dir, actor) => {
          const saved = sessions.finishSession(work, dir, actor, body);
          const session = work.get('SESSION', saved.sessionId) as Session;
          return { sessionId: saved.sessionId, summary: finishSummary(work, session, env.locale, saved) };
        },
        aggregateId: (r) => r.sessionId,
        result: (r) => r.summary,
      }),

    discardWorkoutSession: (env: CommandEnvelope, body: Fam & { sessionId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const session = await r.get(body.familyId, 'SESSION', body.sessionId);
          return session ? [session, await r.get(body.familyId, 'ACTIVE', session.memberId)] : [];
        },
        apply: (work, dir, actor) => sessions.discardSession(work, dir, actor, body.sessionId),
        aggregateId: (r) => r.sessionId,
        result: none,
      }),

    updateWorkoutFromSession: (env: CommandEnvelope, body: Fam & sessions.UpdateFromSessionInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const session = await r.get(body.familyId, 'SESSION', body.sessionId);
          return session?.workoutId ? [session, await r.get(body.familyId, 'WORKOUT', session.workoutId)] : [session];
        },
        apply: (work, dir, actor) => sessions.updateWorkoutFromSession(work, dir, actor, body),
        aggregateId: (r) => r.sessionId,
        result: (r) => ({ workoutId: r.workoutId, createdWorkoutId: r.createdWorkoutId }),
      }),

    // --- objetivos e progresso --------------------------------------------------------------------------------
    createGoal: (env: CommandEnvelope, body: Fam & goals.GoalInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => memberProgress(r, body.familyId, body.memberId),
        apply: (work, dir, actor) => goals.createGoal(work, dir, actor, body),
        aggregateId: (r) => r.goalId,
        result: (r) => ({ goalId: r.goalId, initialEntryId: r.initialEntryId, status: r.status }),
      }),

    updateGoal: (env: CommandEnvelope, body: Fam & { goalId: string } & goals.GoalPatch) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const goal = await r.get(body.familyId, 'GOAL', body.goalId);
          return goal ? [goal, ...(await r.list(body.familyId, 'ENTRY', goal.memberId))] : [];
        },
        apply: (work, dir, actor) => goals.updateGoal(work, dir, actor, body.goalId, body),
        aggregateId: (r) => r.goalId,
        result: (r) => ({ status: r.status, targetReached: r.targetReached }),
      }),

    deleteGoal: (env: CommandEnvelope, body: Fam & { goalId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const goal = await r.get(body.familyId, 'GOAL', body.goalId);
          return goal ? [goal, ...(await r.list(body.familyId, 'ENTRY', goal.memberId))] : [];
        },
        apply: (work, dir, actor) => goals.deleteGoal(work, dir, actor, body.goalId),
        aggregateId: (r) => r.goalId,
        result: none,
        batchable: 'GOAL',
      }),

    recordProgress: (env: CommandEnvelope, body: Fam & goals.ProgressInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: (r) => memberProgress(r, body.familyId, body.memberId),
        apply: (work, dir, actor) => goals.recordProgress(work, dir, actor, body),
        aggregateId: (r) => r.entryId,
        result: (r) => ({ entryId: r.entryId, goalIds: r.goalIds, reachedGoalIds: r.reachedGoalIds, suggestCreateGoal: r.suggestCreateGoal }),
      }),

    updateProgressEntry: (env: CommandEnvelope, body: Fam & { entryId: string } & goals.EntryPatch) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const entry = await r.get(body.familyId, 'ENTRY', body.entryId);
          return entry ? memberProgress(r, body.familyId, entry.memberId) : [];
        },
        apply: (work, dir, actor) => goals.updateEntry(work, dir, actor, body.entryId, body),
        aggregateId: (r) => r.entryId,
        result: (r) => ({ reachedGoalIds: r.reachedGoalIds }),
      }),

    deleteProgressEntry: (env: CommandEnvelope, body: Fam & { entryId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const entry = await r.get(body.familyId, 'ENTRY', body.entryId);
          if (!entry) return [];
          const assessment = entry.assessmentId ? await r.get(body.familyId, 'ASSESSMENT', entry.assessmentId) : undefined;
          return [assessment, ...(await memberProgress(r, body.familyId, entry.memberId))];
        },
        apply: (work, dir, actor) => goals.deleteEntry(work, dir, actor, body.entryId),
        aggregateId: (r) => r.entryId,
        result: none,
      }),

    recordBodyAssessment: (env: CommandEnvelope, body: Fam & goals.AssessmentInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [
          await r.get(body.familyId, 'ASSESSMENT', body.assessmentId),
          await r.get(body.familyId, 'PROFILE', body.memberId),
          ...(await memberProgress(r, body.familyId, body.memberId)),
        ],
        apply: (work, dir, actor) => goals.recordAssessment(work, dir, actor, body),
        aggregateId: (r) => r.assessmentId,
        result: (r) => ({
          entryIds: r.entryIds,
          estimatedBodyFatPercent: r.estimatedBodyFatPercent,
          reachedGoalIds: r.reachedGoalIds,
          missingProfile: r.missingProfile,
        }),
      }),

    deleteBodyAssessment: (env: CommandEnvelope, body: Fam & { assessmentId: string }) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => {
          const assessment = await r.get(body.familyId, 'ASSESSMENT', body.assessmentId);
          return assessment ? [assessment, ...(await r.list(body.familyId, 'ENTRY', assessment.memberId))] : [];
        },
        apply: (work, dir, actor) => goals.deleteAssessment(work, dir, actor, body.assessmentId),
        aggregateId: (r) => r.assessmentId,
        result: none,
      }),

    // --- perfil de saúde ---------------------------------------------------------------------------------------
    updateHealthProfile: (env: CommandEnvelope, body: Fam & { memberId: string } & profiles.HealthProfilePatch) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'PROFILE', body.memberId)],
        apply: (work, dir, actor) => profiles.updateHealthProfile(work, dir, actor, body),
        aggregateId: (r) => r.memberId,
        result: none,
      }),

    // --- padrões de série --------------------------------------------------------------------------------------
    setTrainingDefaults: (env: CommandEnvelope, body: Fam & TrainingDefaultsInput) =>
      run(deps, env, {
        familyId: body.familyId,
        load: async (r) => [await r.get(body.familyId, 'TRAININGDEFAULTS', body.memberId)],
        apply: (work, dir, actor) => setTrainingDefaults(work, dir, actor, body),
        aggregateId: (r) => r.memberId,
        result: none,
      }),
  };
};

export type CommandHandlers = ReturnType<typeof createCommandHandlers>;

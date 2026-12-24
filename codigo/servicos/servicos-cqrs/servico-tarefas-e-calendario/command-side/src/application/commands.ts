import { actingMember, assertToday, loadWindow, type AnyDoc, type Window } from '@mfp/servico-tarefas-e-calendario-shared';
import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import * as marks from '../domain/marks.ts';
import * as tasks from '../domain/tasks.ts';
import { versionsOf } from '../domain/versions.ts';
import { Work } from '../domain/work.ts';
import { ConcurrentUpdateError, type Clock, type IdGenerator, type MemberDirectory, type TaskRepository } from '../ports/task-repository.ts';

export interface CommandDeps {
  readonly repo: TaskRepository;
  readonly directory: MemberDirectory;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** What every command receives from the HTTP adapter. */
export interface CommandEnvelope {
  readonly actor: Actor;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
}

const MAX_ATTEMPTS = 3;

interface Outcome {
  readonly aggregateId: string;
  readonly result: object;
}

type Fam = { readonly familyId: string };
type OnOccurrence = Fam & { readonly occurrenceKey: string; readonly today: string };

/**
 * Runs one command: authorizes the member on the service's own family projection, reads, applies the rule and commits
 * documents, outbox and idempotency in one transaction. A concurrent change is retried on fresh state: that is how the
 * second of two simultaneous marks finds the task already done.
 */
const run = async <R>(
  { repo, directory: directories, clock, ids }: CommandDeps,
  envelope: CommandEnvelope,
  familyId: string,
  load: (directory: Work['directory']) => Promise<{ readonly docs: ReadonlyArray<AnyDoc>; readonly read: R }>,
  apply: (work: Work, read: R) => Outcome,
): Promise<CommandOutput> => {
  const { actor, idempotency } = envelope;
  if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Operação permitida só a membros da família.', 'user-required');
  for (let attempt = 1; ; attempt += 1) {
    const directory = await directories.get(familyId);
    const member = actingMember(directory, actor.userId);
    const { docs, read } = await load(directory as Work['directory']);
    const work = new Work({ now: clock.now(), newId: () => ids.next() }, directory as Work['directory'], member, docs);
    const { aggregateId, result } = apply(work, read);
    const change = work.change();
    const versions = versionsOf(change);
    const output: CommandOutput = { aggregateId, result, ...(versions.length > 0 ? { versions } : {}) };
    try {
      const meta = { correlationId: envelope.correlationId, traceparent: envelope.traceparent, causationId: idempotency.key, actorType: actor.type };
      await repo.commit({ familyId, change, meta, idempotency: idempotency.recordFor(output) });
      return output;
    } catch (error) {
      if (!(error instanceof ConcurrentUpdateError)) throw error;
      if (attempt >= MAX_ATTEMPTS) throw new ConflictError('Outra alteração foi feita ao mesmo tempo; tente de novo.', 'concurrent-update');
    }
  }
};

/** Use cases of the command side (one per contract in `codigo/contratos/planner/commands`). */
export const createCommandHandlers = (deps: CommandDeps) => {
  const { repo, clock } = deps;

  const createTask = (env: CommandEnvelope, familyId: string, create: (work: Work, active: number) => string) =>
    run(
      deps,
      env,
      familyId,
      async () => ({ docs: [], read: (await repo.activeTasks(familyId)).length }),
      (work, active) => {
        const seriesId = create(work, active);
        return { aggregateId: seriesId, result: { seriesId } };
      },
    );

  /** A command about one occurrence: reads the board of today and the documents of that occurrence. */
  const onOccurrence = (env: CommandEnvelope, body: OnOccurrence, apply: (work: Work, window: Window) => object) => {
    assertToday(body.today, clock.now());
    const { familyId, occurrenceKey, today } = body;
    const seriesId = occurrenceKey.split('~')[0] as string;
    return run(
      deps,
      env,
      familyId,
      async (directory) => {
        const [board, series, ...days] = await Promise.all([
          loadWindow(repo, directory, { from: today, to: today, today }, [occurrenceKey]),
          repo.get(familyId, 'TASK', seriesId),
          ...directory.members.filter((m) => m.status === 'active').map((m) => repo.get(familyId, 'DAYDONE', `${today}~${m.memberId}`)),
        ]);
        const read: Window = series ? { ...board, tasks: new Map([...board.tasks, [series.id, series]]) } : board;
        return { docs: [...read.tasks.values(), ...read.marks.values(), ...days.filter((d) => d !== undefined)], read };
      },
      (work, window) => ({ aggregateId: seriesId, result: apply(work, window) }),
    );
  };

  return {
    createRoutine: (env: CommandEnvelope, body: Fam & tasks.RoutineInput) => createTask(env, body.familyId, (work, active) => tasks.createRoutine(work, active, body)),
    createChore: (env: CommandEnvelope, body: Fam & tasks.ChoreInput) => createTask(env, body.familyId, (work, active) => tasks.createChore(work, active, body)),
    completeTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence & marks.CompleteInput) => onOccurrence(env, body, (work, window) => marks.complete(work, window, body)),
    reopenTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence) => onOccurrence(env, body, (work, window) => marks.reopen(work, window, body.occurrenceKey)),
    skipTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence) => onOccurrence(env, body, (work, window) => marks.skip(work, window, body.occurrenceKey)),
    unskipTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence) => onOccurrence(env, body, (work, window) => marks.unskip(work, window, body.occurrenceKey)),
    claimTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence & { release?: boolean }) => onOccurrence(env, body, (work, window) => marks.claim(work, window, body.occurrenceKey, body.release === true)),
  };
};

export type CommandHandlers = ReturnType<typeof createCommandHandlers>;

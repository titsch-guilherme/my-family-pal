import { actingMember, assertToday, loadWindow, occurrencesOf, parseKey, type AnyDoc, type Window } from '@mfp/servico-tarefas-e-calendario-shared';
import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import * as changes from '../domain/changes.ts';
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
const LAST_DAY = '9999-12-31';

interface Outcome {
  readonly aggregateId: string;
  readonly result?: object;
}

type Fam = { readonly familyId: string };
type OnSeries = Fam & { readonly seriesId: string; readonly occurrenceKey?: string; readonly today: string; readonly changes?: changes.TaskChanges };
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
    const output: CommandOutput = { aggregateId, ...(result ? { result } : {}), ...(versions.length > 0 ? { versions } : {}) };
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
      async () => ({ docs: [], read: (await repo.activeTasks(familyId)).filter((t) => t.endsBefore === null).length }),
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
        const read: Window = series && !series.deleted ? { ...board, tasks: new Map([...board.tasks, [series.id, series]]) } : board;
        return { docs: [...read.tasks.values(), ...read.marks.values(), ...days.filter((d) => d !== undefined)], read };
      },
      (work, window) => ({ aggregateId: seriesId, result: apply(work, window) }),
    );
  };

  /** A change to a series: reads it with every mark from the occurrence on, which the change may have to leave alone. */
  const onSeries = (env: CommandEnvelope, body: OnSeries, apply: (work: Work, window: Window) => object | undefined) => {
    assertToday(body.today, clock.now());
    const { familyId, seriesId, occurrenceKey, today } = body;
    const date = (occurrenceKey && parseKey(occurrenceKey)?.date) || today;
    return run(
      deps,
      env,
      familyId,
      async (directory) => {
        const [series, ahead] = await Promise.all([repo.get(familyId, 'TASK', seriesId), repo.marksBetween(familyId, date < today ? date : today, LAST_DAY)]);
        const { assignment, date: newDate, recurrence } = body.changes ?? {};
        // As it is and as it will be: a task that goes back to an owner or a date it had finds the marks of that time.
        const after = series && { ...series, ...(assignment ? { assignment } : {}), ...(newDate !== undefined ? { date: newDate } : {}), ...(recurrence !== undefined ? { recurrence } : {}) };
        const keys = [series, after].flatMap((s) => (s ? occurrencesOf(s, directory, today, today, today).map((o) => o.key) : []));
        const byKey = await repo.marks(familyId, [...new Set([...keys, ...(occurrenceKey ? [occurrenceKey] : [])])]);
        const own = [...ahead, ...byKey].filter((m) => m.seriesId === seriesId);
        const read: Window = { directory, from: today, to: today, today, tasks: new Map(series ? [[seriesId, series]] : []), marks: new Map(own.map((m) => [m.id, m])) };
        return { docs: [...read.tasks.values(), ...read.marks.values()], read };
      },
      (work, window) => {
        const result = apply(work, window);
        return { aggregateId: seriesId, ...(result ? { result } : {}) };
      },
    );
  };

  return {
    updateTask: (env: CommandEnvelope, body: OnSeries & changes.UpdateInput) => onSeries(env, body, (work, window) => changes.updateTask(work, window, body)),
    deleteTask: (env: CommandEnvelope, body: OnSeries & changes.DeleteInput) => onSeries(env, body, (work, window) => void changes.deleteTask(work, window, body)),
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

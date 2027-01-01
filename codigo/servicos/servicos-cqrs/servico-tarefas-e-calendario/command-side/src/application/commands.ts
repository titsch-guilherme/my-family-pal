import { createHash } from 'node:crypto';
import { actingMember, assertToday, connectionIdOf, enabledCalendars, lineageOf, loadWindow, occurrencesOf, parseKey, type AnyDoc, type CalendarConnection, type RewardRequest, type TaskSeries, type TaskTemplate, type Window } from '@mfp/servico-tarefas-e-calendario-shared';
import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import type { FieldCipher } from '@mfp/service-kit/crypto';
import { ConflictError, DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import * as calendar from '../domain/calendar.ts';
import * as changes from '../domain/changes.ts';
import * as connections from '../domain/connections.ts';
import * as marks from '../domain/marks.ts';
import * as rewards from '../domain/rewards.ts';
import * as stars from '../domain/stars.ts';
import * as tasks from '../domain/tasks.ts';
import * as templates from '../domain/templates.ts';
import { versionsOf } from '../domain/versions.ts';
import { Work } from '../domain/work.ts';
import { SourceError, type CalendarAccounts, type CalendarLinks, type SourceProblem, type SyncRequests } from '../ports/calendar-source.ts';
import { ConcurrentUpdateError, type Clock, type IdGenerator, type MemberDirectory, type TaskRepository } from '../ports/task-repository.ts';

export interface CommandDeps {
  readonly repo: TaskRepository;
  readonly directory: MemberDirectory;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  /** Encrypts links and tokens with the key of the service (ADR-0041, ADR-0088). */
  readonly cipher: FieldCipher;
  readonly links: CalendarLinks;
  /** `undefined`: the environment has no client registered with Google. */
  readonly accounts: CalendarAccounts | undefined;
  /** 32 random bytes in base64url: the `state` and the PKCE verifier of a connection. */
  readonly newSecret: () => string;
  readonly sync: SyncRequests;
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
type OnSeries = Fam & { readonly seriesId: string; readonly occurrenceKey?: string; readonly today: string; readonly changes?: changes.TaskChanges; readonly memberScope?: 'all' | 'one'; readonly scope?: changes.DeleteInput['scope'] };
type OnCalendar = Fam & { readonly calendarId: string };
type OnOccurrence = Fam & { readonly occurrenceKey: string; readonly today: string };

const LINK_PROBLEMS: Readonly<Record<SourceProblem, readonly [string, string]>> = {
  'not-allowed': ['link-not-allowed', 'Só aceitamos links públicos que começam com https:// ou webcal://.'],
  'not-a-calendar': ['link-not-a-calendar', 'Este endereço não é de uma agenda. Procure por um link que termina em .ics.'],
  'too-large': ['link-too-large', 'Esta agenda é grande demais para trazer.'],
  unreachable: ['link-unreachable', 'O link não respondeu. Confira o endereço e tente de novo.'],
  'access-removed': ['link-unreachable', 'O link não respondeu. Confira o endereço e tente de novo.'],
  'permission-missing': ['link-unreachable', 'O link não respondeu. Confira o endereço e tente de novo.'],
};

const unavailable = (): DomainError => new DomainError('google-unavailable', 'O Google não respondeu. Tente de novo daqui a pouco.', 503);

const accountProblem = (error: unknown): unknown => {
  if (!(error instanceof SourceError)) return error;
  if (error.problem === 'access-removed') return connections.connectionExpired();
  if (error.problem === 'permission-missing') return new DomainError('permission-missing', 'Sem a permissão de ver agendas e eventos, não dá para trazer a agenda.', 422);
  return unavailable();
};

/** What encrypts a credential is bound to its connection: copied to another one, it does not open. */
export const cipherContext = (familyId: string, connectionId: string) => ({ family_id: familyId, connection_id: connectionId });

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
  /** `false` in a step before the one that answers: only the last one records the request. */
  last = true,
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
      await repo.commit({ familyId, change, meta, ...(last ? { idempotency: idempotency.recordFor(output) } : {}) });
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

  /** A series cut by "this and the next ones" goes on in another one: only the last one counts. */
  const countActive = (active: ReadonlyArray<TaskSeries>) => active.filter((t) => t.endsBefore === null).length;

  const createTask = (env: CommandEnvelope, { familyId, saveAsTemplate }: Fam & { readonly saveAsTemplate?: boolean }, create: (work: Work, active: number) => string) =>
    run(
      deps,
      env,
      familyId,
      async () => {
        const [active, box] = await Promise.all([repo.activeTasks(familyId), saveAsTemplate ? repo.templates(familyId) : []]);
        return { docs: [], read: { active: countActive(active), room: box.length < templates.MAX_TEMPLATES } };
      },
      (work, { active, room }) => {
        const seriesId = create(work, active);
        // With the box full the task is created all the same, and the answer has no template (FL-TAR-MODELO-01, E1).
        const templateId = saveAsTemplate && room ? templates.store(work, templates.contentOfTask(work.get('TASK', seriesId) as TaskSeries)) : undefined;
        return { aggregateId: seriesId, result: { seriesId, ...(templateId ? { templateId } : {}) } };
      },
    );

  /** A command about one template, or a new one: reads the whole box, which has at most 100. */
  const onTemplates = (env: CommandEnvelope, familyId: string, seriesId: string | undefined, apply: (work: Work, box: ReadonlyArray<TaskTemplate>) => Outcome) =>
    run(
      deps,
      env,
      familyId,
      async () => {
        const [box, series] = await Promise.all([repo.templates(familyId), seriesId ? repo.get(familyId, 'TASK', seriesId) : undefined]);
        return { docs: [...box, ...(series ? [series] : [])], read: box };
      },
      apply,
    );

  type OnRewards = { readonly count: number; readonly waiting: ReadonlyArray<RewardRequest> };
  /** A command about stars or rewards: reads the balances, the rewards (at most 50) and the requests without an answer. */
  const onRewards = (env: CommandEnvelope, familyId: string, requestId: string | undefined, apply: (work: Work, read: OnRewards) => Outcome) =>
    run(
      deps,
      env,
      familyId,
      async () => {
        const [balances, all, requests, asked] = await Promise.all([
          repo.balances(familyId),
          repo.rewards(familyId),
          repo.requests(familyId, LAST_DAY),
          requestId ? repo.get(familyId, 'REQUEST', requestId) : undefined,
        ]);
        return { docs: [...balances, ...all, ...requests, ...(asked ? [asked] : [])], read: { count: all.length, waiting: requests } };
      },
      apply,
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
        const [board, series, balances, ...days] = await Promise.all([
          loadWindow(repo, directory, { from: today, to: today, today }, [occurrenceKey]),
          repo.get(familyId, 'TASK', seriesId),
          repo.balances(familyId),
          ...directory.members.filter((m) => m.status === 'active').map((m) => repo.get(familyId, 'DAYDONE', `${today}~${m.memberId}`)),
        ]);
        // The board has only the active ones, and there it already dropped the links to occurrences that are gone.
        const read: Window = series && !series.deleted ? { ...board, tasks: new Map([[series.id, series], ...board.tasks]) } : board;
        return { docs: [...read.tasks.values(), ...read.marks.values(), ...balances, ...days.filter((d) => d !== undefined)], read };
      },
      (work, window) => ({ aggregateId: seriesId, result: apply(work, window) }),
    );
  };

  /** The other parts of a task that "this and the next ones" divided. */
  const partsOf = async (series: TaskSeries): Promise<TaskSeries[]> =>
    changes.wasDivided(series) ? lineageOf(series, await repo.everyTask(series.familyId)).filter((part) => part.id !== series.id && !part.deleted) : [];

  /** Everything about a task divided more times than one transaction holds goes away a bit at a time, the opened part last. */
  const eraseFarParts = async (env: CommandEnvelope, { familyId, seriesId, today }: OnSeries): Promise<void> => {
    for (;;) {
      const series = await repo.get(familyId, 'TASK', seriesId);
      const parts = series && !series.deleted ? await partsOf(series) : [];
      if (parts.length < changes.MAX_PARTS) return;
      const some = parts.slice(0, changes.MAX_PARTS);
      const load = async (directory: Work['directory']) => ({ docs: await repo.tasks(familyId, some.map((part) => part.id)), read: { directory, from: today, to: today, today, tasks: new Map(), marks: new Map() } });
      await run(deps, env, familyId, load, (work, window) => (changes.eraseParts(work, window, some.map((part) => work.get('TASK', part.id) as TaskSeries)), { aggregateId: seriesId }), false);
    }
  };

  /** A change to a series: reads it with every mark from the occurrence on, which the change may have to leave alone. */
  const onSeries = (env: CommandEnvelope, body: OnSeries, apply: (work: Work, window: Window, active: number, parts: ReadonlyArray<TaskSeries>) => object | undefined) => {
    assertToday(body.today, clock.now());
    const { familyId, seriesId, occurrenceKey, today } = body;
    const date = (occurrenceKey && parseKey(occurrenceKey)?.date) || today;
    return run(
      deps,
      env,
      familyId,
      async (directory) => {
        const [series, ahead, active] = await Promise.all([
          repo.get(familyId, 'TASK', seriesId),
          repo.marksBetween(familyId, date < today ? date : today, LAST_DAY),
          // Only a change for one member leaves one more active series.
          body.memberScope === 'one' ? repo.activeTasks(familyId) : [],
        ]);
        const parts = series && (body.scope === 'all' || (body.scope === 'thisAndFollowing' && !body.changes)) ? await partsOf(series) : [];
        const read = new Set([seriesId, ...parts.map((part) => part.id)]);
        const { assignment, date: newDate, recurrence } = body.changes ?? {};
        // As it is and as it will be: a task that goes back to an owner or a date it had finds the marks of that time.
        const after = series && { ...series, ...(assignment ? { assignment } : {}), ...(newDate !== undefined ? { date: newDate } : {}), ...(recurrence !== undefined ? { recurrence } : {}) };
        const keys = [series, after].flatMap((s) => (s ? occurrencesOf(s, directory, today, today, today).map((o) => o.key) : []));
        const byKey = await repo.marks(familyId, [...new Set([...keys, ...(occurrenceKey ? [occurrenceKey] : [])])]);
        const own = [...ahead, ...byKey].filter((m) => read.has(m.seriesId));
        const window: Window = { directory, from: today, to: today, today, tasks: new Map(series ? [[seriesId, series]] : []), marks: new Map(own.map((m) => [m.id, m])) };
        return { docs: [...window.tasks.values(), ...parts, ...window.marks.values()], read: { window, active: countActive(active), parts } };
      },
      (work, { window, active, parts }) => {
        const result = apply(work, window, active, parts);
        return { aggregateId: seriesId, ...(result ? { result } : {}) };
      },
    );
  };

  /** A change to a calendar event: everything about it is in its own document. */
  const onEvent = (env: CommandEnvelope, { familyId, eventId }: Fam & { readonly eventId: string }, apply: (work: Work) => object | undefined) =>
    run(
      deps,
      env,
      familyId,
      async () => {
        const event = await repo.get(familyId, 'CALEVENT', eventId);
        return { docs: event ? [event] : [], read: undefined };
      },
      (work) => {
        const result = apply(work);
        return { aggregateId: eventId, ...(result ? { result } : {}) };
      },
    );

  type OnConnections = ReadonlyArray<CalendarConnection>;
  /** A command about the connected calendars: reads them all, at most 25 documents, for the limits of the family. */
  const onConnections = (env: CommandEnvelope, familyId: string, also: { readonly credential?: string; readonly pending?: string }, apply: (work: Work, all: OnConnections) => Outcome) =>
    run(
      deps,
      env,
      familyId,
      async () => {
        const [all, credential, pending] = await Promise.all([
          repo.connections(familyId),
          also.credential ? repo.get(familyId, 'CREDENTIAL', also.credential) : undefined,
          also.pending ? repo.get(familyId, 'PENDING', also.pending) : undefined,
        ]);
        return { docs: [...all, ...(credential ? [credential] : []), ...(pending ? [pending] : [])], read: all };
      },
      apply,
    );

  /** The rules run once with nothing to save, before anything outside is called. */
  const rehearse = async (env: CommandEnvelope, familyId: string, docs: ReadonlyArray<AnyDoc>): Promise<{ readonly work: Work; readonly all: OnConnections }> => {
    const directory = await deps.directory.get(familyId);
    const work = new Work({ now: clock.now(), newId: () => '-' }, directory as Work['directory'], actingMember(directory, env.actor.userId), docs);
    return { work, all: await repo.connections(familyId) };
  };

  const startCalendarConnection = async (env: CommandEnvelope, { familyId, ...input }: Fam & connections.StartInput): Promise<CommandOutput> => {
    const { accounts } = deps;
    if (!accounts) throw unavailable();
    const [state, verifier] = [deps.newSecret(), deps.newSecret()];
    return onConnections(env, familyId, {}, (work, all) => {
      const { account, expiresAt } = connections.startAccount(work, all, input, state, verifier);
      const challenge = createHash('sha256').update(verifier).digest('base64url');
      return { aggregateId: input.connectionId ?? familyId, result: { authorizationUrl: accounts.authorizationUrl({ platform: input.platform, state, challenge, account }), state, expiresAt } };
    });
  };

  /** The code is exchanged here: the app never sees a token. */
  const finishCalendarConnection = async (env: CommandEnvelope, { familyId, state, code }: Fam & { readonly state: string; readonly code: string }): Promise<CommandOutput> => {
    const { accounts } = deps;
    if (!accounts) throw unavailable();
    const started = await repo.get(familyId, 'PENDING', state);
    const { work, all } = await rehearse(env, familyId, started ? [started] : []);
    const pending = connections.pendingAccount(work, state);
    const { secret, ...account } = await accounts.connect({ platform: pending.platform, code, verifier: pending.verifier }).catch((error: unknown) => {
      throw accountProblem(error);
    });
    const before = connections.connectionOf(work, all, pending, account);
    const connectionId = before?.id ?? deps.ids.next();
    const cipher = await deps.cipher.encrypt(secret, cipherContext(familyId, connectionId));
    const output = await onConnections(env, familyId, { credential: connectionId, pending: state }, (fresh, now) => {
      // Connected or disconnected meanwhile, in another window: the token was encrypted for the other case.
      if (connections.connectionOf(fresh, now, pending, account)?.id !== before?.id) throw new ConflictError('Outra alteração foi feita ao mesmo tempo; tente de novo.', 'concurrent-update');
      const calendars = connections.finishAccount(fresh, now, state, account, connectionId, cipher);
      const result = calendars.map(({ calendarId, name, enabled, detail, ownerMemberId }) => ({ calendarId, name, enabled, detail, ownerMemberId, lastSyncedAt: null, problem: null }));
      return { aggregateId: connectionId, result: { connectionId, calendars: result } };
    });
    // Connected again: what was already on comes back now, not when its turn would come.
    if (before) await deps.sync.request(familyId, enabledCalendars([before]).map(({ calendar }) => calendar.calendarId), 'due');
    return output;
  };

  /** The link is opened only after everything else is right, so that this is not a way to open addresses. */
  const subscribeCalendarLink = async (env: CommandEnvelope, { familyId, url, ...input }: Fam & connections.LinkInput & { readonly url: string }): Promise<CommandOutput> => {
    const connectionId = input.calendarId === undefined ? deps.ids.next() : connectionIdOf(input.calendarId);
    const { work, all: connected } = await rehearse(env, familyId, []);
    connections.subscribeLink(work, connected, input, connectionId, '');
    try {
      await deps.links.check(url);
    } catch (error) {
      if (!(error instanceof SourceError)) throw error;
      const [code, message] = LINK_PROBLEMS[error.problem];
      throw new DomainError(code, message, 422, [{ pointer: '/url', detail: error.problem }]);
    }
    const cipher = await deps.cipher.encrypt(url, cipherContext(familyId, connectionId));
    return onConnections(env, familyId, { credential: connectionId }, (fresh, all) => {
      const calendarId = connections.subscribeLink(fresh, all, input, connectionId, cipher);
      return { aggregateId: calendarId, result: { calendarId } };
    });
  };

  return {
    startCalendarConnection,
    finishCalendarConnection,
    subscribeCalendarLink,
    updateExternalCalendar: (env: CommandEnvelope, body: Fam & connections.UpdateCalendarInput) =>
      onConnections(env, body.familyId, {}, (work, all) => {
        connections.updateCalendar(work, all, body);
        return { aggregateId: body.calendarId };
      }),
    removeExternalCalendar: (env: CommandEnvelope, body: OnCalendar) =>
      onConnections(env, body.familyId, {}, (work, all) => {
        connections.removeLink(work, all, body.calendarId);
        return { aggregateId: body.calendarId };
      }),
    disconnectCalendarAccount: (env: CommandEnvelope, body: Fam & { readonly connectionId: string }) =>
      onConnections(env, body.familyId, {}, (work, all) => {
        connections.disconnectAccount(work, all, body.connectionId);
        return { aggregateId: body.connectionId };
      }),
    /** Accepted: the calendars are read later. One that was read less than a minute ago is not read again. */
    refreshExternalCalendar: async (env: CommandEnvelope, body: Fam & { readonly calendarId?: string }): Promise<CommandOutput> => {
      let calendarIds: ReadonlyArray<string> = [];
      const output = await onConnections(env, body.familyId, {}, (work, all) => {
        calendarIds = connections.calendarsToRefresh(work, all, body.calendarId);
        return { aggregateId: body.calendarId ?? body.familyId };
      });
      await deps.sync.request(body.familyId, calendarIds, 'asked');
      return output;
    },
    createEvent: (env: CommandEnvelope, body: Fam & calendar.CreateEventInput) =>
      run(
        deps,
        env,
        body.familyId,
        async () => ({ docs: [], read: undefined }),
        (work) => {
          const eventId = calendar.createEvent(work, body);
          return { aggregateId: eventId, result: { eventId } };
        },
      ),
    updateEvent: (env: CommandEnvelope, body: Fam & calendar.UpdateEventInput) => onEvent(env, body, (work) => calendar.updateEvent(work, body)),
    deleteEvent: (env: CommandEnvelope, body: Fam & calendar.DeleteEventInput) => onEvent(env, body, (work) => void calendar.deleteEvent(work, body)),
    updateTask: (env: CommandEnvelope, body: OnSeries & changes.UpdateInput) => onSeries(env, body, (work, window, active) => changes.updateTask(work, window, body, active)),
    deleteTask: async (env: CommandEnvelope, body: OnSeries & changes.DeleteInput) => {
      if (body.scope === 'all') await eraseFarParts(env, body);
      return onSeries(env, body, (work, window, _active, parts) => void changes.deleteTask(work, window, body, parts));
    },
    createRoutine: (env: CommandEnvelope, body: Fam & tasks.RoutineInput) => createTask(env, body, (work, active) => tasks.createRoutine(work, active, body)),
    createChore: (env: CommandEnvelope, body: Fam & tasks.ChoreInput) => createTask(env, body, (work, active) => tasks.createChore(work, active, body)),
    saveTaskTemplate: (env: CommandEnvelope, body: Fam & templates.SaveTemplateInput) =>
      onTemplates(env, body.familyId, body.seriesId, (work, box) => {
        const templateId = templates.saveTemplate(work, box, body);
        return { aggregateId: templateId, result: { templateId } };
      }),
    updateTaskTemplate: (env: CommandEnvelope, body: Fam & templates.UpdateTemplateInput) =>
      onTemplates(env, body.familyId, undefined, (work) => {
        templates.updateTemplate(work, body);
        return { aggregateId: body.templateId };
      }),
    deleteTaskTemplate: (env: CommandEnvelope, body: Fam & { readonly templateId: string }) =>
      onTemplates(env, body.familyId, undefined, (work) => {
        templates.deleteTemplate(work, body.templateId);
        return { aggregateId: body.templateId };
      }),
    adjustStars: (env: CommandEnvelope, body: Fam & stars.AdjustInput) => onRewards(env, body.familyId, undefined, (work) => ({ aggregateId: body.memberId, result: stars.adjustStars(work, body) })),
    saveReward: (env: CommandEnvelope, body: Fam & rewards.SaveRewardInput) =>
      onRewards(env, body.familyId, undefined, (work, { count }) => {
        const rewardId = rewards.saveReward(work, count, body);
        return { aggregateId: rewardId, result: { rewardId } };
      }),
    deleteReward: (env: CommandEnvelope, body: Fam & { readonly rewardId: string }) =>
      onRewards(env, body.familyId, undefined, (work, { waiting }) => {
        rewards.deleteReward(work, waiting, body.rewardId);
        return { aggregateId: body.rewardId };
      }),
    redeemReward: (env: CommandEnvelope, body: Fam & rewards.RedeemInput) =>
      onRewards(env, body.familyId, undefined, (work, { waiting }) => ({ aggregateId: body.rewardId, result: rewards.redeem(work, waiting, body) })),
    decideRewardRequest: (env: CommandEnvelope, body: Fam & { readonly requestId: string; readonly decision: 'accept' | 'decline' }) =>
      onRewards(env, body.familyId, body.requestId, (work) => {
        rewards.decideRequest(work, body.requestId, body.decision);
        return { aggregateId: body.requestId };
      }),
    completeTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence & marks.CompleteInput) => onOccurrence(env, body, (work, window) => marks.complete(work, window, body)),
    reopenTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence) => onOccurrence(env, body, (work, window) => marks.reopen(work, window, body.occurrenceKey)),
    skipTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence) => onOccurrence(env, body, (work, window) => marks.skip(work, window, body.occurrenceKey)),
    unskipTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence) => onOccurrence(env, body, (work, window) => marks.unskip(work, window, body.occurrenceKey)),
    claimTaskOccurrence: (env: CommandEnvelope, body: OnOccurrence & { release?: boolean }) => onOccurrence(env, body, (work, window) => marks.claim(work, window, body.occurrenceKey, body.release === true)),
  };
};

export type CommandHandlers = ReturnType<typeof createCommandHandlers>;

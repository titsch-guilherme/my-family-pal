// HTTP adapter of TasksGateway: servico-tarefas-e-calendario (slug planner); the family and its members come from the
// identity service. The board waits for what this session wrote (ADR-0078).

import { command, isHttpError, query, readMyContext, readYourWritesOf, versionsParam, type HttpClient, type QueryParams } from '@mfp/web-networking';
import type { BoardDay, Member, Occurrence } from '../../domain/board.ts';
import type { HabitProgress } from '../../domain/habit.ts';
import type { FoundTask } from '../../domain/search.ts';
import type { Rewards, Stars } from '../../domain/stars.ts';
import type { TaskDetail } from '../../domain/task.ts';
import type { TaskTemplate } from '../../domain/template.ts';
import { TaskRefusedError, type Call, type TaskRefusal, type TasksGateway } from '../../domain/tasks-gateway.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly name: string; readonly memberId: string; readonly kind: string } | null;
}
interface MembersPage {
  readonly items: ReadonlyArray<Member & { readonly status?: string }>;
  readonly nextToken?: string | null;
}

/** Kinds of document GetTaskBoard, GetTask and GetHabitProgress read. */
const BOARD_KINDS = ['task/', 'mark/'];

const REFUSALS: Readonly<Record<string, TaskRefusal>> = {
  'task-not-found': 'gone',
  // Somebody ended the repetition before this time, or deleted only this one.
  'occurrence-not-found': 'gone',
  'version-conflict': 'changed',
  'date-outside-cycle': 'dateOutsideCycle',
  'too-many-tasks': 'tooMany',
  'template-not-found': 'gone',
  'template-exists': 'templateExists',
  'too-many-templates': 'boxFull',
  'reward-not-found': 'gone',
  'too-many-rewards': 'tooManyRewards',
  'reward-changed': 'costChanged',
  'insufficient-stars': 'notEnoughStars',
  'already-requested': 'alreadyAsked',
  'request-decided': 'alreadyAnswered',
};
const refusalOf = (error: unknown): unknown => {
  const reason = isHttpError(error) && REFUSALS[String(error.problem?.code)];
  return reason ? new TaskRefusedError(reason, error) : error;
};

export function createHttpTasksGateway(http: HttpClient): TasksGateway {
  const written = readYourWritesOf(http);
  const signal = (call?: Call) => (call?.signal ? { signal: call.signal } : {});
  const getFamily = <T>(aggregateId: string | undefined, name: string, params: QueryParams, call?: Call) =>
    written.read(
      aggregateId,
      (minVersion) => query<T>(http, { service: 'family', name, params: { ...params, ...(minVersion === undefined ? {} : { minVersion }) }, ...signal(call) }),
      call?.signal,
    );
  const send = async <T>(name: string, body: object): Promise<T> => {
    const accepted = await command<T>(http, { service: 'planner', name, body });
    written.record(accepted.versions);
    return accepted.result as T;
  };
  const change = async <T = void>(name: string, body: object): Promise<T> => {
    try {
      return await send<T>(name, body);
    } catch (error) {
      throw refusalOf(error);
    }
  };
  /** A planner query that waits for what this session wrote of the kinds of document it reads. */
  const read = <T>(name: string, params: object, kinds: ReadonlyArray<string>, call?: Call): Promise<T> =>
    written.readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(kind)),
      (pending) => query<T>(http, { service: 'planner', name, params: { ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) }, ...signal(call) }),
      call?.signal,
    );

  return {
    async getContext(call) {
      const context = await readMyContext<MyContext>(http, call?.signal);
      if (!context.family) return null;
      const { familyId, name, memberId, kind } = context.family;
      const members: Member[] = [];
      let nextToken: string | null | undefined;
      do {
        const page: MembersPage = await getFamily(familyId, 'ListFamilyMembers', { familyId, limit: 100, ...(nextToken ? { nextToken } : {}) }, call);
        members.push(...page.items.filter((m) => (m.status ?? 'active') === 'active').map((m) => ({ memberId: m.memberId, displayName: m.displayName })));
        nextToken = page.nextToken;
      } while (nextToken);
      return { familyId, familyName: name, memberId, isAdult: kind === 'adult', members };
    },
    async getBoard(period, call) {
      const { days } = await read<{ readonly days: ReadonlyArray<BoardDay> }>('GetTaskBoard', period, BOARD_KINDS, call);
      return days;
    },
    async getTask(input, call) {
      try {
        return await read<TaskDetail>('GetTask', input, BOARD_KINDS, call);
      } catch (error) {
        throw refusalOf(error);
      }
    },
    async getHabit(input, call) {
      try {
        return await read<HabitProgress>('GetHabitProgress', input, BOARD_KINDS, call);
      } catch (error) {
        throw refusalOf(error);
      }
    },
    createRoutine: (input) => change('CreateRoutine', input),
    createChore: (input) => change('CreateChore', input),
    updateTask: (input) => change('UpdateTask', input),
    deleteTask: (input) => change('DeleteTask', input),
    async search(input, call) {
      const found: FoundTask[] = [];
      let nextToken: string | null = null;
      do {
        const page: { readonly items: ReadonlyArray<FoundTask>; readonly nextToken: string | null } = await read('SearchTasks', { ...input, ...(nextToken ? { nextToken } : {}) }, BOARD_KINDS, call);
        found.push(...page.items);
        nextToken = page.nextToken;
      } while (nextToken);
      return found;
    },
    async listTemplates(input, call) {
      const { templates } = await read<{ readonly templates: ReadonlyArray<TaskTemplate> }>('ListTaskTemplates', input, ['template/'], call);
      return templates;
    },
    saveTemplate: (input) => change('SaveTaskTemplate', input),
    updateTemplate: (input) => change('UpdateTaskTemplate', input),
    deleteTemplate: (input) => change('DeleteTaskTemplate', input),
    getStars: (input, call) => read<Stars>('GetStars', input, ['balance/'], call),
    adjustStars: async (input) => void (await change('AdjustStars', input)),
    listRewards: (input, call) => read<Rewards>('ListRewards', input, ['reward/', 'request/'], call),
    saveReward: async ({ familyId, reward: { icon, description, memberIds, ...reward }, existing }) =>
      void (await change('SaveReward', { familyId, ...existing, ...reward, ...(icon ? { icon } : {}), ...(description ? { description } : {}), ...(memberIds ? { memberIds } : {}) })),
    deleteReward: (input) => change('DeleteReward', input),
    redeemReward: (input) => change('RedeemReward', input),
    decideRequest: (input) => change('DecideRewardRequest', input),
    complete: (input) => send('CompleteTaskOccurrence', input),
    reopen: (input) => send('ReopenTaskOccurrence', input),
    skip: (input) => send('SkipTaskOccurrence', input),
    unskip: (input) => send('UnskipTaskOccurrence', input),
    claim: async (input) => (await send<{ readonly occurrence: Occurrence }>('ClaimTaskOccurrence', input)).occurrence,
  };
}

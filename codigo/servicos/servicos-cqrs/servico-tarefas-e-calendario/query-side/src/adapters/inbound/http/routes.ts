// HTTP input adapter: one route per contract in `codigo/contratos/planner/queries`. No business rule here.
import GetEvent from '@mfp/contracts/planner/queries/GetEvent.v1.json' with { type: 'json' };
import GetHabitProgress from '@mfp/contracts/planner/queries/GetHabitProgress.v1.json' with { type: 'json' };
import GetStars from '@mfp/contracts/planner/queries/GetStars.v1.json' with { type: 'json' };
import GetTask from '@mfp/contracts/planner/queries/GetTask.v1.json' with { type: 'json' };
import GetTaskBoard from '@mfp/contracts/planner/queries/GetTaskBoard.v1.json' with { type: 'json' };
import ListCalendarConnections from '@mfp/contracts/planner/queries/ListCalendarConnections.v1.json' with { type: 'json' };
import ListCalendarEntries from '@mfp/contracts/planner/queries/ListCalendarEntries.v1.json' with { type: 'json' };
import ListRewards from '@mfp/contracts/planner/queries/ListRewards.v1.json' with { type: 'json' };
import ListTaskTemplates from '@mfp/contracts/planner/queries/ListTaskTemplates.v1.json' with { type: 'json' };
import SearchCalendar from '@mfp/contracts/planner/queries/SearchCalendar.v1.json' with { type: 'json' };
import SearchTasks from '@mfp/contracts/planner/queries/SearchTasks.v1.json' with { type: 'json' };
import { registerQuery, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { Caller, QueryHandlers } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

type Contract = { readonly properties: { readonly params: object } };
type Handler = (caller: Caller, params: never) => Promise<unknown>;

export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  const routes: ReadonlyArray<readonly [string, Contract, Handler]> = [
    ['GetTaskBoard', GetTaskBoard, handlers.getTaskBoard],
    ['GetTask', GetTask, handlers.getTask],
    ['SearchTasks', SearchTasks, handlers.searchTasks],
    ['ListTaskTemplates', ListTaskTemplates, handlers.listTaskTemplates],
    ['GetHabitProgress', GetHabitProgress, handlers.getHabitProgress],
    ['GetStars', GetStars, handlers.getStars],
    ['ListRewards', ListRewards, handlers.listRewards],
    ['ListCalendarEntries', ListCalendarEntries, handlers.listCalendarEntries],
    ['ListCalendarConnections', ListCalendarConnections, handlers.listCalendarConnections],
    ['GetEvent', GetEvent, handlers.getEvent],
    ['SearchCalendar', SearchCalendar, handlers.searchCalendar],
  ];
  for (const [name, contract, handle] of routes) {
    registerQuery<never, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      querySchema: contract.properties.params as JsonSchema,
      handler: ({ actor, query }) => handle({ actor }, query),
    });
  }
};

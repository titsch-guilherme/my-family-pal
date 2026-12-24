// HTTP input adapter: one route per contract in `codigo/contratos/planner/queries`. No business rule here.
import GetTaskBoard from '@mfp/contracts/planner/queries/GetTaskBoard.v1.json' with { type: 'json' };
import { registerQuery, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { Caller, QueryHandlers } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

type Contract = { readonly properties: { readonly params: object } };
type Handler = (caller: Caller, params: never) => Promise<unknown>;

export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  const routes: ReadonlyArray<readonly [string, Contract, Handler]> = [['GetTaskBoard', GetTaskBoard, handlers.getTaskBoard]];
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

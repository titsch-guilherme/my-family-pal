import AdminGetMyOperator from '@mfp/contracts/backoffice/admin/queries/AdminGetMyOperator.v1.json' with { type: 'json' };
import AdminListOperators from '@mfp/contracts/backoffice/admin/queries/AdminListOperators.v1.json' with { type: 'json' };
import AdminSearchAuditLog from '@mfp/contracts/backoffice/admin/queries/AdminSearchAuditLog.v1.json' with { type: 'json' };
import { registerQuery, type ServiceApp } from '@mfp/service-kit';
import type { FastifyRequest } from 'fastify';
import type { SearchAuditLog, searchAuditLog } from '../../../application/audit-log.ts';
import type { ListOperators, getMyOperator, listOperators } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import type { Auditor } from './auditor.ts';
import { queryOperation, type Operation } from './operations.ts';
import { sessionOf } from './session-hook.ts';

const GET_MY_OPERATOR = queryOperation(AdminGetMyOperator);
const LIST_OPERATORS = queryOperation(AdminListOperators);
const SEARCH_AUDIT_LOG = queryOperation(AdminSearchAuditLog);
export const QUERY_OPERATIONS: ReadonlyArray<Operation> = [GET_MY_OPERATOR, LIST_OPERATORS, SEARCH_AUDIT_LOG];

export interface QueryHandlers {
  readonly getMyOperator: ReturnType<typeof getMyOperator>;
  readonly listOperators: ReturnType<typeof listOperators>;
  readonly searchAuditLog: ReturnType<typeof searchAuditLog>;
}

const accessTokenOf = (request: FastifyRequest): string => (request.headers.authorization ?? '').replace(/^Bearer\s+/i, '');

export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers, auditor: Auditor): void => {
  const route = <TQuery>(operation: Operation, handle: (query: TQuery, request: FastifyRequest) => Promise<unknown>): void =>
    registerQuery<TQuery, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name: operation.name,
      querySchema: operation.input,
      handler: async ({ query, request }) => {
        const result = await handle(query, request);
        // No personal data leaves without its record: a trail that is down fails the query.
        await auditor.record(request, operation, 'done');
        return result;
      },
    });

  route(GET_MY_OPERATOR, (_query, request) => handlers.getMyOperator(sessionOf(request), accessTokenOf(request)));
  route<ListOperators>(LIST_OPERATORS, (query, request) => handlers.listOperators(query, sessionOf(request)));
  route<SearchAuditLog>(SEARCH_AUDIT_LOG, (query, request) => handlers.searchAuditLog(query, sessionOf(request)));
};

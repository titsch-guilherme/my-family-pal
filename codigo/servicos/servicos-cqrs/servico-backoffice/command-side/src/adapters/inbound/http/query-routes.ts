import AdminGetActionRequest from '@mfp/contracts/backoffice/admin/queries/AdminGetActionRequest.v1.json' with { type: 'json' };
import AdminGetMyOperator from '@mfp/contracts/backoffice/admin/queries/AdminGetMyOperator.v1.json' with { type: 'json' };
import AdminListConnectedClients from '@mfp/contracts/backoffice/admin/queries/AdminListConnectedClients.v1.json' with { type: 'json' };
import AdminListOperators from '@mfp/contracts/backoffice/admin/queries/AdminListOperators.v1.json' with { type: 'json' };
import AdminSearchAuditLog from '@mfp/contracts/backoffice/admin/queries/AdminSearchAuditLog.v1.json' with { type: 'json' };
import type { AdminApi } from '@mfp/admin-kit';
import type { FastifyRequest } from 'fastify';
import type { getActionRequest } from '../../../application/action-requests.ts';
import type { listConnectedClients } from '../../../application/connected-clients.ts';
import type { searchAuditLog } from '../../../application/audit-log.ts';
import type { getMyOperator, listOperators } from '../../../application/queries.ts';

export interface QueryHandlers {
  readonly getActionRequest: ReturnType<typeof getActionRequest>;
  readonly getMyOperator: ReturnType<typeof getMyOperator>;
  readonly listConnectedClients: ReturnType<typeof listConnectedClients>;
  readonly listOperators: ReturnType<typeof listOperators>;
  readonly searchAuditLog: ReturnType<typeof searchAuditLog>;
}

const accessTokenOf = (request: FastifyRequest): string => (request.headers.authorization ?? '').replace(/^Bearer\s+/i, '');

export const registerQueryRoutes = (admin: AdminApi, handlers: QueryHandlers): void => {
  admin.query(AdminGetMyOperator, (_query, session, request) => handlers.getMyOperator(session, accessTokenOf(request)));
  admin.query(AdminGetActionRequest, handlers.getActionRequest);
  admin.query(AdminListConnectedClients, handlers.listConnectedClients);
  admin.query(AdminListOperators, handlers.listOperators);
  admin.query(AdminSearchAuditLog, handlers.searchAuditLog);
};

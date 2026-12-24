import type { FastifyRequest } from 'fastify';
import type { TokenClaims } from '../../../application/session.ts';
import type { AuditRecord, AuditTrail, Clock, IdGenerator } from '../../../ports/backoffice.ts';
import type { Operation } from './operations.ts';

export type Reason = NonNullable<AuditRecord['reason']>;

export interface AuditDetails {
  readonly targetId?: string | undefined;
  readonly reason?: Reason | undefined;
  /** Who asked, when no session was opened. */
  readonly token?: TokenClaims;
}

export interface Auditor {
  record(request: FastifyRequest, operation: Operation, result: AuditRecord['result'], details?: AuditDetails, code?: string): Promise<void>;
  refused(request: FastifyRequest, operation: Operation, code: string, details?: AuditDetails): Promise<void>;
}

/** Fills the fields every record has (RN-BKO-AUDIT-002) from the request. */
export const createAuditor = ({ trail, clock, ids }: { readonly trail: AuditTrail; readonly clock: Clock; readonly ids: IdGenerator }): Auditor => {
  const record: Auditor['record'] = (request, operation, result, details = {}, code) => {
    const session = request.operatorSession;
    return trail.append({
      id: ids.next(),
      at: clock.now(),
      operatorId: session?.operator.operatorId ?? details.token?.subject ?? 'unknown',
      roles: session?.operator.roles ?? [],
      channel: session?.channel,
      clientId: session?.clientId ?? details.token?.clientId ?? 'unknown',
      operation: operation.name,
      ...(details.targetId ? { target: { type: 'operator', id: details.targetId } } : {}),
      ...(details.reason ? { reason: details.reason } : {}),
      result,
      ...(code ? { code } : {}),
      correlationId: request.ctx.correlationId,
    });
  };
  return { record, refused: (request, operation, code, details) => record(request, operation, 'refused', details, code) };
};

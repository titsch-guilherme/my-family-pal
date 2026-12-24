import type { FastifyRequest } from 'fastify';
import type { TokenClaims } from '../../../application/session.ts';
import { isTestOperator, type Operator } from '../../../domain/operator.ts';
import type { AuditChange, AuditRecord, AuditTarget, AuditTrail, Channel, Clock, IdGenerator } from '../../../ports/backoffice.ts';
import type { Operation } from './operations.ts';

export type Reason = NonNullable<AuditRecord['reason']>;

export interface AuditDetails {
  readonly target?: AuditTarget | undefined;
  readonly reason?: Reason | undefined;
  /** Who asked, when no session was opened. */
  readonly token?: TokenClaims;
  readonly operator?: Operator | undefined;
  readonly channel?: Channel;
  readonly changes?: ReadonlyArray<AuditChange> | undefined;
}

export interface Auditor {
  record(request: FastifyRequest, operation: Operation, result: AuditRecord['result'], details?: AuditDetails, code?: string): Promise<void>;
  refused(request: FastifyRequest, operation: Operation, code: string, details?: AuditDetails): Promise<void>;
}

/** Fills the fields every record has (RN-BKO-AUDIT-002) from the request. */
export const createAuditor = ({ trail, clock, ids }: { readonly trail: AuditTrail; readonly clock: Clock; readonly ids: IdGenerator }): Auditor => {
  const record: Auditor['record'] = (request, operation, result, details = {}, code) => {
    const session = request.operatorSession;
    const operator = session?.operator ?? details.operator;
    const at = clock.now();
    return trail.append({
      id: ids.next(),
      at,
      operatorId: operator?.operatorId ?? details.token?.subject ?? 'unknown',
      roles: operator?.roles ?? [],
      channel: session?.channel ?? details.channel,
      clientId: session?.clientId ?? details.token?.clientId ?? 'unknown',
      operation: operation.name,
      ...(details.target ? { target: details.target } : {}),
      ...(details.reason ? { reason: details.reason } : {}),
      result,
      ...(code ? { code } : {}),
      correlationId: request.ctx.correlationId,
      ...(operation.recentSignIn && session && session.recentUntil > at ? { recentPasskey: true } : {}),
      ...(details.changes ? { changes: details.changes } : {}),
      ...(operator && isTestOperator(operator.email) ? { test: true } : {}),
    });
  };
  return { record, refused: (request, operation, code, details) => record(request, operation, 'refused', details, code) };
};

import type { FastifyRequest } from 'fastify';
import { isTestOperator, type Operator } from '../operator.ts';
import type { AuditChange, AuditRecord, AuditTarget, AuditWriter, Channel, Clock, IdGenerator, Reason } from '../ports.ts';
import type { TokenClaims } from '../session.ts';
import type { Operation } from './operations.ts';

export interface AuditDetails {
  readonly target?: AuditTarget | undefined;
  readonly familyId?: string | undefined;
  readonly term?: string | undefined;
  readonly reason?: Reason | undefined;
  readonly changes?: ReadonlyArray<AuditChange> | undefined;
  /** Who asked, when no session was opened. */
  readonly token?: TokenClaims;
  readonly operator?: Operator | undefined;
  readonly channel?: Channel;
  /** The operator approved this action with the passkey, in the dashboard (DEC-1460). */
  readonly approved?: boolean;
}

export interface Auditor {
  record(request: FastifyRequest, operation: Operation, result: AuditRecord['result'], details?: AuditDetails, code?: string): Promise<void>;
}

/** Fills the fields every record has (RN-BKO-AUDIT-002) from the request. */
export const createAuditor = ({ trail, clock, ids }: { readonly trail: AuditWriter; readonly clock: Clock; readonly ids: IdGenerator }): Auditor => ({
  record(request, operation, result, details = {}, code) {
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
      ...(details.familyId ? { familyId: details.familyId } : {}),
      ...(details.term ? { term: details.term } : {}),
      ...(details.reason ? { reason: details.reason } : {}),
      result,
      ...(code ? { code } : {}),
      correlationId: request.ctx.correlationId,
      ...(details.approved || (operation.recentSignIn && session && session.recentUntil > at) ? { recentPasskey: true } : {}),
      ...(details.changes ? { changes: details.changes } : {}),
      ...(operator && isTestOperator(operator.email) ? { test: true } : {}),
    });
  },
});

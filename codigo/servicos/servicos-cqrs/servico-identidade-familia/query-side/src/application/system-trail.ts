import { SYSTEM_OPERATOR, type AuditWriter } from '@mfp/admin-kit/core';
import type { CloudEvent } from '@mfp/contracts';
import { eventName } from '../domain/timeline.ts';
import { SERVICE_NAME } from '../service-info.ts';

/**
 * The access to the MCP that ended by itself is in the trail too, as done by the system (RN-BKO-MCPMEM-005). What an
 * operator does is written by the command itself, before it takes effect.
 */
export const createSystemTrail =
  (trail: AuditWriter) =>
  async (event: CloudEvent): Promise<'applied' | 'ignored'> => {
    if (eventName(event) !== 'MemberMcpAccessRevoked' || event.actortype !== 'system') return 'ignored';
    const { familyId, memberId, cause } = event.data as { readonly familyId: string; readonly memberId: string; readonly cause: string };
    await trail.append({
      // The bus delivers at least once: the same event is the same record.
      id: event.id,
      at: new Date(event.time),
      operatorId: SYSTEM_OPERATOR,
      roles: [],
      channel: undefined,
      clientId: SERVICE_NAME,
      operation: 'AdminRevokeMemberMcpAccess',
      target: { type: 'member', id: memberId },
      familyId,
      result: 'done',
      correlationId: event.correlationid,
      changes: [{ field: 'mcpAccess', before: 'granted', after: 'not_granted' }, { field: 'cause', before: null, after: cause }],
    });
    return 'applied';
  };

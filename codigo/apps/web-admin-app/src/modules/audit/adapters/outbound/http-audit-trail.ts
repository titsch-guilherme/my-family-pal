// The trail in the management API (codigo/contratos/backoffice/admin): AdminSearchAuditLog and AdminExportAuditLog.
import { command, HttpError, query, type HttpClient } from '@mfp/web-networking';
import {
  ExportRefusal,
  type AuditChange,
  type AuditChannel,
  type AuditCriteria,
  type AuditEvent,
  type AuditTrail,
  type ExportRefusalReason,
  type OperatorRole,
  type Reason,
} from '../../domain/audit-trail.ts';

interface EventDto {
  readonly auditId: string;
  readonly at: string;
  readonly operatorId: string;
  readonly operatorName: string;
  readonly roles: readonly OperatorRole[];
  readonly channel: AuditChannel;
  readonly client: string;
  readonly operation: string;
  readonly target: { readonly id: string | null; readonly label: string | null };
  readonly reason: { readonly text: string } | null;
  readonly outcome: AuditEvent['outcome'];
  readonly errorCode: string | null;
  readonly recentPasskey?: boolean;
  readonly changes?: readonly AuditChange[];
}
interface PageDto<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
}

const REFUSAL: Readonly<Record<string, ExportRefusalReason>> = { export_too_large: 'too-large', role_not_allowed: 'role-not-allowed' };

const eventOf = (dto: EventDto): AuditEvent => ({
  id: dto.auditId,
  at: new Date(dto.at),
  operator: { id: dto.operatorId, name: dto.operatorName, roles: dto.roles },
  channel: dto.channel,
  client: dto.client,
  operation: dto.operation,
  target: dto.target.id === null ? null : { id: dto.target.id, label: dto.target.label },
  reason: dto.reason?.text ?? null,
  outcome: dto.outcome,
  errorCode: dto.errorCode,
  recentPasskey: dto.recentPasskey ?? false,
  changes: dto.changes ?? [],
});

const filterOf = ({ from, to, ...rest }: AuditCriteria) => ({ ...rest, from: from.toISOString(), to: to.toISOString() });
const exportBody = (criteria: AuditCriteria, reason: Reason) => ({ filter: filterOf(criteria), reason: { category: reason.kind, text: reason.text } });

export function createHttpAuditTrail(http: HttpClient): AuditTrail {
  const exporting = async <T>(body: object, idempotencyKey?: string): Promise<T> => {
    try {
      const { result } = await command<T>(http, { service: 'backoffice', name: 'AdminExportAuditLog', body, ...(idempotencyKey ? { idempotencyKey } : {}) });
      if (!result) throw new Error('export without result');
      return result;
    } catch (error) {
      const code = error instanceof HttpError ? error.problem?.code : undefined;
      throw new ExportRefusal((code && REFUSAL[code]) || 'not-done', { cause: error });
    }
  };
  return {
    async search(criteria, options) {
      const page = await query<PageDto<EventDto>>(http, {
        service: 'backoffice',
        name: 'AdminSearchAuditLog',
        params: { ...filterOf(criteria), ...(options?.cursor ? { cursor: options.cursor } : {}) },
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { events: page.items.map(eventOf), nextCursor: page.nextCursor };
    },
    async operators(options) {
      const found: { id: string; name: string }[] = [];
      let cursor: string | null = null;
      do {
        const page: PageDto<{ readonly operatorId: string; readonly name: string }> = await query(http, {
          service: 'backoffice',
          name: 'AdminListOperators',
          ...(cursor ? { params: { cursor } } : {}),
          ...(options?.signal ? { signal: options.signal } : {}),
        });
        found.push(...page.items.map(({ operatorId, name }) => ({ id: operatorId, name })));
        cursor = page.nextCursor;
      } while (cursor);
      return found;
    },
    async prepareExport(criteria, reason) {
      return (await exporting<{ readonly confirmationId: string }>({ ...exportBody(criteria, reason), dryRun: true })).confirmationId;
    },
    async export(criteria, reason, confirmationId) {
      const { download } = await exporting<{ readonly download: { readonly url: string; readonly fileName: string } }>({ ...exportBody(criteria, reason), confirmationId }, confirmationId);
      return { url: download.url, fileName: download.fileName };
    },
  };
}

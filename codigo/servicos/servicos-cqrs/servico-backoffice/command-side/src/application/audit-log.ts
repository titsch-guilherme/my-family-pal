// Reading of the audit trail (RF-BKO-AUDIT-002): the search of the screen and the export for a data subject.
import { SYSTEM_OPERATOR, isTestOperator, type AuditRecord, type Channel, type Clock, type Session, type TwoStepCommand } from '@mfp/admin-kit/core';
import { DomainError, ValidationError } from '@mfp/service-kit/errors';
import type { AuditTrail, ExportStore, OperatorReader } from '../ports/backoffice.ts';
import { toCsv } from './csv.ts';
import { teamOf } from './team.ts';

const PAGE_SIZE = 100;
/** Records read in one search; a narrow filter over a long period goes on in the next page. */
const MAX_SCANNED = 10_000;
const MAX_EXPORTED = 50_000;
const DAY_MS = 24 * 60 * 60_000;
const DEFAULT_PERIOD_MS = 7 * DAY_MS;
/** Nothing is older: each record is deleted after 2 years (RN-BKO-AUDIT-004). */
const RETENTION_MS = 2 * 366 * DAY_MS;
/** Longer than the function's timeout: by then a command has recorded its outcome or never will. */
const SETTLE_MS = 60_000;

export interface AuditDeps {
  readonly trail: AuditTrail;
  readonly operators: OperatorReader;
  readonly clock: Clock;
}

export interface AuditFilter {
  readonly operatorId?: string;
  readonly targetId?: string;
  readonly operation?: string;
  readonly channel?: Channel;
  readonly onlyActions?: boolean;
  readonly from?: string;
  readonly to?: string;
}

export interface SearchAuditLog extends AuditFilter {
  readonly cursor?: string;
}

const isRead = (operation: string): boolean => /^Admin(Get|List|Search)/.test(operation);

/** RN-BKO-AUDIT-003: support and curators only see what they did themselves; test operators, only their own group. */
const visibleTo = ({ operator }: Session): ((record: AuditRecord) => boolean) => {
  const all = operator.roles.some((role) => role === 'platform-admin' || role === 'read-only');
  const test = isTestOperator(operator.email);
  return (record) => (record.test ?? false) === test && (all || record.operatorId === operator.operatorId);
};

const matches =
  ({ operatorId, targetId, operation, channel, onlyActions }: AuditFilter) =>
  (record: AuditRecord): boolean =>
    (!operatorId || record.operatorId === operatorId) &&
    // What was done to a member is also found by the family.
    (!targetId || record.target?.id === targetId || record.familyId === targetId) &&
    (!operation || record.operation === operation) &&
    (!channel || record.channel === channel) &&
    !(onlyActions && isRead(record.operation));

/** Sorts as the trail does: by time, then by id. */
const keyOf = (record: AuditRecord): string => `${record.at.toISOString()}#${record.id}`;

const positionOf = (cursor: string): { readonly key: string; readonly at: Date } => {
  const key = Buffer.from(cursor, 'base64url').toString('utf8');
  const at = new Date(key.split('#')[0] ?? '');
  if (Number.isNaN(at.getTime())) throw new ValidationError('Cursor inválido.', [{ pointer: '/cursor', detail: 'unknown cursor' }]);
  return { key, at };
};

interface Range {
  readonly from: Date;
  readonly to: Date;
}

/**
 * One record per call, newest first. A command writes `requested` before it takes effect and the outcome after it: the pair
 * is one event, and a `requested` left alone means that nobody knows how it ended.
 */
async function* events(trail: AuditTrail, { from, to }: Range, now: Date): AsyncGenerator<AuditRecord> {
  const concluded = new Set<string>();
  // The outcome may have been written just after the end of the range.
  for await (const record of trail.read({ from, to: new Date(to.getTime() + SETTLE_MS) })) {
    const call = `${record.operatorId}#${record.operation}#${record.correlationId}`;
    if (record.result !== 'requested') {
      concluded.add(call);
      if (record.at <= to) yield record;
      // Each outcome closes one request: a caller may send the same correlation id again.
    } else if (!concluded.delete(call) && record.at <= to && now.getTime() - record.at.getTime() > SETTLE_MS) {
      yield { ...record, result: 'failed', code: 'outcome-unknown' };
    }
  }
}

const rangeOf = ({ from, to }: AuditFilter, now: Date): Range => {
  const oldest = now.getTime() - RETENTION_MS;
  const start = from ? new Date(from).getTime() : now.getTime() - DEFAULT_PERIOD_MS;
  return { from: new Date(Math.max(start, oldest)), to: to ? new Date(Math.min(new Date(to).getTime(), now.getTime())) : now };
};

type Names = ReadonlyMap<string, string>;
const namesIn = async (operators: OperatorReader, session: Session): Promise<Names> =>
  new Map((await teamOf(operators, session).list()).map((o) => [o.operatorId, o.name]));

/** Shape of an event in the contract. An operator who is no longer in the pool has no name left to show. */
const view = (record: AuditRecord, names: Names) => ({
  auditId: record.id,
  at: record.at.toISOString(),
  operatorId: record.operatorId,
  operatorName: record.operatorId === SYSTEM_OPERATOR ? 'Sistema' : (names.get(record.operatorId) ?? record.operatorId),
  roles: record.roles,
  // Only a client that is not one of the backoffice's has no channel.
  channel: record.channel ?? 'api',
  client: record.channel === 'web' ? 'web-admin-app' : record.clientId,
  operation: record.operation,
  target: record.target
    ? { type: record.target.type, id: record.target.id, label: names.get(record.target.id) ?? record.target.label ?? null }
    : { type: 'none', id: null, label: null },
  reason: record.reason ?? null,
  outcome: record.result,
  errorCode: record.code ?? null,
  correlationId: record.correlationId,
  recentPasskey: record.recentPasskey ?? false,
  changes: record.changes ?? [],
});
type AuditEvent = ReturnType<typeof view>;

export const searchAuditLog =
  ({ trail, operators, clock }: AuditDeps) =>
  async ({ cursor, ...filter }: SearchAuditLog, session: Session) => {
    const now = clock.now();
    const range = rangeOf(filter, now);
    const position = cursor ? positionOf(cursor) : undefined;
    const visible = visibleTo(session);
    const wanted = matches(filter);
    const found: AuditRecord[] = [];
    let next: string | null = null;
    let last = position?.key;
    let scanned = 0;
    for await (const record of events(trail, { ...range, to: position && position.at < range.to ? position.at : range.to }, now)) {
      const key = keyOf(record);
      if (position && key >= position.key) continue;
      const shown = visible(record) && wanted(record);
      if (scanned === MAX_SCANNED || (shown && found.length === PAGE_SIZE)) {
        next = last ?? null;
        break;
      }
      scanned += 1;
      last = key;
      if (shown) found.push(record);
    }
    const names = await namesIn(operators, session);
    return { items: found.map((record) => view(record, names)), nextCursor: next && Buffer.from(next, 'utf8').toString('base64url') };
  };

export interface ExportAuditLog {
  readonly filter: AuditFilter & { readonly from: string; readonly to: string };
}

export interface ExportedAuditLog {
  readonly events: number;
  readonly download: { readonly url: string; readonly fileName: string; readonly sizeBytes: number; readonly expiresAt: string };
}

const COLUMNS: ReadonlyArray<readonly [string, (event: AuditEvent) => string]> = [
  ['data e hora (UTC)', (e) => e.at],
  ['operador', (e) => e.operatorName],
  ['papéis', (e) => e.roles.join(' ')],
  ['canal', (e) => e.channel],
  ['cliente', (e) => e.client],
  ['operação', (e) => e.operation],
  ['tipo do alvo', (e) => e.target.type],
  ['alvo', (e) => e.target.label ?? e.target.id ?? ''],
  ['categoria do motivo', (e) => e.reason?.category ?? ''],
  ['motivo', (e) => e.reason?.text ?? ''],
  ['resultado', (e) => e.outcome],
  ['código', (e) => e.errorCode ?? ''],
  ['id', (e) => e.auditId],
  ['correlação', (e) => e.correlationId],
];

/** Who reached the data, when and why, without the data (RF-BKO-AUDIT-002, "Exportar para o titular"). */
export const exportAuditLog = ({ trail, operators, clock, exports }: AuditDeps & { readonly exports: ExportStore }): TwoStepCommand<ExportAuditLog, ExportedAuditLog> => {
  const collect = async ({ filter }: ExportAuditLog, session: Session): Promise<ReadonlyArray<AuditRecord>> => {
    const now = clock.now();
    const visible = visibleTo(session);
    const wanted = matches(filter);
    const found: AuditRecord[] = [];
    for await (const record of events(trail, rangeOf(filter, now), now)) {
      if (!visible(record) || !wanted(record)) continue;
      if (found.length === MAX_EXPORTED) throw new DomainError('export_too_large', `O arquivo passaria de ${MAX_EXPORTED} eventos. Escolha um período menor.`, 422);
      found.push(record);
    }
    return found;
  };
  return {
    async preview(body, session) {
      const { length } = await collect(body, session);
      return { effect: `Gera um CSV com ${length} evento(s). A exportação também entra na trilha.`, target: { type: 'audit', id: body.filter.targetId ?? 'trail' } };
    },
    async execute(body, session) {
      const found = await collect(body, session);
      const names = await namesIn(operators, session);
      const rows = found.map((record) => view(record, names)).map((event) => COLUMNS.map(([, valueOf]) => valueOf(event)));
      const content = toCsv([COLUMNS.map(([title]) => title), ...rows]);
      const fileName = `trilha-${clock.now().toISOString().slice(0, 10)}.csv`;
      const { url, expiresAt } = await exports.put(fileName, content);
      return { result: { events: found.length, download: { url, fileName, sizeBytes: Buffer.byteLength(content), expiresAt: expiresAt.toISOString() } } };
    },
  };
};

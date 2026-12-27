// Local composition of the management operations (ADR-0067): only `server.ts`, `main/local.ts` and the tests of a service may
// import it. The build of the services fails if it reaches a Lambda bundle.
import type { ClaimsSource } from '../http/session-hook.ts';
import type { Operator } from '../operator.ts';
import { aboutOf, type AuditReader, type AuditRecord, type AuditWriter, type CallCounter, type Confirmation, type ConfirmationStore, type Connection, type ConnectionStore, type OperatorAccounts } from '../ports.ts';
import type { Reveals } from '../reveal.ts';
import { sessionIsOpen } from '../session.ts';

/** Header (JSON) with the claims of the access token in local runs and tests. */
export const DEV_CLAIMS_HEADER = 'x-dev-operator-claims';
export const LOCAL_WEB_CLIENT = 'local-web-admin-app';
/** Client of the local `mcp-backoffice`. */
export const LOCAL_MCP_CLIENT = 'local-mcp';

export const headerClaims: ClaimsSource = (request) => {
  const raw = request.headers[DEV_CLAIMS_HEADER];
  if (typeof raw !== 'string') return undefined;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return undefined;
  }
};

/** Value of the header for an operator who signed in at `signedInAt`, by default in the dashboard and with a passkey. */
export const devClaims = (operatorId: string, signedInAt: Date, clientId = LOCAL_WEB_CLIENT, amr = '[swk]'): string =>
  JSON.stringify({ sub: operatorId, client_id: clientId, token_use: 'access', auth_time: String(Math.floor(signedInAt.getTime() / 1000)), amr, origin_jti: `${operatorId}-${clientId}` });

const operator = (operatorId: string, name: string, roles: Operator['roles']): Operator => ({
  operatorId,
  name,
  email: `${operatorId}@my-family-pal.com`,
  roles,
  status: 'active',
  totp: true,
  invitedAt: undefined,
});

/** The people of the approved prototypes of the backoffice. */
export const LOCAL_OPERATORS: ReadonlyArray<Operator> = [
  operator('rafa', 'Rafa', ['platform-admin']),
  operator('bia', 'Bia', ['support']),
  operator('caio', 'Caio', ['catalog-curator']),
];

export const localOperatorAccounts: OperatorAccounts = {
  ofAccount: (subject) => Promise.resolve(LOCAL_OPERATORS.find((o) => o.operatorId === subject)),
};

export class MemoryAuditWriter implements AuditWriter, AuditReader {
  readonly records: AuditRecord[] = [];

  append(record: AuditRecord): Promise<void> {
    this.records.push(record);
    return Promise.resolve();
  }

  async *about(id: string, before?: string): AsyncGenerator<AuditRecord> {
    const keyOf = (record: AuditRecord) => `${record.at.toISOString()}#${record.id}`;
    const kept = this.records.filter((record) => aboutOf(record) === id && (!before || keyOf(record) < before));
    yield* kept.sort((a, b) => (keyOf(a) < keyOf(b) ? 1 : -1));
  }
}

export class MemoryCallCounter implements CallCounter {
  readonly #counts = new Map<string, number>();

  add(subject: string, now: Date): Promise<{ readonly inSecond: number; readonly inDay: number }> {
    const instant = now.toISOString();
    return Promise.resolve({ inSecond: this.#count(`${subject}#${instant.slice(0, 19)}`), inDay: this.#count(`${subject}#${instant.slice(0, 10)}`) });
  }

  #count(key: string): number {
    const count = (this.#counts.get(key) ?? 0) + 1;
    this.#counts.set(key, count);
    return count;
  }
}

export class MemoryConfirmationStore implements ConfirmationStore {
  readonly #confirmations = new Map<string, Confirmation>();

  async save(confirmation: Confirmation): Promise<void> {
    this.#confirmations.set(confirmation.id, confirmation);
  }

  async find(id: string, operatorId: string, now: Date): Promise<Confirmation | undefined> {
    const saved = this.#confirmations.get(id);
    return saved?.operatorId === operatorId && saved.expiresAt > now ? saved : undefined;
  }

  async approve(id: string, operatorId: string, now: Date): Promise<boolean> {
    const saved = await this.find(id, operatorId, now);
    if (!saved?.approval) return false;
    await this.save({ ...saved, approval: { ...saved.approval, approved: true } });
    return true;
  }

  async consume(id: string, operatorId: string, fingerprint: string, now: Date, { approved = false } = {}): Promise<boolean> {
    const saved = await this.find(id, operatorId, now);
    const valid = saved?.fingerprint === fingerprint && (!approved || saved.approval?.approved === true);
    return valid && this.#confirmations.delete(id);
  }
}

export class MemoryConnectionStore implements ConnectionStore {
  readonly #connections = new Map<string, Connection>();
  readonly #revoked = new Set<string>();
  readonly #signedOutAt = new Map<string, Date>();

  async use(connection: Connection): Promise<boolean> {
    const signedOutAt = this.#signedOutAt.get(connection.operatorId);
    if (this.#revoked.has(connection.id) || (signedOutAt && connection.connectedAt <= signedOutAt)) return false;
    this.#connections.set(connection.id, connection);
    return true;
  }

  async list(operatorId: string, now: Date): Promise<ReadonlyArray<Connection>> {
    return [...this.#connections.values()].filter((c) => c.operatorId === operatorId && sessionIsOpen(c.connectedAt, now));
  }

  async revoke(operatorId: string, id: string): Promise<boolean> {
    if (this.#connections.get(id)?.operatorId !== operatorId) return false;
    this.#revoked.add(id);
    return this.#connections.delete(id);
  }

  async revokeAll(operatorId: string, at: Date): Promise<number> {
    const open = await this.list(operatorId, at);
    for (const { id } of open) this.#connections.delete(id);
    this.#signedOutAt.set(operatorId, at);
    return open.length;
  }
}

export class MemoryReveals implements Reveals {
  readonly #open = new Map<string, Date>();

  open(familyId: string, memberId: string, operatorId: string, until: Date): void {
    this.#open.set(`${familyId}|${memberId}|${operatorId}`, until);
  }

  until(familyId: string, memberId: string, operatorId: string): Promise<Date | undefined> {
    return Promise.resolve(this.#open.get(`${familyId}|${memberId}|${operatorId}`));
  }
}

export { recordedTrail, yearsKept, type TrailWrite } from './trail-table.ts';

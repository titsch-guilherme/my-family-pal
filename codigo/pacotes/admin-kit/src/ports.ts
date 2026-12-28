import type { Operator, OperatorRole } from './operator.ts';

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

/** The operators' pool, read on every call. */
export interface OperatorAccounts {
  /** The operator of the account a token was issued to (`sub`). An account replaced by a reset of the factors is not one. */
  ofAccount(subject: string): Promise<Operator | undefined>;
}

export interface Confirmation {
  readonly id: string;
  readonly operatorId: string;
  /** Hash of the operation and its parameters. */
  readonly fingerprint: string;
  readonly expiresAt: Date;
  /** Only of an action an MCP client asked for and that needs the passkey. */
  readonly approval?: Approval;
}

/** What the operator reads in the dashboard before approving one action of an MCP client with the passkey (DEC-1460). */
export interface Approval {
  readonly clientId: string;
  readonly operation: string;
  readonly target: AuditTarget;
  readonly effect: string;
  readonly reason?: Reason;
  readonly requestedAt: Date;
  readonly approved: boolean;
}

export interface ConfirmationStore {
  save(confirmation: Confirmation): Promise<void>;
  /** `undefined` when it is unknown, expired, already used or of another operator. */
  find(id: string, operatorId: string, now: Date): Promise<Confirmation | undefined>;
  /** Approves the action of a confirmation that has an `approval`; `false` when `find` would not give it. */
  approve(id: string, operatorId: string, now: Date): Promise<boolean>;
  /**
   * Spends the confirmation; `false` when it is unknown, expired, already used or of another operator or parameters, or
   * when `approved` is asked for and it is not.
   */
  consume(id: string, operatorId: string, fingerprint: string, now: Date, options?: { readonly approved?: boolean }): Promise<boolean>;
}

/** The calls of an operator, shared by every service that has management operations. */
export interface CallCounter {
  /** Counts one more call and answers how many there are in this second and in this day (UTC), with it. */
  add(subject: string, now: Date): Promise<{ readonly inSecond: number; readonly inDay: number }>;
}

export type Channel = 'web' | 'api' | 'mcp';

/** One sign-in of an operator with a client (RN-BKO-MCP-007). Every token renewed from it belongs to the same connection. */
export interface Connection {
  readonly id: string;
  readonly operatorId: string;
  readonly clientId: string;
  readonly channel: Channel;
  readonly connectedAt: Date;
  readonly lastUsedAt: Date;
}

export interface ConnectionStore {
  /** Notes the use of a connection, new or known; `false` when it was revoked. */
  use(connection: Connection): Promise<boolean>;
  /** The connections of an operator whose session may still be open. */
  list(operatorId: string, now: Date): Promise<ReadonlyArray<Connection>>;
  /** From now on `use` refuses it; `false` when the operator has no such connection. */
  revoke(operatorId: string, id: string): Promise<boolean>;
  /** From now on `use` refuses every sign-in made until `at`, also one never seen here. Returns how many connections it cut. */
  revokeAll(operatorId: string, at: Date): Promise<number>;
}

export interface Reason {
  readonly category: string;
  readonly text: string;
}

/** On what an operation acts, as in the contract of the trail (`AdminSearchAuditLog`). */
export interface AuditTarget {
  readonly type: 'user' | 'family' | 'member' | 'baseFood' | 'batch' | 'operator' | 'client' | 'setting' | 'audit';
  readonly id: string;
  /** Name the trail shows. Leave it out for an operator, whose name is read from the pool. */
  readonly label?: string;
}

/** Never the value of a sensitive field. */
export interface AuditChange {
  readonly field: string;
  readonly before?: unknown;
  readonly after?: unknown;
}

/** `operatorId` of a record of something no operator asked for. */
export const SYSTEM_OPERATOR = 'system';

/** Fields of RN-BKO-AUDIT-002. Never the values of health data. */
export interface AuditRecord {
  readonly id: string;
  readonly at: Date;
  readonly operatorId: string;
  readonly roles: ReadonlyArray<OperatorRole>;
  readonly channel: Channel | undefined;
  readonly clientId: string;
  readonly operation: string;
  readonly target?: AuditTarget;
  /** Family of the target: a search by family also finds what was done to its members. */
  readonly familyId?: string;
  /** What was searched for (RN-BKO-VISAO-001). It is personal data: only the trail keeps it, never a log nor the telemetry. */
  readonly term?: string;
  readonly reason?: Reason;
  /** `requested` is written before a command takes effect, so nothing changes without a record. */
  readonly result: 'requested' | 'done' | 'refused' | 'failed';
  readonly code?: string;
  readonly correlationId: string;
  /** The operation asks for a recent sign-in, and the operator had it. */
  readonly recentPasskey?: true;
  readonly changes?: ReadonlyArray<AuditChange>;
  /** Of a test operator, whom the real ones do not see (RN-BKO-ACESSO-011). Kept because the account is deleted. */
  readonly test?: true;
}

/** Append-only. */
export interface AuditWriter {
  append(record: AuditRecord): Promise<void>;
}

/** What was done to one family or account, for its timeline (RN-BKO-VISAO-006). The whole trail is read by servico-backoffice. */
export interface AuditReader {
  /** Newest first, only the records before the position `<at>#<id>` when there is one. */
  about(id: string, before?: string): AsyncIterable<AuditRecord>;
}

/** The account a record is about, also after it leaves the family; otherwise the family. */
export const aboutOf = ({ familyId, target }: AuditRecord): string | undefined => (target?.type === 'user' ? target.id : (familyId ?? (target?.type === 'family' ? target.id : undefined)));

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
}

export interface ConfirmationStore {
  save(confirmation: Confirmation): Promise<void>;
  /** Spends the confirmation; `false` when it is unknown, expired, already used or of another operator or parameters. */
  consume(id: string, operatorId: string, fingerprint: string, now: Date): Promise<boolean>;
}

export type Channel = 'web' | 'api' | 'mcp';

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

/** The family a record is about, or the account when it has none. */
export const aboutOf = ({ familyId, target }: AuditRecord): string | undefined => familyId ?? (target?.type === 'family' || target?.type === 'user' ? target.id : undefined);

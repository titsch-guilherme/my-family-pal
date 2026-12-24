import type { IdempotencyStore } from '@mfp/service-kit';
import type { Operator, OperatorRole } from '../domain/operator.ts';

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

/** What only reads the operators' pool. */
export interface OperatorReader {
  /** The operator of the account a token was issued to (`sub`). An account replaced by a reset of the factors is not one. */
  ofAccount(subject: string): Promise<Operator | undefined>;
  find(operatorId: string): Promise<Operator | undefined>;
  list(): Promise<ReadonlyArray<Operator>>;
}

export interface Invitation {
  readonly email: string;
  readonly name: string;
  readonly roles: ReadonlyArray<OperatorRole>;
}

/** The operators' pool (ADR-0060). Roles are read from it on every call, so a change is worth on the next one. */
export interface OperatorDirectory extends OperatorReader {
  /** Creates the account and has the invitation e-mailed. Refuses an e-mail that is already an operator. */
  invite(invitation: Invitation): Promise<Operator>;
  setRoles(operator: Operator, roles: ReadonlyArray<OperatorRole>): Promise<void>;
  /** Blocks the sign-in and ends every session. */
  deactivate(operator: Operator): Promise<void>;
  /** Removes both factors and sends a new invitation, keeping the `operatorId`, the name, the e-mail and the roles. */
  resetFactors(operator: Operator): Promise<Operator>;
  /** The same for a deactivated operator, who comes back with the name and the roles of the new invitation. */
  reactivate(operator: Operator, invitation: Invitation): Promise<Operator>;
  signOutEverywhere(operator: Operator): Promise<void>;
}

export interface NewTestOperator extends Invitation {
  /** Temporary, for the first sign-in. Never stored nor logged. */
  readonly password: string;
}

export interface TestOperatorEntry {
  readonly operatorId: string;
  readonly email: string;
  readonly createdAt: Date;
}

/** Only creates, lists and deletes operators of the reserved prefix (RN-BKO-ACESSO-010). */
export interface TestOperatorDirectory {
  createTest(operator: NewTestOperator): Promise<TestOperatorEntry>;
  listTest(): Promise<ReadonlyArray<TestOperatorEntry>>;
  /** `false` when there is no such test operator. */
  deleteTest(email: string): Promise<boolean>;
}

/** Passkeys of the holder of an access token: Cognito only tells them to the operator, not to an administrator. */
export interface PasskeyCounter {
  count(accessToken: string): Promise<number>;
}

/** What the pool does not keep about an operator, noted each time the operator opens a session. */
export interface OperatorActivity {
  readonly lastAccessAt: Date;
  readonly passkeys: number;
}

export interface ActivityStore {
  get(operatorId: string): Promise<OperatorActivity | undefined>;
  put(operatorId: string, activity: OperatorActivity): Promise<void>;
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

/** Serializes the commands that could, together, remove the last platform administrator. */
export interface AdminLock {
  run<T>(work: () => Promise<T>): Promise<T>;
}

export type Channel = 'web' | 'api' | 'mcp';

export interface AuditTarget {
  readonly type: 'operator' | 'audit';
  readonly id: string;
}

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
  readonly reason?: { readonly category: string; readonly text: string };
  /** `requested` is written before a command takes effect, so nothing changes without a record. */
  readonly result: 'requested' | 'done' | 'refused' | 'failed';
  readonly code?: string;
  readonly correlationId: string;
  /** The operation asks for a recent sign-in, and the operator had it. */
  readonly recentPasskey?: boolean;
  readonly changes?: ReadonlyArray<AuditChange>;
  /** Of a test operator, whom the real ones do not see (RN-BKO-ACESSO-011). Kept because the account is deleted. */
  readonly test?: true;
}

/** Append-only: a record is added and read, never changed. */
export interface AuditTrail {
  append(record: AuditRecord): Promise<void>;
  /** Newest first, both ends included. */
  read(range: { readonly from: Date; readonly to: Date }): AsyncIterable<AuditRecord>;
}

/** Keeps a file for a short while and gives a link to download it. */
export interface ExportStore {
  put(fileName: string, content: string): Promise<{ readonly url: string; readonly expiresAt: Date }>;
}

export interface ControlStores {
  readonly activity: ActivityStore;
  readonly confirmations: ConfirmationStore;
  readonly adminLock: AdminLock;
  readonly idempotency: IdempotencyStore;
}

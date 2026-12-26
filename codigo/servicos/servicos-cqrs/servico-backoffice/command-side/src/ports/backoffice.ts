import type { AuditRecord, AuditWriter, CallCounter, ConfirmationStore, ConnectionStore, Operator, OperatorAccounts, OperatorRole } from '@mfp/admin-kit/core';
import type { IdempotencyStore } from '@mfp/service-kit';

/** What only reads the operators' pool. */
export interface OperatorReader extends OperatorAccounts {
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

/** An MCP client registered in the operators' pool. */
export interface RegisteredClient {
  readonly name: string;
  /** Where the sign-in returns to. */
  readonly redirect: string;
}

export interface Passkey {
  readonly id: string;
  /** Given by Cognito when it was registered. */
  readonly name: string;
  readonly createdAt: Date;
}

/** Passkeys of the holder of an access token: Cognito only tells them to the operator, not to an administrator. */
export interface OwnPasskeys {
  /** Newest first. */
  list(accessToken: string): Promise<ReadonlyArray<Passkey>>;
  /** `false` when it is no longer there. */
  remove(accessToken: string, id: string): Promise<boolean>;
}

/** What the pool does not keep about an operator, noted each time the operator opens a session. */
export interface OperatorActivity {
  readonly lastAccessAt: Date;
  readonly passkeys: number;
}

export interface ActivityStore {
  get(operatorId: string): Promise<OperatorActivity | undefined>;
  /** Without `passkeys`, what was counted before stays. Answers how many were counted before. */
  note(operatorId: string, activity: { readonly lastAccessAt: Date; readonly passkeys?: number }): Promise<number>;
  /** The account was created again, without the passkeys counted before. The last access stays. */
  forgetPasskeys(operatorId: string): Promise<void>;
}

/** Serializes the commands that could, together, remove the last of something: a platform administrator, or a passkey of an operator. */
export interface AdminLock {
  run<T>(work: () => Promise<T>): Promise<T>;
}

/** Append-only: a record is added and read, never changed. */
export interface AuditTrail extends AuditWriter {
  /** Newest first, both ends included. */
  read(range: { readonly from: Date; readonly to: Date }): AsyncIterable<AuditRecord>;
}

/** Keeps a file for a short while and gives a link to download it. */
export interface ExportStore {
  put(fileName: string, content: string): Promise<{ readonly url: string; readonly expiresAt: Date }>;
}

export interface ControlStores {
  readonly activity: ActivityStore;
  readonly calls: CallCounter;
  readonly confirmations: ConfirmationStore;
  readonly connections: ConnectionStore;
  readonly adminLock: AdminLock;
  readonly idempotency: IdempotencyStore;
}

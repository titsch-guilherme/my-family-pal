// Output ports of the E2E test accounts (ADR-0066, CAP-IDF-TESTE). The directory is the user pool: the only place
// where a test account has a password.

export interface TestAccountEntry {
  /** `sub` of the pool user: the `userId` of the account everywhere else. */
  readonly userId: string;
  readonly email: string;
  readonly createdAt: Date;
}

export interface NewTestAccount {
  readonly email: string;
  /** Never stored by the service and never logged (RN-IDF-TESTE-003). */
  readonly password: string;
  readonly displayName: string;
}

/** Only lists, reads and deletes users of the reserved test domain (RN-IDF-TESTE-011). */
export interface TestAccountDirectory {
  create(account: NewTestAccount): Promise<TestAccountEntry>;
  find(email: string): Promise<TestAccountEntry | undefined>;
  list(): Promise<readonly TestAccountEntry[]>;
  delete(email: string): Promise<void>;
}

/** `auth.password-sign-in.enabled`, read with a short cache; unreadable = off (RN-IDF-TESTE-004). */
export type TestAccountFlag = () => Promise<boolean>;

import { isTestAccountEmail } from '@mfp/contracts';
import type { Clock } from '../../../ports/identity-repository.ts';
import type { NewTestAccount, TestAccountDirectory, TestAccountEntry } from '../../../ports/test-accounts.ts';

/** In-memory user pool for local/test. Keeps no password: local and test sign in by `x-dev-actor`. */
export class MemoryTestAccountDirectory implements TestAccountDirectory {
  readonly accounts = new Map<string, TestAccountEntry & { readonly displayName: string }>();
  private readonly clock: Clock;
  private seq = 0;

  constructor(clock: Clock = { now: () => new Date() }) {
    this.clock = clock;
  }

  async create(account: NewTestAccount): Promise<TestAccountEntry> {
    if (!isTestAccountEmail(account.email)) throw new Error('not a test account e-mail');
    const entry = { userId: `test-user-${String(++this.seq).padStart(4, '0')}`, email: account.email, createdAt: this.clock.now(), displayName: account.displayName };
    this.accounts.set(account.email, entry);
    return entry;
  }

  async find(email: string): Promise<TestAccountEntry | undefined> {
    return this.accounts.get(email);
  }

  async list(): Promise<readonly TestAccountEntry[]> {
    return [...this.accounts.values()];
  }

  async delete(email: string): Promise<void> {
    this.accounts.delete(email);
  }
}

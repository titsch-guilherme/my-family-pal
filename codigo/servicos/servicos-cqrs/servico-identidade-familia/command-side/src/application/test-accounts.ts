// Use cases of the E2E test accounts (ADR-0066): CMD-CreateTestAccount, CMD-DeleteTestAccount,
// CMD-SetTestAccountMcpAccess and the daily purge.
// They only exist where the composition root wires them (never in prod) and they only touch the reserved domain.
import { TEST_ACCOUNT_EMAIL_DOMAIN, TEST_ACCOUNT_EMAIL_PREFIX, isTestAccountEmail } from '@mfp/contracts';
import { DomainError, ForbiddenError, NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import type { Clock, IdGenerator } from '../ports/identity-repository.ts';
import type { TestAccountDirectory, TestAccountEntry, TestAccountFlag } from '../ports/test-accounts.ts';

/** RN-IDF-TESTE-008. */
export const MAX_TEST_ACCOUNTS = 200;
/** RN-IDF-TESTE-011. */
export const TEST_ACCOUNT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface TestAccountDeps {
  readonly directory: TestAccountDirectory;
  readonly enabled: TestAccountFlag;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  /**
   * Deletes the account's data in the service by the rule of CMD-DeleteUserAccount without the reauthentication
   * window (RN-IDF-TESTE-010). `false` when the account had no data (never registered, or already deleted).
   */
  readonly deleteAccountData: (userId: string) => Promise<boolean>;
  /** Gives or takes the access to the MCP server by the rules of the operators (RN-IA-MCP-012). */
  readonly setMcpAccess: (userId: string, granted: boolean) => Promise<void>;
}

export interface PurgeResult {
  readonly listed: number;
  readonly deleted: number;
  readonly failed: number;
}

const disabled = () => new ForbiddenError('Test accounts are disabled in this environment.', 'test-accounts-disabled');

export const createTestAccountHandlers = (deps: TestAccountDeps) => {
  const requireEnabled = async () => {
    if (!(await deps.enabled())) throw disabled();
  };

  const remove = async (entry: TestAccountEntry): Promise<void> => {
    await deps.deleteAccountData(entry.userId);
    await deps.directory.delete(entry.email);
  };

  return {
    /** RF-IDF-TESTE-001: the server picks the e-mail; the caller sends the password and the name. */
    create: async (body: { password: string; displayName: string }): Promise<{ email: string; userId: string }> => {
      await requireEnabled();
      const alive = await deps.directory.list();
      if (alive.length >= MAX_TEST_ACCOUNTS) {
        throw new DomainError('test-account-limit', `Too many test accounts alive (limit ${MAX_TEST_ACCOUNTS}); delete some or wait for the purge.`, 429);
      }
      const email = `${TEST_ACCOUNT_EMAIL_PREFIX}${deps.ids.next().toLowerCase()}@${TEST_ACCOUNT_EMAIL_DOMAIN}`;
      const entry = await deps.directory.create({ email, password: body.password, displayName: body.displayName });
      return { email: entry.email, userId: entry.userId };
    },

    /** RF-IDF-TESTE-004: idempotent; only the reserved domain. */
    delete: async (body: { email: string }): Promise<{ deleted: boolean }> => {
      await requireEnabled();
      if (!isTestAccountEmail(body.email)) {
        throw new ValidationError('Only test accounts can be deleted here.', [{ pointer: '/email', detail: 'not a test account' }]);
      }
      const entry = await deps.directory.find(body.email);
      if (!entry) return { deleted: false };
      await remove(entry);
      return { deleted: true };
    },

    /** RF-IA-MCP-009: idempotent; only the reserved domain. */
    setMcpAccess: async (body: { email: string; granted: boolean }): Promise<{ granted: boolean }> => {
      await requireEnabled();
      if (!isTestAccountEmail(body.email)) {
        throw new ValidationError('Only test accounts get the access here.', [{ pointer: '/email', detail: 'not a test account' }]);
      }
      const entry = await deps.directory.find(body.email);
      if (!entry) throw new NotFoundError('Test account not found.', 'test-account-not-found');
      await deps.setMcpAccess(entry.userId, body.granted);
      return { granted: body.granted };
    },

    /**
     * RN-IDF-TESTE-011: deletes test accounts older than 24 h. Runs even with the flag off (it only cleans up).
     * Two passes: an account linked to a dependent profile can only go after the family's adult went.
     */
    purge: async (): Promise<PurgeResult> => {
      const limit = deps.clock.now().getTime() - TEST_ACCOUNT_MAX_AGE_MS;
      const old = (await deps.directory.list()).filter((entry) => entry.createdAt.getTime() < limit);
      let pending = old;
      for (let pass = 0; pass < 2 && pending.length > 0; pass += 1) {
        const failed: TestAccountEntry[] = [];
        for (const entry of pending) {
          try {
            await remove(entry);
          } catch {
            failed.push(entry);
          }
        }
        pending = failed;
      }
      return { listed: old.length, deleted: old.length - pending.length, failed: pending.length };
    },
  };
};

export type TestAccountHandlers = ReturnType<typeof createTestAccountHandlers>;

import type { CloudEvent } from '@mfp/contracts';
import type { SignInDirectory } from '../ports/sign-in-directory.ts';

export const USER_ACCOUNT_DELETED = 'mfp.family.UserAccountDeleted.v1';

export type ErasureOutcome = 'applied' | 'skipped' | 'ignored';

/**
 * Reaction to EVT-UserAccountDeleted: once the account data is gone, its sign-in goes too, so the same Google account
 * or password no longer gets in and the pool keeps no e-mail, name or photo of it (RN-IDF-AUTH-010, RN-IDF-SENHA-010,
 * LGPD; cr01 IDF-001). Run after the commit, from the bus, so a failure is retried and ends in the DLQ, never lost.
 */
export const createAccountErasure =
  (directory: SignInDirectory) =>
  async (event: CloudEvent): Promise<ErasureOutcome> => {
    if (event.type !== USER_ACCOUNT_DELETED) return 'ignored';
    const { userId } = (event.data ?? {}) as { userId?: unknown };
    if (typeof userId !== 'string' || userId.length === 0) throw new Error('UserAccountDeleted without userId.');
    return (await directory.deleteSignIn(userId)) === 'deleted' ? 'applied' : 'skipped';
  };

export type AccountErasure = ReturnType<typeof createAccountErasure>;

import { CURRENT_TERMS_VERSION, afterTerms, startDestination } from '../domain/account.ts';
import type { AccountGateway, Call } from '../domain/account-gateway.ts';

/** Waits between GetMyContext reads while the projection catches up with a new account (eventual consistency). */
export const ACCOUNT_SETTLE_DELAYS_MS: readonly number[] = [250, 500, 750, 1000, 1500, 2000];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createAccountUseCases(gateway: AccountGateway, wait: (ms: number) => Promise<void> = sleep) {
  return {
    myContext: (call?: Call) => gateway.getMyContext(call),
    /** RF-IDF-AUTH-005 */
    async start(call?: Call) {
      return startDestination(await gateway.getMyContext(call));
    },
    /**
     * RF-IDF-AUTH-011: creates the account with the accepted version, or records the new version for an account
     * that accepted an older one (C03); resolves where to go next (an existing account keeps its family).
     */
    async acceptTerms() {
      const before = await gateway.getMyContext().catch(() => null);
      await gateway.registerUserAccount(CURRENT_TERMS_VERSION);
      // The command answers before GetMyContext sees the account; going on at once sent the person back to the terms
      // (manual test of 2026-12-13, B8). Wait until the read model has the accepted version, then go on anyway.
      for (const delay of ACCOUNT_SETTLE_DELAYS_MS) {
        const now = await gateway.getMyContext().catch(() => null);
        if (now && (now.termsAcceptedVersion ?? CURRENT_TERMS_VERSION) === CURRENT_TERMS_VERSION) return afterTerms(now);
        await wait(delay);
      }
      return afterTerms(before);
    },
    /** RF-IDF-AUTH-010 (needs a recent sign-in; the service answers `reauthentication-required`). */
    deleteAccount: () => gateway.deleteUserAccount(),
  };
}

export type AccountUseCases = ReturnType<typeof createAccountUseCases>;

import { afterTerms, startDestination, termsInForce } from '../domain/account.ts';
import type { AccountGateway, Call } from '../domain/account-gateway.ts';

/** Waits between GetMyContext reads while the projection catches up with a new account (eventual consistency). */
export const ACCOUNT_SETTLE_DELAYS_MS: readonly number[] = [250, 500, 750, 1000, 1500, 2000];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createAccountUseCases(gateway: AccountGateway, wait: (ms: number) => Promise<void> = sleep) {
  return {
    myContext: (call?: Call) => gateway.getMyContext(call),
    readAccount: (call?: Call) => gateway.readAccount(call),
    /** RF-IDF-AUTH-005 */
    async start(call?: Call) {
      return startDestination(await gateway.getMyContext(call));
    },
    /**
     * RF-IDF-AUTH-011: creates the account with the accepted version, or records the new version for an account
     * that accepted an older one (C03); resolves where to go next (an existing account keeps its family).
     * `shown` is the version the terms screen showed: what is recorded is what the person read. If another one came into
     * force meanwhile, the service refuses it (`terms-version-outdated`) and the screen shows the new number (DIV-2842).
     */
    async acceptTerms(shown?: string) {
      const before = await gateway.readAccount().catch(() => null);
      const accepted = shown ?? termsInForce(before);
      await gateway.registerUserAccount(accepted);
      // The command answers before GetMyContext sees the account; going on at once sent the person back to the terms
      // (manual test of 2026-12-13, B8). Wait until the read model has the accepted version, then go on anyway.
      for (const delay of ACCOUNT_SETTLE_DELAYS_MS) {
        const now = await gateway.getMyContext().catch(() => null);
        if (now && (now.termsAcceptedVersion ?? accepted) === accepted) return afterTerms(now);
        await wait(delay);
      }
      return afterTerms(before?.account ?? null);
    },
    /** RF-IDF-AUTH-010 (needs a recent sign-in; the service answers `reauthentication-required`). */
    deleteAccount: () => gateway.deleteUserAccount(),
    /** RF-IDF-SENHA-007 */
    changePassword: (currentPassword: string, newPassword: string) => gateway.changePassword(currentPassword, newPassword),
  };
}

export type AccountUseCases = ReturnType<typeof createAccountUseCases>;

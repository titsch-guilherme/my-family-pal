import { CURRENT_TERMS_VERSION, afterTerms, startDestination } from '../domain/account.ts';
import type { AccountGateway, Call } from '../domain/account-gateway.ts';

export function createAccountUseCases(gateway: AccountGateway) {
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
      return afterTerms(before);
    },
    /** RF-IDF-AUTH-010 (needs a recent sign-in; the service answers `reauthentication-required`). */
    deleteAccount: () => gateway.deleteUserAccount(),
  };
}

export type AccountUseCases = ReturnType<typeof createAccountUseCases>;

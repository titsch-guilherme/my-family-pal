import { CURRENT_TERMS_VERSION, startDestination } from '../domain/account.ts';
import type { AccountGateway, Call } from '../domain/account-gateway.ts';

export function createAccountUseCases(gateway: AccountGateway) {
  return {
    myContext: (call?: Call) => gateway.getMyContext(call),
    /** RF-IDF-AUTH-005 */
    async start(call?: Call) {
      return startDestination(await gateway.getMyContext(call));
    },
    /** RF-IDF-AUTH-011: creates the account with the accepted version. */
    acceptTerms: () => gateway.registerUserAccount(CURRENT_TERMS_VERSION),
    /** RF-IDF-AUTH-010 (needs a recent sign-in; the service answers `reauthentication-required`). */
    deleteAccount: () => gateway.deleteUserAccount(),
  };
}

export type AccountUseCases = ReturnType<typeof createAccountUseCases>;

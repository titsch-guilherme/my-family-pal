// HTTP adapter of AccountGateway (servico-identidade-familia; contracts in codigo/contratos/family).
import { command, isHttpError, query, type HttpClient } from '@mfp/web-networking';
import type { AccountContext, AccountReading } from '../../domain/account.ts';
import type { AccountGateway, Call } from '../../domain/account-gateway.ts';

export function createHttpAccountGateway(http: HttpClient): AccountGateway {
  const readAccount = async (call?: Call): Promise<AccountReading> => {
    try {
      const account = await query<AccountContext>(http, { service: 'family', name: 'GetMyContext', params: {}, ...(call?.signal ? { signal: call.signal } : {}) });
      return { account, currentTermsVersion: account.currentTermsVersion ?? null };
    } catch (error) {
      if (isHttpError(error) && error.status === 404) return { account: null, currentTermsVersion: error.problem?.currentTermsVersion ?? null };
      throw error;
    }
  };
  return {
    readAccount,
    getMyContext: async (call) => (await readAccount(call)).account,
    registerUserAccount: async (termsVersion) => void (await command(http, { service: 'family', name: 'RegisterUserAccount', body: { termsVersion } })),
    deleteUserAccount: async () => void (await command(http, { service: 'family', name: 'DeleteUserAccount', body: {} })),
    // No Idempotency-Key: the service keeps nothing of this command (ChangePassword.v1).
    changePassword: async (currentPassword, newPassword) =>
      void (await http.request({ method: 'POST', path: '/api/family/v1/commands/ChangePassword', body: { currentPassword, newPassword } })),
  };
}

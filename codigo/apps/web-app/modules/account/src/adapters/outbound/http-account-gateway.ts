// HTTP adapter of AccountGateway (servico-identidade-familia; contracts in codigo/contratos/family).
import { command, isHttpError, query, type HttpClient } from '@mfp/web-networking';
import type { AccountContext } from '../../domain/account.ts';
import type { AccountGateway } from '../../domain/account-gateway.ts';

export function createHttpAccountGateway(http: HttpClient): AccountGateway {
  return {
    async getMyContext(call) {
      try {
        return await query<AccountContext>(http, { service: 'family', name: 'GetMyContext', params: {}, ...(call?.signal ? { signal: call.signal } : {}) });
      } catch (error) {
        if (isHttpError(error) && error.status === 404) return null;
        throw error;
      }
    },
    registerUserAccount: async (termsVersion) => void (await command(http, { service: 'family', name: 'RegisterUserAccount', body: { termsVersion } })),
    deleteUserAccount: async () => void (await command(http, { service: 'family', name: 'DeleteUserAccount', body: {} })),
    // No Idempotency-Key: the service keeps nothing of this command (ChangePassword.v1).
    changePassword: async (currentPassword, newPassword) =>
      void (await http.request({ method: 'POST', path: '/api/family/v1/commands/ChangePassword', body: { currentPassword, newPassword } })),
  };
}

// In-memory AccountGateway (local dev with `dev.fakeAdapters`, standalone remote and tests). Synthetic data.
import { HttpError } from '@mfp/web-networking';
import { termsInForce, type AccountContext } from '../../domain/account.ts';
import type { AccountGateway } from '../../domain/account-gateway.ts';

export interface FakeAccountState {
  account: AccountContext | null;
  /** Seconds since the last sign-in; over 300 the deletion asks to sign in again. */
  signedInSecondsAgo: number;
  acceptedTerms?: string;
}

const fail = (status: number, code: string): never => {
  throw new HttpError({ kind: 'http', status, correlationId: 'fake', problem: { type: 'about:blank', title: code, status, code } });
};

export const createFakeAccountState = (account: AccountContext | null = { userId: 'u-guilherme', displayName: 'Guilherme', family: null }): FakeAccountState => ({
  account,
  signedInSecondsAgo: 10,
});

export function createFakeAccountGateway(state: FakeAccountState = createFakeAccountState(), delayMs = 0): AccountGateway {
  const wait = () => (delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, delayMs)) : Promise.resolve());
  return {
    async getMyContext() {
      await wait();
      return state.account;
    },
    async registerUserAccount(termsVersion) {
      await wait();
      if (termsVersion !== termsInForce(state.account)) fail(422, 'terms-version-outdated');
      state.acceptedTerms = termsVersion;
      state.account = state.account ? { ...state.account, termsAcceptedVersion: termsVersion } : { userId: 'u-new', displayName: 'Pessoa de Teste', family: null, termsAcceptedVersion: termsVersion };
    },
    async deleteUserAccount() {
      await wait();
      if (!state.account) fail(404, 'account-not-registered');
      if (state.signedInSecondsAgo > 300) fail(401, 'reauthentication-required');
      state.account = null;
    },
    async changePassword(_currentPassword, newPassword) {
      await wait();
      if (newPassword === 'common password') fail(400, 'password-common');
    },
  };
}

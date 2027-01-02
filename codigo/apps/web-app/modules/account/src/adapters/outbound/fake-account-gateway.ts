// In-memory AccountGateway (local dev with `dev.fakeAdapters`, standalone remote and tests). Synthetic data.
import { HttpError } from '@mfp/web-networking';
import { termsInForce, type AccountContext } from '../../domain/account.ts';
import type { AccountGateway } from '../../domain/account-gateway.ts';

export interface FakeAccountState {
  account: AccountContext | null;
  /** Seconds since the last sign-in; over 300 the deletion asks to sign in again. */
  signedInSecondsAgo: number;
  acceptedTerms?: string;
  /** What the service says is in force to who has no account yet; absent as an older service. */
  termsWithoutAccount?: string;
}

const fail = (status: number, code: string): never => {
  throw new HttpError({ kind: 'http', status, correlationId: 'fake', problem: { type: 'about:blank', title: code, status, code } });
};

export const createFakeAccountState = (account: AccountContext | null = { userId: 'u-guilherme', displayName: 'Guilherme', family: null }): FakeAccountState => ({
  account,
  signedInSecondsAgo: 10,
});

export function createFakeAccountGateway(state: FakeAccountState = createFakeAccountState(), delayMs = 0): AccountGateway {
  const inForce = (account: AccountContext | null) => (account ? account.currentTermsVersion : state.termsWithoutAccount) ?? null;
  const wait = () => (delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, delayMs)) : Promise.resolve());
  return {
    async getMyContext() {
      await wait();
      return state.account;
    },
    async readAccount(call) {
      const account = await this.getMyContext(call);
      return { account, currentTermsVersion: inForce(account) };
    },
    async registerUserAccount(termsVersion) {
      await wait();
      if (termsVersion !== termsInForce({ currentTermsVersion: inForce(state.account) })) fail(422, 'terms-version-outdated');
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

import type { AccountContext } from './account.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

/** Port to servico-identidade-familia for the account. `getMyContext` resolves `null` when there is no account yet. */
export interface AccountGateway {
  getMyContext(call?: Call): Promise<AccountContext | null>;
  registerUserAccount(termsVersion: string): Promise<void>;
  deleteUserAccount(): Promise<void>;
  /** Ends every session of the account, this one included: sign in again with the new password. */
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
}

import type { AccountContext, AccountReading } from './account.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

/** Port to servico-identidade-familia for the account. `getMyContext` resolves `null` when there is no account yet. */
export interface AccountGateway {
  getMyContext(call?: Call): Promise<AccountContext | null>;
  /** `getMyContext` with the version of the terms in force, also when there is no account yet. */
  readAccount(call?: Call): Promise<AccountReading>;
  registerUserAccount(termsVersion: string): Promise<void>;
  deleteUserAccount(): Promise<void>;
  /** Ends every session of the account, this one included: sign in again with the new password. */
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
}

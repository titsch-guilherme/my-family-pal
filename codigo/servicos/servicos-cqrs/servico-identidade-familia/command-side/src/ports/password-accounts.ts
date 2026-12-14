// Ports of e-mail and password sign-in (ADR-0071). The user pool keeps the passwords and sends the codes; the service
// checks the rules first and never stores a password.

export interface NewPasswordAccount {
  readonly email: string;
  readonly password: string;
  readonly displayName: string;
  readonly locale: string;
  /** Signed metadata the pre sign-up trigger checks (ADR-0071, section 3). */
  readonly clientMetadata: Readonly<Record<string, string>>;
}

/**
 * Errors the adapters raise as `DomainError` with these codes: `code-mismatch`, `code-expired`,
 * `current-password-incorrect`, `too-many-attempts`, `password-sign-in-disabled`, `dev-not-invited`,
 * `password-length` (pool policy).
 */
export interface PurgeResult {
  readonly listed: number;
  readonly deleted: number;
  readonly failed: number;
}

export interface PasswordAccounts {
  /**
   * `exists` when the e-mail already has a confirmed account (password or Google); `pending` when a sign-up of it is
   * waiting for its code and is younger than 15 minutes. The caller answers the same way to all three (RN-IDF-SENHA-003).
   */
  signUp(account: NewPasswordAccount): Promise<'created' | 'exists' | 'pending'>;
  /** Resends the confirmation code; nothing happens (and nothing is said) when there is no unconfirmed account. */
  resendSignUpCode(email: string, clientMetadata: Readonly<Record<string, string>>): Promise<void>;
  /** Sends the new password code; nothing happens (and nothing is said) when there is no password account. */
  requestPasswordCode(email: string, clientMetadata: Readonly<Record<string, string>>): Promise<void>;
  confirmReset(email: string, code: string, password: string): Promise<void>;
  /** With the caller's own access token. */
  changePassword(accessToken: string, currentPassword: string, newPassword: string): Promise<void>;
  /**
   * Revokes every refresh token of the password user of this e-mail (RN-IDF-SENHA-013). Found by e-mail among the
   * users with a password only, so a Google user of the same e-mail is never touched.
   */
  signOutEverywhere(email: string): Promise<void>;
  /** Revokes every refresh token of the user of this access token (the caller's own account). */
  signOutWithToken(accessToken: string): Promise<void>;
  /** Deletes every password user still waiting for its code that was created before `createdBefore` (RN-IDF-SENHA-005). */
  purgeUnconfirmed(createdBefore: Date): Promise<PurgeResult>;
}

/** Counts code requests per key in a window; returns the count after this one. */
export interface CodeRequestCounter {
  /** Adds one to the window that starts at `windowStart` and returns its new total. */
  hit(key: string, windowStart: Date, windowMs: number): Promise<number>;
  /** Total of a window, without adding (0 when there is none). */
  count(key: string, windowStart: Date): Promise<number>;
}

export type PasswordSignInFlag = () => Promise<boolean>;
/** HMAC-SHA256 with the sign-up signing key (base64url). */
export type SignUpSigner = (payload: string) => Promise<string>;

/** The "you already have an account" e-mail (RN-IDF-SENHA-003, cr01 IDF-014), in the language of whoever asked. */
export interface AccountNotices {
  accountExists(email: string, locale: string): Promise<void>;
}

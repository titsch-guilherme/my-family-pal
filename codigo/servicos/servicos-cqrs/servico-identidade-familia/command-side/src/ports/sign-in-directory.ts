/**
 * Where people sign in (the user pool): every way in of an account, the Google identity and the password user it may
 * be linked to (ADR-0071). Erasing an account removes them (RN-IDF-AUTH-010, RN-IDF-SENHA-010, cr01 IDF-001).
 */
export interface SignInDirectory {
  /** Deletes the sign-in of this account (the `sub` of its tokens). `absent` when there is none left: idempotent. */
  deleteSignIn(userId: string): Promise<'deleted' | 'absent'>;
}

export interface SessionDirectory {
  /** Revokes every refresh token of the account. An access token already issued lasts until it expires (1 hour). */
  endSessions(userId: string): Promise<void>;
}

// Session port consumed by the apps (and, structurally, by @mfp/web-networking as AccessTokenSource).

export interface SessionUser {
  /** Cognito `sub` (technical identity). Not sent to telemetry. */
  readonly subject: string;
  readonly name?: string;
  readonly email?: string;
  readonly pictureUrl?: string;
  /** The account has a password of its own, even when this session came from Google linked to it (RF-IDF-SENHA-007). */
  readonly hasPassword?: boolean;
  /** An account with a password that also signs in with Google (RF-IDF-AUTH-010 C07): it may confirm who it is with either one. */
  readonly hasGoogle?: boolean;
}

export interface Session {
  /** Access token (JWT). In memory only (see 03-arquitetura/01-sistema/05-seguranca-e-autenticacao). */
  readonly accessToken: string;
  /** Expiry instant of the access token (epoch ms). */
  readonly expiresAt: number;
  readonly user: SessionUser;
}

/**
 * `unknown` until `initialize()` finishes (e.g. trying to restore the session). `blocked`: no session, because the
 * account (or its family) is blocked (RF-IDF-AUTH-012); it lasts until `signOut()` or a new sign-in.
 */
export type SessionStatus = 'unknown' | 'anonymous' | 'authenticated' | 'blocked';

export interface SessionSnapshot {
  readonly status: SessionStatus;
  readonly session: Session | null;
}

export interface SignInOptions {
  /** App path to return to after login (relative to the base, e.g. `/invite/abc`). */
  readonly returnTo?: string;
  /**
   * Asks for a fresh sign-in even with a live session (`prompt=login`), so the new token carries a new `auth_time`:
   * the reauthentication of destructive actions such as deleting the account (RN-IDF-AUTH-010, cr01 IDF-002).
   * Coming back with another account, or refused, is an error of the callback and does not switch the session
   * (DIV-2141); that `AuthError` says in `returnTo` where to go back to.
   */
  readonly reauthenticate?: boolean;
  /**
   * To enter with another account, after `signOut({ stayOnPage: true })`: the sign-in at the managed login and the account at
   * Google that are still open in this browser do not answer by themselves, and the person chooses (DIV-2780).
   */
  readonly chooseAccount?: boolean;
  /** Sign-in name typed before the redirect: the managed login opens with it filled in. */
  readonly loginHint?: string;
  /** Registers a passkey in the managed login and comes back signed in, for who entered without one. */
  readonly addPasskey?: boolean;
}

export interface SignOutOptions {
  /**
   * The page does not go to the logout of the managed login: for who signs in right after, which leaves the page too, and of
   * two navigations in a row the browser drops the first (DIV-2780). Only together with `signIn({ chooseAccount: true })`.
   */
  readonly stayOnPage?: boolean;
}

export interface SessionProvider {
  /** Current state (stable across calls while nothing changes; compatible with useSyncExternalStore). */
  getSnapshot(): SessionSnapshot;
  subscribe(listener: () => void): () => void;
  /** Restores the session, if possible. Idempotent. */
  initialize(): Promise<void>;
  /** Valid token for `Authorization: Bearer`, refreshing it if close to expiry; `null` if anonymous. Rejects when who is signed in could not get one now. */
  getAccessToken(): Promise<string | null>;
  /** Starts the login (with Cognito: redirects to the managed login with Google). */
  signIn(options?: SignInOptions): Promise<void>;
  /** Completes the login from the callback URL (`/app/auth/callback?code&state`). */
  handleRedirectCallback(url: string): Promise<{ readonly returnTo: string }>;
  signOut(options?: SignOutOptions): Promise<void>;
  /**
   * Another tab may have ended the session they share: asks for it again and, if it is gone, ends it here too, without
   * waiting for the token in memory to expire. Without an answer, or with a session of this page alone, nothing changes.
   */
  checkSession?(): Promise<void>;
  /**
   * Another account took this page over: until it loads again nobody gets a token, so what the previous person still had on
   * its way never goes as the new one (DIV-2500).
   */
  withholdTokens?(): void;
  /**
   * A service refused the live session because the account is blocked (RN-IDF-AUTH-013): ends it on this device and
   * leaves the status `blocked`. Does nothing without a session. A refused sign-in or refresh gets there by itself.
   */
  block(): void;
  /**
   * E-mail and password sign-in (ADR-0071, RF-IDF-SENHA-003). Only some adapters have it, and the server refuses it
   * while the toggle is off. Rejects with `AuthError`: `invalid-credentials` (wrong password or unknown e-mail, without
   * saying which), `not-confirmed`, `too-many-attempts`, `password-sign-in-disabled`, `not-invited`, `account-blocked`
   * or `sign-in-failed`. With `reauthenticate`, for who is signed in and confirms who they are before a destructive
   * action (RN-IDF-SENHA-014), a refusal never ends the session, not even the one of a blocked account.
   */
  signInWithPassword?(email: string, password: string, options?: { readonly reauthenticate?: boolean }): Promise<void>;
  /**
   * Confirms the e-mail of a new account with the code sent to it (RF-IDF-SENHA-002); creates no session. Rejects with
   * `AuthError` `code-mismatch`, `code-expired`, `too-many-attempts` or `sign-in-failed`.
   */
  confirmSignUp?(email: string, code: string): Promise<void>;
}

export const ANONYMOUS: SessionSnapshot = Object.freeze({ status: 'anonymous', session: null });
export const BLOCKED: SessionSnapshot = Object.freeze({ status: 'blocked', session: null });
export const UNKNOWN: SessionSnapshot = Object.freeze({ status: 'unknown', session: null });

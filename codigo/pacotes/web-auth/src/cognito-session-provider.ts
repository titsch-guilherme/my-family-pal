// Adaptador Cognito (managed login + Google, Authorization Code + PKCE) — ADR-0015.
//
// Session across page loads (PQ-062, DEC-300): with `tokenHandlerUrl`, the code exchange, the refresh and the logout go
// through the token handler at `/api/auth/v1/*`, which keeps the refresh token in an HttpOnly cookie. `initialize()`
// then restores the session on every full page load (deep link, new tab, F5; RF-IDF-AUTH-006). Without it (local
// environment), the refresh token stays in memory only and a page load needs a new login.
// The password sign-in goes through the handler too (`/password`, DEC-355); without it, straight to the Cognito API.
// The PKCE pair + state stay in sessionStorage only during the redirect (not a token) and are deleted in the callback.

import { accountOf, accountOfSession, sameAccount, type Account } from './account.ts';
import { createInMemorySessionStore } from './in-memory-session-store.ts';
import { buildAuthorizeUrl, createPkcePair, decodeJwtPayload, generateState } from './pkce.ts';
import type { Session, SessionProvider, SignInOptions } from './session.ts';

export interface TransientStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CognitoSessionProviderOptions {
  /** Managed login domain, e.g. `https://auth.dev.my-family-pal.com`. */
  readonly domain: string;
  readonly clientId: string;
  /** Absolute callback URL, e.g. `https://dev.my-family-pal.com/app/auth/callback`. */
  readonly redirectUri: string;
  /** Absolute URL Cognito returns to after logout. */
  readonly logoutUri: string;
  readonly scopes: readonly string[];
  readonly identityProvider?: string;
  readonly fetch?: typeof globalThis.fetch;
  /** Default: `sessionStorage`. Only keeps verifier/state/returnTo during the redirect. */
  readonly transientStorage?: TransientStorage;
  /** Default: `location.assign`. */
  readonly navigate?: (url: string) => void;
  readonly now?: () => number;
  /** Refreshes when less than this remains before expiry. Default 60 s. */
  readonly refreshSkewMs?: number;
  /**
   * Region of the user pool, for the calls to the Cognito API: confirming the e-mail and, without the token handler,
   * the password sign-in (ADR-0071). Default: read from a Cognito prefix domain
   * (`<prefix>.auth.<region>.amazoncognito.com`); without a region those calls are not offered.
   */
  readonly region?: string;
  /** Time limit of each token handler call. Default 5 s. */
  readonly tokenHandlerTimeoutMs?: number;
  /** Waits before asking again for the session of the cookie, on a page load, while the service fails. Default 0.5 s and 1.5 s. */
  readonly restoreRetryMs?: readonly number[];
  /** Time limit of a password sign-in: it has no other way to go, so it waits longer. Default 15 s. */
  readonly passwordTimeoutMs?: number;
  /**
   * Base URL of the token handler (same origin, e.g. `https://my-family-pal.com/api/auth/v1`). When set, the refresh
   * token never stays in JavaScript: it lives in an HttpOnly cookie that survives page loads.
   */
  readonly tokenHandlerUrl?: string;
}

/** `AuthenticationResult` of the Cognito API (`InitiateAuth`). */
interface ApiAuthenticationResult {
  readonly AccessToken?: string;
  readonly IdToken?: string;
  readonly RefreshToken?: string;
  readonly ExpiresIn?: number;
}

interface PendingLogin {
  readonly verifier: string;
  readonly state: string;
  readonly returnTo: string;
  readonly addPasskey?: true;
  /** A reauthentication: the only account that may come back. */
  readonly account?: Account;
}

interface TokenResponse {
  readonly access_token: string;
  readonly id_token?: string;
  readonly refresh_token?: string;
  readonly expires_in: number;
}

const PENDING_KEY = 'mfp.auth.pending';
/**
 * The person asked for another account and nobody signed in yet. Cognito may still have the session of the previous one, so
 * every sign-in of this tab asks who it is until one succeeds, also after cancelling at Google or going back (DIV-2782).
 */
const CHOOSE_ACCOUNT_KEY = 'mfp.auth.choose-account';

/** Tokens answered by the token handler (never the refresh token). */
interface HandlerTokens {
  readonly accessToken: string;
  readonly idToken?: string;
  readonly expiresIn: number;
}

/** The token handler answered an error (`status` 0 = not reached). Internal: callers see `AuthError`. */
class HandlerError extends Error {
  readonly status: number;
  /** `error` of the answer, when it has one. */
  readonly reason: string | undefined;

  constructor(action: string, status: number, reason?: string) {
    super(`token handler /${action} answered ${status || 'nothing'}`);
    this.name = 'HandlerError';
    this.status = status;
    this.reason = reason;
  }
}

export type AuthErrorCode =
  | 'state-mismatch'
  | 'missing-code'
  | 'token-exchange-failed'
  | 'idp-error'
  // The person gave up at Google (RF-IDF-AUTH-007 C01): not a failure.
  | 'cancelled'
  | 'account-blocked'
  // Reauthentication that came back with another account (RF-IDF-AUTH-010, DIV-2141).
  | 'other-account'
  // Password sign-in: wrong password and unknown e-mail are the same answer (RN-IDF-SENHA-007).
  | 'invalid-credentials'
  | 'not-confirmed'
  | 'too-many-attempts'
  | 'password-sign-in-disabled'
  | 'not-invited'
  // Code that confirms the e-mail.
  | 'code-mismatch'
  | 'code-expired'
  // Network or provider: nothing about the account.
  | 'sign-in-failed'
  // `getAccessToken` of who is still signed in (DIV-2786): the next call may work.
  | 'not-renewed';

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  /** Only in the callback of a refused reauthentication, which keeps the session: the screen that asked for it. */
  readonly returnTo: string | undefined;
  /** Only in the callback of a sign-in that did not happen: where the person was going, such as the invite, to try again from there. */
  readonly goingTo: string | undefined;

  constructor(code: AuthErrorCode, message: string, returnTo?: string, goingTo?: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.returnTo = returnTo;
    this.goingTo = goingTo;
  }
}

/**
 * The token trigger of the identity service refuses a blocked account with "The account is blocked." (RN-BKO-ACAO-003).
 * Cognito wraps that message in its own error: in the redirect, in `/oauth2/token` or in `InitiateAuth`.
 */
const saysBlocked = (message: unknown): boolean => typeof message === 'string' && /account is blocked/i.test(message);
const blockedError = () => new AuthError('account-blocked', 'The account is blocked.');
const isBlockedError = (error: unknown): error is AuthError => error instanceof AuthError && error.code === 'account-blocked';

/** The reauthentication came back from another account (DIV-2141). */
const otherAccountError = () => new AuthError('other-account', 'The reauthentication was made with another account.');
const isOtherAccountError = (error: unknown): error is AuthError => error instanceof AuthError && error.code === 'other-account';

/** Text of an error answer of Cognito, whatever its shape; empty when it cannot be read. */
const errorText = (response: Response): Promise<string> => response.text().catch(() => '');

/** Statuses of a service that could not answer now, which say nothing about the session. */
const mayPass = (status: number): boolean => status === 429 || status >= 500;

/** Cognito answered that these tokens are not good any more. Anything else, such as no network, may pass (DIV-2784). */
const isRefusal = (error: unknown): boolean => error instanceof AuthError && error.code !== 'sign-in-failed' && error.code !== 'too-many-attempts';

/** `error` of `/password` (token handler) as the code of the screens; anything else is `sign-in-failed`. */
const PASSWORD_ERRORS: Readonly<Record<string, AuthErrorCode>> = {
  'incorrect-credentials': 'invalid-credentials',
  'not-confirmed': 'not-confirmed',
  'too-many-attempts': 'too-many-attempts',
  'password-sign-in-disabled': 'password-sign-in-disabled',
  forbidden: 'not-invited',
};

/** Exception of the Cognito API, in the same codes as the token handler (`passwordError`). */
function apiErrorCode(text: string): AuthErrorCode {
  const type = /"__type"\s*:\s*"(?:[^"]*#)?([^"]+)"/.exec(text)?.[1];
  if (type === 'LimitExceededException' || type === 'TooManyRequestsException' || type === 'TooManyFailedAttemptsException' || /attempts exceeded/i.test(text)) return 'too-many-attempts';
  if (type === 'UserNotConfirmedException') return 'not-confirmed';
  if (type === 'CodeMismatchException') return 'code-mismatch';
  if (type === 'ExpiredCodeException') return 'code-expired';
  if (type === 'NotAuthorizedException' || type === 'UserNotFoundException' || type === 'PasswordResetRequiredException') return 'invalid-credentials';
  if (type === 'UserLambdaValidationException') return /disabled/i.test(text) ? 'password-sign-in-disabled' : 'not-invited';
  return 'sign-in-failed';
}

export function createCognitoSessionProvider(options: CognitoSessionProviderOptions): SessionProvider {
  const store = createInMemorySessionStore();
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));
  const storage = options.transientStorage ?? globalThis.sessionStorage;
  const navigate = options.navigate ?? ((url: string) => globalThis.location.assign(url));
  const now = options.now ?? Date.now;
  const skew = options.refreshSkewMs ?? 60_000;
  let refreshToken: string | null = null;
  // Tokens of the password sign-in come from the Cognito API and are refreshed through it, not through /oauth2/token.
  let refreshThroughApi = false;
  let refreshing: Promise<string | null> | null = null;
  let withheld = false;
  // How many times who is signed in here was decided: a sign-in, a sign-out or a block. A renewal that began before the
  // last one says nothing about the session of now (DIV-2808).
  let turn = 0;
  const handlerUrl = options.tokenHandlerUrl?.replace(/\/+$/, '');
  // Set when the sign-in had to bypass the handler: the session then renews with the refresh token in memory.
  let renewInMemory = false;
  const handlerTimeoutMs = options.tokenHandlerTimeoutMs ?? 5_000;
  const passwordTimeoutMs = options.passwordTimeoutMs ?? 15_000;

  /** POST to the token handler; the cookie goes with it (same origin). `null` when it answers no session. */
  const callHandler = async (action: 'token' | 'refresh' | 'logout' | 'password', body?: object): Promise<TokenResponse | null> => {
    const response = await doFetch(`${handlerUrl}/${action}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json', 'x-mfp-auth': '1' },
      body: JSON.stringify(body ?? {}),
      // A stuck handler must not hold the bootstrap, the callback or the sign-out button: after this, the call counts
      // as not reached (the callback then exchanges the code directly; the sign-out leaves anyway).
      signal: AbortSignal.timeout(action === 'password' ? passwordTimeoutMs : handlerTimeoutMs),
    }).catch(() => {
      throw new HandlerError(action, 0);
    });
    if (response.status === 401 && action !== 'password') return null;
    if (!response.ok) {
      const reason = ((await response.json().catch(() => null)) as { error?: string } | null)?.error;
      if (response.status === 403 && reason === 'account-blocked') throw blockedError();
      if (response.status === 403 && reason === 'other-account') throw otherAccountError();
      throw new HandlerError(action, response.status, reason);
    }
    if (action === 'logout') return null;
    const tokens = (await response.json()) as HandlerTokens;
    return { access_token: tokens.accessToken, expires_in: tokens.expiresIn, ...(tokens.idToken ? { id_token: tokens.idToken } : {}) };
  };

  const region = options.region ?? /\.auth\.([a-z0-9-]+)\.amazoncognito\.com$/.exec(new URL(options.domain).hostname)?.[1];

  /** Public operation of the Cognito API: no AWS credentials, allowed to browsers (CORS). Refusals are `AuthError`. */
  const callApi = async <T>(operation: 'InitiateAuth' | 'ConfirmSignUp', body: object): Promise<T> => {
    const failed = () => new AuthError('sign-in-failed', `Cognito ${operation} was not reached.`);
    const response = await doFetch(`https://cognito-idp.${region}.amazonaws.com/`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-amz-json-1.1', 'x-amz-target': `AWSCognitoIdentityProviderService.${operation}` },
      body: JSON.stringify({ ClientId: options.clientId, ...body }),
      signal: AbortSignal.timeout(passwordTimeoutMs),
    }).catch(() => {
      throw failed();
    });
    if (response.ok) return (await response.json().catch(() => Promise.reject(failed()))) as T;
    const text = await errorText(response);
    if (saysBlocked(text)) throw blockedError();
    throw new AuthError(apiErrorCode(text), `Cognito ${operation} refused the request.`);
  };

  const initiateAuth = async (flow: 'USER_PASSWORD_AUTH' | 'REFRESH_TOKEN_AUTH', parameters: Record<string, string>): Promise<TokenResponse> => {
    const { AuthenticationResult: result } = await callApi<{ AuthenticationResult?: ApiAuthenticationResult }>('InitiateAuth', { AuthFlow: flow, AuthParameters: parameters });
    // A challenge (new password, MFA) is not a session either: no account of the app has one.
    if (!result?.AccessToken) throw new AuthError('invalid-credentials', 'The sign-in was refused.');
    return {
      access_token: result.AccessToken,
      expires_in: result.ExpiresIn ?? 3600,
      ...(result.IdToken ? { id_token: result.IdToken } : {}),
      ...(result.RefreshToken ? { refresh_token: result.RefreshToken } : {}),
    };
  };

  /** The refresh token stays in the handler's cookie. No way around it: JavaScript never gets that token (DEC-355). */
  const passwordThroughHandler = async (email: string, password: string): Promise<TokenResponse> => {
    const failed = (code: AuthErrorCode = 'sign-in-failed') => new AuthError(code, 'The password sign-in was refused.');
    try {
      const tokens = await callHandler('password', { email, password });
      if (tokens) return tokens;
    } catch (error) {
      if (isBlockedError(error)) throw error;
      throw failed(error instanceof HandlerError ? PASSWORD_ERRORS[error.reason ?? ''] : undefined);
    }
    throw failed();
  };

  const tokenRequest = async (body: Record<string, string>): Promise<TokenResponse> => {
    const response = await doFetch(new URL('/oauth2/token', options.domain), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: options.clientId, ...body }).toString(),
    });
    if (!response.ok && saysBlocked(await errorText(response))) throw blockedError();
    if (!response.ok) throw new AuthError(mayPass(response.status) ? 'sign-in-failed' : 'token-exchange-failed', `Cognito /oauth2/token respondeu ${response.status}`);
    return (await response.json()) as TokenResponse;
  };

  const applyTokens = (tokens: TokenResponse, previous: Session | null): Session => {
    if (tokens.refresh_token) refreshToken = tokens.refresh_token;
    const session: Session = {
      accessToken: tokens.access_token,
      expiresAt: now() + tokens.expires_in * 1000,
      user: tokens.id_token ? userFromIdToken(tokens.id_token) : (previous?.user ?? { subject: subjectOf(tokens.access_token) }),
    };
    store.set(session);
    storage.removeItem(CHOOSE_ACCOUNT_KEY);
    return session;
  };

  /** Ends the session as blocked: nothing of it stays here, and the token handler drops its cookie. */
  const endBlocked = () => {
    turn += 1;
    refreshToken = null;
    store.setBlocked();
    if (handlerUrl) void callHandler('logout').catch(() => null);
  };

  /** A sign-in refused because the account is blocked creates no session and shows it (RF-IDF-AUTH-012 C02). */
  const orBlocked = async <T>(signIn: () => Promise<T>): Promise<T> => {
    try {
      return await signIn();
    } catch (error) {
      if (isBlockedError(error)) endBlocked();
      throw error;
    }
  };

  /**
   * The session could not be renewed now (no network, too many requests, an error of the service): who is signed in stays
   * signed in, and the next call tries again (DIV-2784). Only a refusal ends a session.
   */
  const notRenewed = (): string | null => {
    const { status, session } = store.getSnapshot();
    if (status === 'unknown') store.set(null);
    return session && session.expiresAt > now() ? session.accessToken : null;
  };

  const refreshByCookie = async (retryAfterMs: readonly number[]): Promise<TokenResponse | null> => {
    try {
      return await callHandler('refresh');
    } catch (error) {
      const [wait, ...others] = retryAfterMs;
      if (wait === undefined || !(error instanceof HandlerError) || !mayPass(error.status)) throw error;
      await new Promise((resolve) => setTimeout(resolve, wait));
      return refreshByCookie(others);
    }
  };

  const refresh = async (retryAfterMs: readonly number[] = []): Promise<string | null> => {
    const asked = turn;
    // Signed out, blocked or signed in again here while the answer was on its way: it must not bring the session back, nor
    // change or end the one of who came in.
    const late = () => asked !== turn;
    const refused = () => {
      refreshToken = null;
      store.set(null);
      return null;
    };
    try {
      let tokens: TokenResponse | null = null;
      if (handlerUrl && !renewInMemory) tokens = await refreshByCookie(retryAfterMs);
      else if (refreshToken) {
        tokens = refreshThroughApi
          ? await initiateAuth('REFRESH_TOKEN_AUTH', { REFRESH_TOKEN: refreshToken })
          : await tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken });
      }
      if (late()) return notRenewed();
      return tokens ? applyTokens(tokens, store.getSnapshot().session).accessToken : refused();
    } catch (error) {
      if (late()) return notRenewed();
      if (isBlockedError(error)) {
        endBlocked();
        return null;
      }
      return isRefusal(error) ? refused() : notRenewed();
    }
  };

  /**
   * A page that has just loaded has no session in memory to keep, and without one it shows the sign-in: an error of the
   * service gets a second and a third chance first. Offline or with no answer it does not, so the page is not held.
   */
  const restore = () => refresh(options.restoreRetryMs ?? [500, 1_500]);

  /**
   * The reauthentication failed: who was signed in goes on, and nothing of theirs leaves the browser (DIV-2141, DIV-2143).
   * If it is the current account that is blocked, its own refresh is refused and ends the session there.
   */
  const keepSession = async (error: AuthError, returnTo: string): Promise<never> => {
    renewInMemory = false;
    await restore();
    throw new AuthError(error.code, error.message, returnTo);
  };

  const signIn = async (signInOptions?: SignInOptions): Promise<void> => {
    const pkce = await createPkcePair();
    const current = store.getSnapshot().session;
    const pending: PendingLogin = {
      verifier: pkce.verifier,
      state: generateState(),
      returnTo: signInOptions?.returnTo ?? '/',
      ...(signInOptions?.addPasskey ? { addPasskey: true } : {}),
      ...(signInOptions?.reauthenticate && current ? { account: accountOf(current.accessToken) } : {}),
    };
    storage.setItem(PENDING_KEY, JSON.stringify(pending));
    if (signInOptions?.chooseAccount) storage.setItem(CHOOSE_ACCOUNT_KEY, '1');
    const chooseAccount = storage.getItem(CHOOSE_ACCOUNT_KEY) !== null;
    navigate(
      buildAuthorizeUrl({
        authority: options.domain,
        clientId: options.clientId,
        redirectUri: options.redirectUri,
        scopes: options.scopes,
        state: pending.state,
        codeChallenge: pkce.challenge,
        ...(options.identityProvider ? { identityProvider: options.identityProvider } : {}),
        ...(chooseAccount ? { prompt: 'login select_account' as const } : signInOptions?.reauthenticate ? { prompt: 'login' as const } : {}),
        ...(signInOptions?.loginHint ? { loginHint: signInOptions.loginHint } : {}),
        ...(signInOptions?.addPasskey ? { addPasskey: true } : {}),
      }),
    );
  };

  const finishRedirect = async (url: string, pending: PendingLogin | null): Promise<{ readonly returnTo: string }> => {
    const params = new URL(url).searchParams;
    // Only for a sign-in that this tab started: this ends the session and erases the family's data of the browser, so a
    // link with the message in its address must not be enough.
    const ours = pending !== null && (params.get('state') ?? pending.state) === pending.state;
    if (params.get('error') && ours && saysBlocked(params.get('error_description'))) {
      if (pending.account) return keepSession(blockedError(), pending.returnTo);
      endBlocked();
      throw blockedError();
    }
    if (params.get('error')) {
      const cancelled = ours && !pending.account && params.get('error') === 'access_denied';
      const refused = new AuthError(cancelled ? 'cancelled' : 'idp-error', `Login recusado: ${params.get('error')}`);
      // Cancelled at Google, for example: who was reauthenticating is still signed in.
      if (ours && pending.account) return keepSession(refused, pending.returnTo);
      throw refused;
    }
    // Who already had a session at Cognito registers the passkey and comes back without a code. Without the cookie of
    // the handler the tokens were lost on the way: the live session at Cognito gives new ones, with nothing to type.
    if (pending?.addPasskey && !params.has('code')) {
      if (!(await restore())) {
        await signIn({ returnTo: pending.returnTo });
        // The page is leaving: what waits for the callback must not move it somewhere else.
        return new Promise(() => {});
      }
      return { returnTo: pending.returnTo };
    }
    if (!pending || params.get('state') !== pending.state) throw new AuthError('state-mismatch', 'invalid state in the callback');
    const code = params.get('code');
    if (!code) throw new AuthError('missing-code', 'callback without code');
    const direct = () =>
      tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: options.redirectUri, code_verifier: pending.verifier });
    const { account } = pending;
    const orRefused = <T>(exchange: () => Promise<T>): Promise<T> =>
      account ? exchange().catch((error: unknown) => (isBlockedError(error) || isOtherAccountError(error) ? keepSession(error, pending.returnTo) : Promise.reject(error))) : orBlocked(exchange);
    let tokens: TokenResponse | null;
    if (handlerUrl) {
      try {
        tokens = await orRefused(() => callHandler('token', { code, codeVerifier: pending.verifier, redirectUri: options.redirectUri, ...(account ? { account } : {}) }));
        renewInMemory = false;
      } catch (error) {
        // Handler missing or unreachable (route not deployed, proxy error, network): the sign-in must not depend
        // on it. Exchange the code directly, as without the handler; the session then lasts only while the tab is
        // open. A 400 (Cognito refused the code) is not retried: the code is single use.
        if (!(error instanceof HandlerError)) throw error;
        if (error.status === 400) throw new AuthError('token-exchange-failed', error.message);
        tokens = await orRefused(direct);
        // This session renews with its refresh token in memory, like the local environment.
        renewInMemory = true;
      }
    } else {
      tokens = await orRefused(direct);
    }
    if (!tokens) throw new AuthError('token-exchange-failed', 'the token handler refused the code');
    if (account && !sameAccount(account, accountOf(tokens.access_token))) {
      // Exchanged here, without the handler: these tokens are dropped, and its cookie, if any, is still the old one.
      return keepSession(otherAccountError(), pending.returnTo);
    }
    refreshThroughApi = false;
    turn += 1;
    applyTokens(tokens, null);
    return { returnTo: pending.returnTo };
  };

  return {
    getSnapshot: store.getSnapshot,
    subscribe: store.subscribe,

    async initialize() {
      if (store.getSnapshot().status !== 'unknown') return;
      // A full page load starts without tokens in memory: the cookie of the token handler restores the session.
      if (handlerUrl && !globalThis.location?.pathname.endsWith('/auth/callback')) {
        await restore();
        return;
      }
      store.set(null);
    },

    async getAccessToken() {
      const { session } = store.getSnapshot();
      if (!session || withheld) return null;
      if (session.expiresAt - skew > now()) return session.accessToken;
      refreshing ??= refresh().finally(() => {
        refreshing = null;
      });
      const token = await refreshing;
      // Someone else signed in on another tab, which shares the cookie: what the previous person asked does not go as them.
      const renewed = store.getSnapshot().session;
      if (!renewed || withheld || !sameAccount(accountOfSession(session), accountOfSession(renewed))) return null;
      if (token === null) throw new AuthError('not-renewed', 'The session could not be renewed now.');
      return token;
    },

    async checkSession() {
      if (!handlerUrl || renewInMemory || store.getSnapshot().status !== 'authenticated') return;
      // A refresh already on its way may have been answered before the other tab signed out.
      await refreshing;
      refreshing ??= refresh().finally(() => {
        refreshing = null;
      });
      await refreshing;
    },

    withholdTokens() {
      withheld = true;
    },

    signIn,

    async handleRedirectCallback(url: string) {
      const raw = storage.getItem(PENDING_KEY);
      storage.removeItem(PENDING_KEY);
      const pending = raw ? (JSON.parse(raw) as PendingLogin) : null;
      try {
        return await finishRedirect(url, pending);
      } catch (error) {
        if (!pending || (error instanceof AuthError && error.returnTo !== undefined)) throw error;
        // Without network the exchange fails with the error of `fetch`: it is a failed sign-in too (RF-IDF-AUTH-007 C02).
        const { code, message } = error instanceof AuthError ? error : new AuthError('token-exchange-failed', String(error));
        throw new AuthError(code, message, undefined, pending.returnTo);
      }
    },

    ...(handlerUrl || region
      ? {
          async signInWithPassword(email: string, password: string, signInOptions?: { readonly reauthenticate?: boolean }) {
            const username = usernameOf(email);
            // A renewal on its way may still change the cookie: its answer must come before the one of this sign-in.
            if (handlerUrl && !renewInMemory) await refreshing;
            const ask = () => (handlerUrl ? passwordThroughHandler(username, password) : initiateAuth('USER_PASSWORD_AUTH', { USERNAME: username, PASSWORD: password }));
            // Refused as blocked while reauthenticating, the session goes on until a service refuses it (RN-IDF-AUTH-013).
            const tokens = await (signInOptions?.reauthenticate ? ask() : orBlocked(ask));
            // Without the handler (local environment), this session renews with its refresh token in memory.
            refreshThroughApi = !handlerUrl;
            renewInMemory = false;
            turn += 1;
            applyTokens(tokens, null);
          },
        }
      : {}),

    ...(region
      ? {
          async confirmSignUp(email: string, code: string) {
            await callApi('ConfirmSignUp', { Username: usernameOf(email), ConfirmationCode: code.trim() }).catch((error: unknown) => {
              // Already confirmed, or no such account: the same answer as a wrong code, which tells nothing.
              if (error instanceof AuthError && error.code === 'invalid-credentials') throw new AuthError('code-mismatch', error.message);
              throw error;
            });
          },
        }
      : {}),

    block() {
      if (store.getSnapshot().status === 'authenticated') endBlocked();
    },

    async signOut(signOutOptions) {
      // The cookie is cleared before the session leaves the screen: the intro must only show once the page is about
      // to leave for the managed login logout, or someone could sign in again on a page that is about to reload.
      if (handlerUrl) await callHandler('logout').catch(() => null);
      turn += 1;
      refreshToken = null;
      store.set(null);
      if (signOutOptions?.stayOnPage) return;
      const url = new URL('/logout', options.domain);
      url.searchParams.set('client_id', options.clientId);
      url.searchParams.set('logout_uri', options.logoutUri);
      navigate(url.toString());
    },
  };
}

/** E-mails are kept and compared in lower case, without spaces around (RN-IDF-SENHA-003). */
const usernameOf = (email: string): string => email.trim().toLowerCase();

function userFromIdToken(idToken: string) {
  const claims = decodeJwtPayload(idToken);
  const str = (key: string) => (typeof claims[key] === 'string' ? (claims[key] as string) : undefined);
  const name = str('name');
  const email = str('email');
  const pictureUrl = str('picture');
  // Cognito names an account created by a Google sign-in `Google_<id>`. Any other name is an account with a password,
  // which keeps its name when Google is linked to it (RF-IDF-SENHA-008).
  const username = str('cognito:username');
  const hasPassword = username !== undefined && !/^google_/i.test(username);
  const hasGoogle = hasPassword && linkedToGoogle(claims.identities);
  return {
    subject: str('sub') ?? 'unknown',
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(pictureUrl ? { pictureUrl } : {}),
    ...(hasPassword ? { hasPassword } : {}),
    ...(hasGoogle ? { hasGoogle } : {}),
  };
}

/** `identities` of the ID token: the external accounts linked to this one, as a list or as its JSON text. */
function linkedToGoogle(identities: unknown): boolean {
  try {
    const list: unknown = typeof identities === 'string' ? JSON.parse(identities) : identities;
    return Array.isArray(list) && list.some((identity: { providerName?: unknown } | null) => identity?.providerName === 'Google');
  } catch {
    return false;
  }
}

const subjectOf = (accessToken: string): string => accountOf(accessToken).subject ?? 'unknown';

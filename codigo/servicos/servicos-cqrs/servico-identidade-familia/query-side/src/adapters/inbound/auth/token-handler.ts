// Token handler of the web-app (PQ-062, DEC-300): keeps the Cognito refresh token in an HttpOnly cookie scoped to
// `/api/auth`, so a full page load (deep link, new tab, F5) restores the session without a new login
// (RF-IDF-AUTH-006, RNF-WEB-SEG-001). The browser never sees the refresh token of a Google login: the code exchange
// happens here. Access and ID tokens go back in the body and stay in memory in the browser.
//
// Routes (HTTP API, payload v2, no JWT authorizer: they authenticate by the cookie):
//   POST /api/auth/v1/token    { code, codeVerifier, redirectUri } -> exchanges the code, sets the cookie
//                              with `account`, a reauthentication: another account is refused and the session stays
//   POST /api/auth/v1/refresh  (cookie)                            -> new access/ID tokens
//                              401 clears the cookie (refused); 503 keeps it (Cognito could not answer now)
//   POST /api/auth/v1/logout   (cookie)                            -> revokes the refresh token, clears the cookie
//   POST /api/auth/v1/password { email, password }                 -> password sign-in (ADR-0071), sets the cookie
//   POST /api/auth/v1/session  { refreshToken }                    -> only where E2E test accounts exist (ADR-0066)
//
// CSRF: SameSite=Strict cookie, plus the `x-mfp-auth` header (not in the CORS allow list, so a cross-site page cannot
// send it) and, when the browser sends `Origin`, an exact match with the origin of one of the web-app callbacks.

export const COOKIE_NAME = 'mfp_rt';
export const COOKIE_PATH = '/api/auth';
export const CSRF_HEADER = 'x-mfp-auth';
/** Same as the refresh token validity of the app clients (identity-stack). */
const COOKIE_MAX_AGE_S = 30 * 24 * 3600;

export interface TokenSet {
  readonly accessToken: string;
  readonly idToken?: string;
  readonly refreshToken?: string;
  readonly expiresIn: number;
}

/** Cognito calls the handler needs (implemented with `fetch` in the Lambda entry, faked in tests). */
export interface CognitoTokens {
  exchangeCode(input: { code: string; codeVerifier: string; redirectUri: string }): Promise<TokenSet>;
  /** Throws an `Error` named after the Cognito exception, as `signInWithPassword` does; only a refusal ends the session. */
  refresh(refreshToken: string): Promise<TokenSet>;
  revoke(refreshToken: string): Promise<void>;
  /**
   * `InitiateAuth` USER_PASSWORD_AUTH with the web-app client (ADR-0071). Throws an `Error` named after the Cognito
   * exception (`NotAuthorizedException`, `UserNotConfirmedException`, `UserLambdaValidationException`...).
   */
  signInWithPassword(email: string, password: string): Promise<TokenSet>;
}

export interface TokenHandlerOptions {
  readonly cognito: CognitoTokens;
  /** Callback URLs the code exchange accepts (the web-app client's); their origins are the only accepted `Origin`. */
  readonly redirectUris: readonly string[];
  /** `/session` exists only where E2E test accounts exist; never in prod. */
  readonly allowSessionImport: boolean;
}

/** Subset of the API Gateway HTTP API v2 event the handler reads. */
export interface HttpEvent {
  readonly rawPath: string;
  readonly headers?: Readonly<Record<string, string | undefined>>;
  readonly cookies?: readonly string[];
  readonly body?: string;
  readonly isBase64Encoded?: boolean;
  readonly requestContext: { readonly http: { readonly method: string } };
}

export interface HttpResult {
  readonly statusCode: number;
  readonly headers: Record<string, string>;
  readonly cookies?: string[];
  readonly body: string;
}

const json = (statusCode: number, body: object, cookies?: string[]): HttpResult => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  ...(cookies ? { cookies } : {}),
  body: JSON.stringify(body),
});

const error = (statusCode: number, code: string, cookies?: string[]) => json(statusCode, { error: code }, cookies);

export const setCookie = (value: string): string =>
  `${COOKIE_NAME}=${value}; Path=${COOKIE_PATH}; Max-Age=${COOKIE_MAX_AGE_S}; HttpOnly; Secure; SameSite=Strict`;
export const clearCookie = (): string => `${COOKIE_NAME}=; Path=${COOKIE_PATH}; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export function readCookie(event: HttpEvent): string | null {
  const all = [...(event.cookies ?? []), ...(header(event, 'cookie')?.split(';') ?? [])];
  for (const raw of all) {
    const [name, ...rest] = raw.trim().split('=');
    if (name === COOKIE_NAME) {
      const value = rest.join('=');
      return value ? value : null;
    }
  }
  return null;
}

/** The token trigger refused a blocked account (RN-BKO-ACAO-003); Cognito wraps the trigger's message in its own error. */
const isBlocked = (failure: unknown): boolean => failure instanceof Error && /account is blocked/i.test(failure.message);
const blocked = () => error(403, 'account-blocked', [clearCookie()]);

const REFUSALS = new Set(['NotAuthorizedException', 'UserNotFoundException', 'PasswordResetRequiredException', 'UserNotConfirmedException', 'no-tokens']);
/**
 * Whether Cognito refused this refresh token, or only could not answer now: too many requests, an internal error, no
 * network (DIV-2784). The token trigger refuses on purpose with its own messages (a flag turned off, an e-mail not
 * invited any more); any other error of it is a failure, such as a database that did not answer.
 */
const isRefused = (failure: unknown): boolean =>
  failure instanceof Error &&
  (REFUSALS.has(failure.name) ||
    (failure.name === 'UserLambdaValidationException' && /(disabled in|not invited to) this environment/i.test(failure.message)));
/** The cookie stays: the same refresh token works once the failure passes. */
const unavailable = (failure: unknown) => {
  // Only the name: the message may carry data of the person.
  console.warn(JSON.stringify({ level: 'warn', msg: 'session not renewed now', error: failure instanceof Error ? failure.name : 'unknown' }));
  return error(503, 'temporarily-unavailable');
};

/**
 * RN-IDF-SENHA-008: a wrong password and an unknown e-mail answer the same. A correct password of an account still
 * waiting for its code says so (the screen offers the code, RF-IDF-SENHA-002). The pre authentication trigger refuses
 * every password sign-in while the flag is off (RN-IDF-SENHA-011).
 */
const passwordError = (failure: unknown): HttpResult => {
  const name = failure instanceof Error ? failure.name : '';
  const message = failure instanceof Error ? failure.message : '';
  if (name === 'UserNotConfirmedException') return error(403, 'not-confirmed');
  if (name === 'UserLambdaValidationException') return error(403, /disabled/i.test(message) ? 'password-sign-in-disabled' : 'forbidden');
  if (name === 'LimitExceededException' || name === 'TooManyRequestsException' || /attempts exceeded/i.test(message)) return error(429, 'too-many-attempts');
  if (name === 'NotAuthorizedException' || name === 'UserNotFoundException' || name === 'PasswordResetRequiredException' || name === 'no-tokens') {
    return error(401, 'incorrect-credentials');
  }
  return error(502, 'sign-in-failed');
};

function header(event: HttpEvent, name: string): string | undefined {
  const headers = event.headers ?? {};
  for (const [key, value] of Object.entries(headers)) if (key.toLowerCase() === name) return value;
  return undefined;
}

function parseBody(event: HttpEvent): Record<string, unknown> | null {
  if (!event.body) return {};
  try {
    const text = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Claims of a token that has just come from Cognito, so its signature needs no check here. */
function claimsOf(accessToken: string): Record<string, unknown> {
  try {
    return JSON.parse(Buffer.from(accessToken.split('.')[1] ?? '', 'base64url').toString('utf8')) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/**
 * DIV-2141: the reauthentication proves who is signed in. Another account would take over the session, and "Excluir
 * conta" would delete it. `sub` also counts: an old token may not carry `mfp:uid` yet.
 */
function isAccount(account: unknown, accessToken: string): boolean {
  const { userId, subject } = (account ?? {}) as { userId?: unknown; subject?: unknown };
  const claims = claimsOf(accessToken);
  return (typeof userId === 'string' && userId === claims['mfp:uid']) || (typeof subject === 'string' && subject === claims['sub']);
}

/** Body sent to the browser: never the refresh token. */
const publicTokens = (tokens: TokenSet) => ({
  accessToken: tokens.accessToken,
  ...(tokens.idToken ? { idToken: tokens.idToken } : {}),
  expiresIn: tokens.expiresIn,
});

export function createTokenHandler(options: TokenHandlerOptions) {
  const allowedOrigins = new Set(options.redirectUris.map((uri) => new URL(uri).origin));

  return async (event: HttpEvent): Promise<HttpResult> => {
    if (event.requestContext.http.method !== 'POST') return error(405, 'method-not-allowed');
    if (header(event, CSRF_HEADER) !== '1') return error(403, 'forbidden');
    const requestOrigin = header(event, 'origin');
    if (requestOrigin && !allowedOrigins.has(requestOrigin)) return error(403, 'forbidden');

    const action = event.rawPath.replace(/\/+$/, '').split('/').pop();
    switch (action) {
      case 'token': {
        const body = parseBody(event);
        const code = body?.['code'];
        const codeVerifier = body?.['codeVerifier'];
        const redirectUri = body?.['redirectUri'];
        if (typeof code !== 'string' || typeof codeVerifier !== 'string' || typeof redirectUri !== 'string' || !code || !codeVerifier) {
          return error(400, 'invalid-request');
        }
        if (!options.redirectUris.includes(redirectUri)) return error(400, 'invalid-request');
        let tokens: TokenSet;
        try {
          tokens = await options.cognito.exchangeCode({ code, codeVerifier, redirectUri });
        } catch (failure) {
          // In a reauthentication the blocked account may be another one, and the cookie is not of it (DIV-2143): the
          // refresh that follows tells whether the current account is blocked too.
          if (isBlocked(failure)) return body['account'] === undefined ? blocked() : error(403, 'account-blocked');
          return error(400, 'token-exchange-failed');
        }
        if (body?.['account'] !== undefined && !isAccount(body['account'], tokens.accessToken)) {
          if (tokens.refreshToken) await options.cognito.revoke(tokens.refreshToken).catch(() => undefined);
          return error(403, 'other-account');
        }
        return json(200, publicTokens(tokens), tokens.refreshToken ? [setCookie(tokens.refreshToken)] : undefined);
      }
      case 'refresh': {
        const refreshToken = readCookie(event);
        if (!refreshToken) return error(401, 'no-session');
        try {
          const tokens = await options.cognito.refresh(refreshToken);
          // Rotation (when enabled in the pool) returns a new refresh token: the cookie follows it.
          return json(200, publicTokens(tokens), tokens.refreshToken ? [setCookie(tokens.refreshToken)] : undefined);
        } catch (failure) {
          if (isBlocked(failure)) return blocked();
          return isRefused(failure) ? error(401, 'no-session', [clearCookie()]) : unavailable(failure);
        }
      }
      case 'logout': {
        const refreshToken = readCookie(event);
        if (refreshToken) await options.cognito.revoke(refreshToken).catch(() => undefined);
        return json(200, {}, [clearCookie()]);
      }
      case 'password': {
        // IDF-012 (cr01): the password sign-in of the web-app goes through here, like the Google code exchange, so the
        // refresh token lands in the HttpOnly cookie in every environment and the browser never sees it.
        const body = parseBody(event);
        const email = body?.['email'];
        const password = body?.['password'];
        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password || email.length > 254 || password.length > 256) {
          return error(400, 'invalid-request');
        }
        try {
          const tokens = await options.cognito.signInWithPassword(email.trim().toLowerCase(), password);
          return json(200, publicTokens(tokens), tokens.refreshToken ? [setCookie(tokens.refreshToken)] : undefined);
        } catch (failure) {
          return isBlocked(failure) ? blocked() : passwordError(failure);
        }
      }
      case 'session': {
        if (!options.allowSessionImport) return error(404, 'not-found');
        const body = parseBody(event);
        const refreshToken = body?.['refreshToken'];
        if (typeof refreshToken !== 'string' || !refreshToken) return error(400, 'invalid-request');
        try {
          // Proves the token is valid for this client before keeping it.
          const tokens = await options.cognito.refresh(refreshToken);
          return json(200, publicTokens(tokens), [setCookie(tokens.refreshToken ?? refreshToken)]);
        } catch (failure) {
          if (isBlocked(failure)) return blocked();
          return isRefused(failure) ? error(401, 'no-session') : unavailable(failure);
        }
      }
      default:
        return error(404, 'not-found');
    }
  };
}

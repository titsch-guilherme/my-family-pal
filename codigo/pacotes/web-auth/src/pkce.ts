// PKCE (RFC 7636) with WebCrypto; works in the browser and in Node 26.

export interface PkcePair {
  readonly verifier: string;
  readonly challenge: string;
  readonly method: 'S256';
}

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlDecodeToString(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const randomBytes = (length: number): Uint8Array => globalThis.crypto.getRandomValues(new Uint8Array(length));

/** `code_verifier` with 32 random bytes → 43 base64url characters (RFC 7636 requires 43–128). */
export function generateCodeVerifier(byteLength = 32): string {
  if (byteLength < 32 || byteLength > 96) throw new RangeError('byteLength must be between 32 and 96');
  return base64UrlEncode(randomBytes(byteLength));
}

/** `code_challenge = BASE64URL(SHA-256(verifier))`. */
export async function computeCodeChallenge(verifier: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64UrlEncode(new Uint8Array(digest));
}

export async function createPkcePair(): Promise<PkcePair> {
  const verifier = generateCodeVerifier();
  return { verifier, challenge: await computeCodeChallenge(verifier), method: 'S256' };
}

/** Opaque value for the `state` parameter (CSRF protection of the redirect). */
export const generateState = (): string => base64UrlEncode(randomBytes(16));

export interface AuthorizeUrlParams {
  /** E.g. `https://auth.dev.my-family-pal.com` (Cognito managed login domain). */
  readonly authority: string;
  readonly clientId: string;
  readonly redirectUri: string;
  readonly scopes: readonly string[];
  readonly state: string;
  readonly codeChallenge: string;
  /** Cognito: `Google` skips the chooser screen and goes straight to Google. */
  readonly identityProvider?: string;
  /**
   * OIDC `prompt`. `login`: the user signs in again even with a live session (reauthentication). With `select_account`,
   * which Cognito only hands to Google, Google also asks which account; alone it would not get past a live session of Cognito.
   */
  readonly prompt?: 'login' | 'login select_account';
  /** Fills in the username of the managed login (ignored with `identityProvider`). */
  readonly loginHint?: string;
  /** Opens the page that registers a passkey instead of the sign-in; without a live session, Cognito signs in first. */
  readonly addPasskey?: boolean;
}

export function buildAuthorizeUrl(params: AuthorizeUrlParams): string {
  const url = new URL(params.addPasskey ? '/passkeys/add' : '/oauth2/authorize', params.authority);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', params.clientId);
  url.searchParams.set('redirect_uri', params.redirectUri);
  url.searchParams.set('scope', params.scopes.join(' '));
  url.searchParams.set('state', params.state);
  url.searchParams.set('code_challenge', params.codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  if (params.identityProvider) url.searchParams.set('identity_provider', params.identityProvider);
  if (params.prompt) url.searchParams.set('prompt', params.prompt);
  if (params.loginHint) url.searchParams.set('login_hint', params.loginHint);
  return url.toString();
}

/** Reads the payload of a JWT **without validating** the signature; for display only (name/picture of the ID token). */
export function decodeJwtPayload(token: string): Record<string, unknown> {
  const part = token.split('.')[1];
  if (!part) throw new Error('JWT malformado');
  const payload: unknown = JSON.parse(base64UrlDecodeToString(part));
  if (typeof payload !== 'object' || payload === null) throw new Error('JWT malformado');
  return payload as Record<string, unknown>;
}

// Minimal RS256 JWT verification against a JWKS (local OIDC issuer). Node crypto only, no new dependency.
import { createPublicKey, verify, type webcrypto } from 'node:crypto';

type JsonWebKey = webcrypto.JsonWebKey;

export interface JwtClaims {
  readonly sub?: string;
  readonly iss?: string;
  readonly exp?: number;
  readonly nbf?: number;
  readonly [claim: string]: unknown;
}

export type JwtErrorCode = 'malformed' | 'unsupported-alg' | 'unknown-key' | 'bad-signature' | 'expired' | 'not-yet-valid';

export class JwtError extends Error {
  readonly code: JwtErrorCode;

  constructor(code: JwtErrorCode) {
    super(`invalid token: ${code}`);
    this.name = 'JwtError';
    this.code = code;
  }
}

interface Jwk extends JsonWebKey {
  readonly kid?: string;
}

export type JwksFetcher = () => Promise<readonly Jwk[]>;

const decodePart = (part: string): Record<string, unknown> => {
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as Record<string, unknown>;
  } catch {
    throw new JwtError('malformed');
  }
};

/** Verifier with a JWKS cache; a key id not in the cache forces one refetch (key rotation). */
export const createJwtVerifier = (fetchJwks: JwksFetcher, now: () => number = () => Date.now()) => {
  let keys: readonly Jwk[] = [];

  const findKey = async (kid: unknown): Promise<Jwk> => {
    const match = () => keys.find((key) => kid === undefined || key.kid === kid);
    let key = match();
    if (!key) {
      keys = await fetchJwks();
      key = match();
    }
    if (!key) throw new JwtError('unknown-key');
    return key;
  };

  return async (token: string): Promise<JwtClaims> => {
    const parts = token.split('.');
    if (parts.length !== 3) throw new JwtError('malformed');
    const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];
    const header = decodePart(headerPart);
    if (header.alg !== 'RS256') throw new JwtError('unsupported-alg');
    const key = await findKey(header.kid);
    const valid = verify(
      'RSA-SHA256',
      Buffer.from(`${headerPart}.${payloadPart}`),
      createPublicKey({ key: key as JsonWebKey, format: 'jwk' }),
      Buffer.from(signaturePart, 'base64url'),
    );
    if (!valid) throw new JwtError('bad-signature');
    const claims = decodePart(payloadPart) as JwtClaims;
    const seconds = now() / 1000;
    if (typeof claims.exp === 'number' && claims.exp < seconds) throw new JwtError('expired');
    if (typeof claims.nbf === 'number' && claims.nbf > seconds + 30) throw new JwtError('not-yet-valid');
    return claims;
  };
};

export const httpJwksFetcher =
  (url: string): JwksFetcher =>
  async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`JWKS ${url} answered ${response.status}`);
    return ((await response.json()) as { keys: Jwk[] }).keys;
  };

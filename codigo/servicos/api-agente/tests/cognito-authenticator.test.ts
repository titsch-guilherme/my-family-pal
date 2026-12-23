import { generateKeyPairSync, sign } from 'node:crypto';
import { FetchError, WaitPeriodNotYetEndedJwkError } from 'aws-jwt-verify/error';
import { describe, expect, it } from 'vitest';
import { CognitoAuthenticator, createCognitoVerifier } from '../src/adapters/outbound/auth/cognito-authenticator.ts';

const POOL = 'us-east-1_abcDEF123';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
const { n = '', e = '' } = publicKey.export({ format: 'jwk' });
const jwks = { keys: [{ kty: 'RSA' as const, n, e, kid: 'k1', alg: 'RS256' as const, use: 'sig' as const }] };

const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const token = (change: Record<string, unknown> = {}, key = privateKey): string => {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: `https://cognito-idp.us-east-1.amazonaws.com/${POOL}`,
    sub: 's',
    token_use: 'access',
    client_id: 'web',
    scope: 'openid mfp-agent/chat',
    iat: now,
    exp: now + 900,
    'mfp:uid': 'user-1',
    ...change,
  };
  const content = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64(claims)}`;
  return `${content}.${sign('RSA-SHA256', Buffer.from(content), key).toString('base64url')}`;
};

const authenticator = (requiredScope?: string) => {
  const verifier = createCognitoVerifier({ userPoolId: POOL, clientIds: ['web', 'android'], requiredScope });
  verifier.cacheJwks(jwks);
  return new CognitoAuthenticator(verifier);
};
const bearer = (value: string) => ({ authorization: `Bearer ${value}` });

describe('Cognito access token (defense in depth, ADR-0007)', () => {
  it('returns the internal id and the token to forward', async () => {
    const value = token();
    expect(await authenticator('mfp-agent/chat').authenticate(bearer(value))).toEqual({ userId: 'user-1', accessToken: value });
  });

  it.each([
    ['expired', { exp: 1 }],
    ['from another pool', { iss: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_other' }],
    ['an id token', { token_use: 'id' }],
    ['from an unknown client', { client_id: 'other' }],
    ['without the scope', { scope: 'openid' }],
    ['without the internal id', { 'mfp:uid': undefined }],
  ])('refuses a token %s', async (_name, change) => {
    await expect(authenticator('mfp-agent/chat').authenticate(bearer(token(change)))).rejects.toMatchObject({ status: 401 });
  });

  it('refuses a forged signature, a malformed token and a missing header', async () => {
    await expect(authenticator().authenticate(bearer(token({}, other.privateKey)))).rejects.toMatchObject({ status: 401 });
    await expect(authenticator().authenticate(bearer('abc'))).rejects.toMatchObject({ status: 401 });
    await expect(authenticator().authenticate({})).rejects.toMatchObject({ status: 401 });
  });

  it.each([
    ['cannot be fetched', new FetchError('https://keys', 'down')],
    ['are in the back-off after an unknown key', new WaitPeriodNotYetEndedJwkError('wait')],
  ])('answers 503, not 401, when the keys %s', async (_name, failure) => {
    const verifier = createCognitoVerifier({ userPoolId: POOL, clientIds: ['web'], requiredScope: undefined });
    verifier.verify = () => Promise.reject(failure);
    await expect(new CognitoAuthenticator(verifier).authenticate(bearer(token()))).rejects.toMatchObject({ status: 503 });
  });
});

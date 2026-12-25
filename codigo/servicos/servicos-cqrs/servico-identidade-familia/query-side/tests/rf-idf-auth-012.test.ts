import { describe, expect, it } from 'vitest';
import { COOKIE_NAME, createTokenHandler, type CognitoTokens } from '../src/adapters/inbound/auth/token-handler.ts';

// RF-IDF-AUTH-012: the token handler tells a blocked account from any other refusal of Cognito.
const ORIGIN = 'https://dev.my-family-pal.com';
const REDIRECT = `${ORIGIN}/app/auth/callback`;

function call(action: string, message: string, name = 'UserLambdaValidationException') {
  const refuse = async () => {
    throw Object.assign(new Error(message), { name });
  };
  const cognito: CognitoTokens = { exchangeCode: refuse, refresh: refuse, signInWithPassword: refuse, revoke: async () => undefined };
  return createTokenHandler({ cognito, redirectUris: [REDIRECT], allowSessionImport: true })({
    rawPath: `/api/auth/v1/${action}`,
    headers: { 'x-mfp-auth': '1', origin: ORIGIN },
    cookies: [`${COOKIE_NAME}=rt-1`],
    body: JSON.stringify({ code: 'c', codeVerifier: 'v', redirectUri: REDIRECT, email: 'a@example.com', password: 'certa', refreshToken: 'rt-1' }),
    requestContext: { http: { method: 'POST' } },
  });
}

describe('[RF-IDF-AUTH-012] Conta bloqueada no token handler', () => {
  it.each(['token', 'refresh', 'password', 'session'])('[RF-IDF-AUTH-012] C02 /%s answers 403 account-blocked and drops the cookie', async (action) => {
    const result = await call(action, 'PreTokenGeneration failed with error The account is blocked..');
    expect(result.statusCode).toBe(403);
    expect(JSON.parse(result.body)).toEqual({ error: 'account-blocked' });
    expect(result.cookies?.[0]).toContain('Max-Age=0');
  });

  it('[RF-IDF-AUTH-012] C07 any other refusal keeps its own answer', async () => {
    expect((await call('refresh', 'Refresh Token has been revoked', 'NotAuthorizedException')).statusCode).toBe(401);
    expect(JSON.parse((await call('password', 'Incorrect username or password.', 'NotAuthorizedException')).body)).toEqual({ error: 'incorrect-credentials' });
    expect((await call('token', 'Cognito /oauth2/token answered 400: {"error":"invalid_grant"}', 'Error')).statusCode).toBe(400);
  });
});

// Lambda entry of the web-app token handler (PQ-062, DEC-300). No AWS credentials needed: the code exchange uses the
// managed login token endpoint and the refresh/revoke use the public Cognito API of a client without secret.
import { createTokenHandler, type CognitoTokens, type TokenSet } from '../adapters/inbound/auth/token-handler.ts';

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
};

const domain = required('COGNITO_DOMAIN');
const clientId = required('COGNITO_CLIENT_ID');
const region = process.env.AWS_REGION ?? 'us-east-1';
const api = `https://cognito-idp.${region}.amazonaws.com/`;

const callApi = async (target: string, body: object): Promise<Record<string, unknown>> => {
  const response = await fetch(api, {
    method: 'POST',
    headers: { 'content-type': 'application/x-amz-json-1.1', 'x-amz-target': `AWSCognitoIdentityProviderService.${target}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    // The error body names the exception: `{ "__type": "NotAuthorizedException", "message": "..." }`.
    const failure = (await response.json().catch(() => ({}))) as { __type?: string; message?: string };
    throw Object.assign(new Error(failure.message ?? `Cognito ${target} answered ${response.status}`), {
      name: (failure.__type ?? 'CognitoError').split('#').pop() as string,
    });
  }
  return (await response.json()) as Record<string, unknown>;
};

const cognito: CognitoTokens = {
  async exchangeCode({ code, codeVerifier, redirectUri }) {
    const response = await fetch(new URL('/oauth2/token', domain), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', client_id: clientId, code, code_verifier: codeVerifier, redirect_uri: redirectUri }).toString(),
    });
    if (!response.ok) {
      // The body says why, e.g. a refusal of the token trigger; the handler tells a blocked account from it.
      throw new Error(`Cognito /oauth2/token answered ${response.status}: ${await response.text().catch(() => '')}`);
    }
    const out = (await response.json()) as { access_token: string; id_token?: string; refresh_token?: string; expires_in: number };
    return {
      accessToken: out.access_token,
      expiresIn: out.expires_in,
      ...(out.id_token ? { idToken: out.id_token } : {}),
      ...(out.refresh_token ? { refreshToken: out.refresh_token } : {}),
    };
  },
  // InitiateAuth REFRESH_TOKEN_AUTH accepts refresh tokens of the managed login and of the password sign-in alike.
  async refresh(refreshToken) {
    const out = await callApi('InitiateAuth', { AuthFlow: 'REFRESH_TOKEN_AUTH', ClientId: clientId, AuthParameters: { REFRESH_TOKEN: refreshToken } });
    const result = out['AuthenticationResult'] as { AccessToken?: string; IdToken?: string; RefreshToken?: string; ExpiresIn?: number } | undefined;
    // A challenge (none is configured) is not a session.
    if (!result?.AccessToken) throw Object.assign(new Error('no tokens'), { name: 'no-tokens' });
    const tokens: TokenSet = {
      accessToken: result.AccessToken,
      expiresIn: result.ExpiresIn ?? 3600,
      ...(result.IdToken ? { idToken: result.IdToken } : {}),
      ...(result.RefreshToken ? { refreshToken: result.RefreshToken } : {}),
    };
    return tokens;
  },
  async revoke(refreshToken) {
    await callApi('RevokeToken', { Token: refreshToken, ClientId: clientId });
  },
  async signInWithPassword(email, password) {
    const out = await callApi('InitiateAuth', { AuthFlow: 'USER_PASSWORD_AUTH', ClientId: clientId, AuthParameters: { USERNAME: email, PASSWORD: password } });
    const result = out['AuthenticationResult'] as { AccessToken?: string; IdToken?: string; RefreshToken?: string; ExpiresIn?: number } | undefined;
    // A challenge (none is configured) is not a session.
    if (!result?.AccessToken) throw Object.assign(new Error('no tokens'), { name: 'no-tokens' });
    return {
      accessToken: result.AccessToken,
      expiresIn: result.ExpiresIn ?? 3600,
      ...(result.IdToken ? { idToken: result.IdToken } : {}),
      ...(result.RefreshToken ? { refreshToken: result.RefreshToken } : {}),
    };
  },
};

export const handler = createTokenHandler({
  cognito,
  redirectUris: required('REDIRECT_URIS').split(',').map((uri) => uri.trim()).filter(Boolean),
  allowSessionImport: process.env.TEST_ACCOUNTS === 'enabled',
});

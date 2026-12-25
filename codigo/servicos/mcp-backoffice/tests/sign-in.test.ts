import { generateKeyPairSync, sign } from 'node:crypto';
import { FetchError } from 'aws-jwt-verify/error';
import { describe, expect, it } from 'vitest';
import { CognitoOperatorAuthenticator, createOperatorTokenVerifier } from '../src/adapters/outbound/auth/cognito-operator-authenticator.ts';
import { buildApp, mcpScope } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { config, connect, fetchInto, testApp } from './helpers.ts';

const MCP_SCOPE = mcpScope('http://localhost:4020/mcp');
const POOL = 'us-east-1_abcDEF123';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
const { n = '', e = '' } = publicKey.export({ format: 'jwk' });

const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const token = (change: Record<string, unknown> = {}, key = privateKey): string => {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: `https://cognito-idp.us-east-1.amazonaws.com/${POOL}`,
    sub: 'sub-bia',
    token_use: 'access',
    client_id: 'claude-code',
    aud: config.resourceUrl,
    scope: `openid ${MCP_SCOPE}`,
    iat: now,
    exp: now + 900,
    ...change,
  };
  const content = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64(claims)}`;
  return `${content}.${sign('RSA-SHA256', Buffer.from(content), key).toString('base64url')}`;
};

const authenticator = () => {
  const verifier = createOperatorTokenVerifier(POOL);
  verifier.cacheJwks({ keys: [{ kty: 'RSA', n, e, kid: 'k1', alg: 'RS256', use: 'sig' }] });
  return new CognitoOperatorAuthenticator({ userPoolId: POOL, clientIds: ['claude-code', 'claude-ai'], resource: config.resourceUrl, scope: MCP_SCOPE }, verifier);
};

const post = (authorization?: string) =>
  fetchInto(testApp({ authenticator: authenticator() }))(config.resourceUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(authorization ? { authorization } : {}) },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });

describe('sign-in of a client', () => {
  it('[RF-BKO-MCP-001] C01 publishes where to sign in, without a token', async () => {
    const response = await fetchInto(testApp())('http://localhost/.well-known/oauth-protected-resource/mcp');
    expect(await response.json()).toMatchObject({
      resource: config.resourceUrl,
      authorization_servers: ['https://cognito-idp.us-east-1.amazonaws.com/us-east-1_local'],
      scopes_supported: ['http://localhost:4020/mcp/use'],
    });
  });

  it('[RF-BKO-MCP-001] C01 takes the token of the operator', async () => {
    const value = token();
    expect(await authenticator().authenticate(`Bearer ${value}`)).toEqual({ id: 'sub-bia', clientId: 'claude-code', accessToken: value });
    expect((await post(`Bearer ${value}`)).status).toBe(200);
  });

  it('[RF-BKO-ACESSO-003] C01 gives each client a token of its own, for the same operator', async () => {
    const [code, web] = await Promise.all(['claude-code', 'claude-ai'].map((clientId) => authenticator().authenticate(`Bearer ${token({ client_id: clientId })}`)));
    expect(code).toMatchObject({ id: 'sub-bia', clientId: 'claude-code' });
    expect(web).toMatchObject({ id: 'sub-bia', clientId: 'claude-ai' });
    expect(web?.accessToken).not.toBe(code?.accessToken);
  });

  it('[RF-BKO-MCP-003] C01 lists the tools although the token has no groups', async () => {
    const client = await connect(testApp({ authenticator: authenticator() }), { operator: token() });
    expect((await client.listTools()).tools.map(({ name }) => name)).toEqual(expect.arrayContaining(['get_my_operator', 'block_user']));
  });

  it('[RF-BKO-MCP-001] C02 answers 401 with the address of the metadata', async () => {
    const response = await post();
    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toBe('Bearer resource_metadata="http://localhost:4020/.well-known/oauth-protected-resource/mcp", scope="http://localhost:4020/mcp/use"');
  });

  it('[RF-BKO-MCP-001] C03 refuses a client that is not registered', async () => {
    const authorization = `Bearer ${token({ client_id: 'someone-else' })}`;
    await expect(authenticator().authenticate(authorization)).rejects.toMatchObject({ code: 'client_not_allowed' });
    const response = await post(authorization);
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ code: 'client_not_allowed', detail: 'Cliente não autorizado para o backoffice' });
  });

  it.each([
    ['of the families’ pool', { iss: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_families' }, privateKey],
    ['issued to another server', { aud: 'https://other.example/mcp' }, privateKey],
    ['without an audience, as the panel’s', { aud: undefined }, privateKey],
    ['without the scope', { scope: 'openid' }, privateKey],
    ['with a longer scope that only looks like it', { scope: `${MCP_SCOPE}-read` }, privateKey],
    ['expired', { exp: 1 }, privateKey],
    ['of identity', { token_use: 'id' }, privateKey],
    ['with a forged signature', {}, other.privateKey],
  ])('[RF-BKO-MCP-001] C04 refuses a token %s', async (_name, change, key) => {
    const authorization = `Bearer ${token(change, key)}`;
    await expect(authenticator().authenticate(authorization)).rejects.toMatchObject({ code: 'unauthenticated' });
    const response = await post(authorization);
    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toContain('resource_metadata=');
  });

  it('answers 503, not 401, when the keys cannot be read', async () => {
    const verifier = createOperatorTokenVerifier(POOL);
    verifier.verify = () => Promise.reject(new FetchError('https://keys', 'down'));
    const own = new CognitoOperatorAuthenticator({ userPoolId: POOL, clientIds: [], resource: '', scope: '' }, verifier);
    await expect(own.authenticate(`Bearer ${token()}`)).rejects.toMatchObject({ status: 503 });
  });
});

describe('configuration', () => {
  const vars = { SERVICE_ENV: 'dev', RESOURCE_URL: 'https://admin.example/mcp', API_BASE_URL: 'https://api.example', DASHBOARD_URL: 'https://admin.example', USER_POOL_ID: POOL, MCP_CLIENT_IDS: 'a, b' };

  it('needs every address and client outside local/test, over https', () => {
    expect(loadConfig(vars)).toMatchObject({ env: 'dev', clientIds: ['a', 'b'] });
    for (const name of ['RESOURCE_URL', 'API_BASE_URL', 'DASHBOARD_URL', 'USER_POOL_ID', 'MCP_CLIENT_IDS']) expect(() => loadConfig({ ...vars, [name]: undefined })).toThrow(name);
    expect(() => loadConfig({ ...vars, API_BASE_URL: 'http://api.example' })).toThrow('https');
    expect(() => loadConfig({ ...vars, MCP_CLIENT_IDS: ' , ' })).toThrow('MCP_CLIENT_IDS');
  });

  it('never takes a local token in an AWS environment (ADR-0067)', async () => {
    const app = buildApp({ ...loadConfig(vars), logLevel: 'silent' });
    const response = await fetchInto(app)('https://admin.example/mcp', { method: 'POST', headers: { authorization: 'Bearer rafa' } });
    expect(response.status).toBe(401);
  });
});

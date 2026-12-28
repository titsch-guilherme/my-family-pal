import { generateKeyPairSync, sign } from 'node:crypto';
import { FetchError } from 'aws-jwt-verify/error';
import { describe, expect, it } from 'vitest';
import { CognitoMemberAuthenticator, createMemberTokenVerifier } from '../src/adapters/outbound/auth/cognito-member-authenticator.ts';
import { mcpScope } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalParts } from '../src/main/local.ts';
import { call, config, connect, fetchInto, makeWorld } from './helpers.ts';

const SCOPE = mcpScope(config.resourceUrl);
const POOL = 'us-east-1_families';
const CLAUDE = 'https://claude.ai/oauth/mcp-oauth-client-metadata';
const SIGNED_IN = 1_798_470_000;
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
const { n = '', e = '' } = publicKey.export({ format: 'jwk' });

const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const token = (change: Record<string, unknown> = {}, key = privateKey): string => {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: `https://cognito-idp.us-east-1.amazonaws.com/${POOL}`,
    sub: 'guilherme',
    token_use: 'access',
    client_id: CLAUDE,
    aud: config.resourceUrl,
    scope: `openid ${SCOPE}`,
    origin_jti: 'connection-1',
    auth_time: SIGNED_IN,
    username: 'google_123',
    iat: now,
    exp: now + 900,
    ...change,
  };
  const content = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64(claims)}`;
  return `${content}.${sign('RSA-SHA256', Buffer.from(content), key).toString('base64url')}`;
};

const authenticator = () => {
  const verifier = createMemberTokenVerifier(POOL);
  verifier.cacheJwks({ keys: [{ kty: 'RSA', n, e, kid: 'k1', alg: 'RS256', use: 'sig' }] });
  return new CognitoMemberAuthenticator({ userPoolId: POOL, clients: config.clients, resource: config.resourceUrl, scope: SCOPE }, verifier);
};
const world = () => makeWorld({}, { authenticator: authenticator() });

const post = (authorization?: string, headers: Record<string, string> = {}) =>
  fetchInto(world().app)(config.resourceUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(authorization ? { authorization } : {}), ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });

describe('sign-in of a client', () => {
  it('[RF-IA-MCP-002] C01 Conectar: publishes where to sign in, and then acts as the person', async () => {
    const response = await fetchInto(world().app)('http://localhost/.well-known/oauth-protected-resource/mcp');
    expect(await response.json()).toMatchObject({ resource: config.resourceUrl, authorization_servers: ['https://cognito-idp.us-east-1.amazonaws.com/us-east-1_local'], scopes_supported: [SCOPE] });
    expect(await call(await connect(world(), token()), 'get_current_user_context')).toMatchObject({ kind: 'result', data: { displayName: 'Guilherme' } });
  });

  it('knows the person, the client and the connection, and nothing else of the token (DEC-2450)', async () => {
    expect(await authenticator().authenticate(`Bearer ${token()}`)).toEqual({ personId: 'guilherme', clientId: CLAUDE, clientName: 'Claude', clientSite: 'claude.ai', connectionId: 'connection-1', signedInAt: new Date(SIGNED_IN * 1_000) });
  });

  it('[RF-IA-MCP-002] C04 Sem login: 401 with the address of the metadata', async () => {
    const response = await post();
    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toBe(`Bearer resource_metadata="http://localhost:4030/.well-known/oauth-protected-resource/mcp", scope="${SCOPE}"`);
  });

  it('[RF-IA-MCP-002] C05 Cliente fora da lista', async () => {
    for (const client_id of ['https://claude.ai/oauth/other', 'app-client-of-the-web', 'constructor']) {
      const authorization = `Bearer ${token({ client_id })}`;
      await expect(authenticator().authenticate(authorization)).rejects.toMatchObject({ code: 'client_not_allowed', status: 401 });
      expect((await post(authorization)).status).toBe(401);
    }
  });

  it.each([
    ['of the operators’ pool', { iss: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_backoffice' }, privateKey],
    ['of the app, without an audience', { aud: undefined }, privateKey],
    ['issued to another server', { aud: 'https://admin.my-family-pal.com/mcp' }, privateKey],
    ['without the scope', { scope: 'openid' }, privateKey],
    ['with a longer scope that only looks like it', { scope: `${SCOPE}-read` }, privateKey],
    ['expired', { exp: 1 }, privateKey],
    ['of identity', { token_use: 'id' }, privateKey],
    ['that nobody could disconnect', { origin_jti: undefined }, privateKey],
    ['without the time of the login', { auth_time: undefined }, privateKey],
    ['with a forged signature', {}, other.privateKey],
  ])('[RF-IA-MCP-002] C06 Token de outro lugar: refuses one %s', async (_name, change, key) => {
    const authorization = `Bearer ${token(change, key)}`;
    await expect(authenticator().authenticate(authorization)).rejects.toMatchObject({ code: 'unauthenticated' });
    const response = await post(authorization);
    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toContain('resource_metadata=');
  });

  it('answers 503, not 401, when the keys cannot be read', async () => {
    const verifier = createMemberTokenVerifier(POOL);
    verifier.verify = () => Promise.reject(new FetchError('https://keys', 'down'));
    const own = new CognitoMemberAuthenticator({ userPoolId: POOL, clients: {}, resource: '', scope: '' }, verifier);
    await expect(own.authenticate(`Bearer ${token()}`)).rejects.toMatchObject({ status: 503 });
  });

  it('logs neither the token, the `username` nor a `code` that comes back to this address (DEC-2450)', async () => {
    const lines: string[] = [];
    const { app } = makeWorld({}, { authenticator: authenticator(), logStream: { write: (line) => lines.push(line) } });
    const good = token();
    for (const authorization of [`Bearer ${good}`, `Bearer ${token({ exp: 1 })}`, undefined]) {
      await app.inject({ method: 'GET', url: '/mcp?code=secret-code&state=secret-state', headers: authorization ? { authorization } : {} });
    }
    const log = lines.join('');
    expect(log).toContain('actor_hash');
    for (const secret of ['google_123', 'secret-code', 'secret-state', '"guilherme"', good.split('.')[1] as string]) expect(log).not.toContain(secret);
  });

  it('refuses the page of another site', async () => {
    expect((await post(`Bearer ${token()}`, { origin: 'https://evil.example' })).status).toBe(403);
  });
});

describe('configuration', () => {
  const vars = { SERVICE_ENV: 'dev', RESOURCE_URL: 'https://dev.example/mcp', API_BASE_URL: 'https://dev.example', USER_POOL_ID: POOL, MCP_CLIENTS: JSON.stringify({ [CLAUDE]: { name: 'Claude', site: 'claude.ai' } }) };

  it('needs every address and the clients outside local/test, over https', () => {
    expect(loadConfig(vars)).toMatchObject({ env: 'dev', clients: { [CLAUDE]: { name: 'Claude', site: 'claude.ai' } } });
    for (const name of ['RESOURCE_URL', 'API_BASE_URL', 'USER_POOL_ID', 'MCP_CLIENTS']) expect(() => loadConfig({ ...vars, [name]: undefined })).toThrow(name);
    expect(() => loadConfig({ ...vars, API_BASE_URL: 'http://dev.example' })).toThrow('https');
    for (const clients of ['{}', '{"a":""}', '{"a":1}', '{"a":null}', '{"a":{"name":"A"}}', '{"a":{"name":"","site":"a.com"}}']) expect(() => loadConfig({ ...vars, MCP_CLIENTS: clients })).toThrow('MCP_CLIENTS');
  });

  it('never gives the access of a local run in an AWS environment (ADR-0067)', () => {
    expect(() => createLocalParts(loadConfig(vars))).toThrow('local/test');
  });
});

describe('test client (RF-IA-MCP-009)', () => {
  const vars = { SERVICE_ENV: 'dev', RESOURCE_URL: config.resourceUrl.replace('http:', 'https:'), API_BASE_URL: 'https://api.test', USER_POOL_ID: POOL, MCP_CLIENTS: JSON.stringify({ [CLAUDE]: { name: 'Claude', site: 'claude.ai' } }), TEST_CLIENT_ID: 'e2e-client' };

  it('[RF-IA-MCP-009] C03 Pessoa de verdade não entra pelo cliente de teste: the check of the access is told that only a test account may', async () => {
    const { clients, testClientId } = loadConfig(vars);
    const verifier = createMemberTokenVerifier(POOL);
    verifier.cacheJwks({ keys: [{ kty: 'RSA', n, e, kid: 'k1', alg: 'RS256', use: 'sig' }] });
    const own = new CognitoMemberAuthenticator({ userPoolId: POOL, clients, testClientId, resource: config.resourceUrl, scope: SCOPE }, verifier);
    expect(await own.authenticate(`Bearer ${token({ client_id: 'e2e-client' })}`)).toMatchObject({ clientName: 'E2E', testAccountsOnly: true });
    expect(await own.authenticate(`Bearer ${token()}`)).not.toHaveProperty('testAccountsOnly');
    // What the check answers for a real account: no access.
    const refused = makeWorld({}, { authenticator: own, access: { check: async ({ testAccountsOnly }) => (testAccountsOnly ? { state: 'not_granted' } : { state: 'granted', familyId: 'f1' }) } });
    expect(await call(await connect(refused, token({ client_id: 'e2e-client' })), 'get_current_user_context')).toMatchObject({ code: 'access_not_granted' });
  });

  it('[RF-IA-MCP-009] C04 Prod não tem a entrada de teste', () => {
    expect(() => loadConfig({ ...vars, SERVICE_ENV: 'prod' })).toThrow('RF-IA-MCP-009');
    expect(loadConfig({ ...vars, TEST_CLIENT_ID: undefined }).clients).toEqual({ [CLAUDE]: { name: 'Claude', site: 'claude.ai' } });
  });
});

import { generateKeyPairSync, sign } from 'node:crypto';
import { InvalidParameterException, ResourceNotFoundException } from '@aws-sdk/client-cognito-identity-provider';
import { FetchError } from 'aws-jwt-verify/error';
import { describe, expect, it } from 'vitest';
import { CognitoMemberAuthenticator, createMemberTokenVerifier } from '../src/adapters/outbound/auth/cognito-member-authenticator.ts';
import { CognitoAiClients } from '../src/adapters/outbound/auth/cognito-ai-clients.ts';
import { aiClientOf, type AiClient } from '../src/domain/ai-client.ts';
import { mcpScope } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalParts } from '../src/main/local.ts';
import type { AiClients } from '../src/ports/ai-clients.ts';
import { call, config, connect, fetchInto, makeWorld } from './helpers.ts';

const SCOPE = mcpScope(config.resourceUrl);
const POOL = 'us-east-1_families';
const CLAUDE = 'dcr_1example23456789';
const REGISTERED: Readonly<Record<string, AiClient>> = { [CLAUDE]: { name: 'Claude', site: 'claude.ai' }, dcr_local: { name: 'My tool' }, 'e2e-client': { name: 'mcp-e2e' } };
const clients: AiClients = { find: async (clientId) => (Object.hasOwn(REGISTERED, clientId) ? REGISTERED[clientId] : undefined) };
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
  return new CognitoMemberAuthenticator({ userPoolId: POOL, resource: config.resourceUrl, scope: SCOPE }, clients, verifier);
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

  it('[RF-IA-MCP-002] C05 Qualquer cliente de IA: one that registered itself acts as the person, and one that did not does not', async () => {
    expect(await call(await connect(world(), token({ client_id: 'dcr_local' })), 'get_current_user_context')).toMatchObject({ kind: 'result', data: { displayName: 'Guilherme' } });
    // An app on the device of the person has no site.
    expect(await authenticator().authenticate(`Bearer ${token({ client_id: 'dcr_local' })}`)).toEqual({ personId: 'guilherme', clientId: 'dcr_local', clientName: 'My tool', connectionId: 'connection-1', signedInAt: new Date(SIGNED_IN * 1_000) });
    for (const client_id of ['dcr_deleted', 'https://claude.ai/oauth/mcp-oauth-client-metadata', 'constructor']) {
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
    const own = new CognitoMemberAuthenticator({ userPoolId: POOL, resource: '', scope: '' }, clients, verifier);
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
  const vars = { SERVICE_ENV: 'dev', RESOURCE_URL: 'https://dev.example/mcp', API_BASE_URL: 'https://dev.example', USER_POOL_ID: POOL };

  it('needs every address outside local/test, over https', () => {
    expect(loadConfig(vars)).toMatchObject({ env: 'dev', userPoolId: POOL });
    for (const name of ['RESOURCE_URL', 'API_BASE_URL', 'USER_POOL_ID']) expect(() => loadConfig({ ...vars, [name]: undefined })).toThrow(name);
    expect(() => loadConfig({ ...vars, API_BASE_URL: 'http://dev.example' })).toThrow('https');
  });

  it('never gives the access of a local run in an AWS environment (ADR-0067)', () => {
    expect(() => createLocalParts(loadConfig(vars))).toThrow('local/test');
  });
});

describe('test client (RF-IA-MCP-009)', () => {
  const vars = { SERVICE_ENV: 'dev', RESOURCE_URL: config.resourceUrl.replace('http:', 'https:'), API_BASE_URL: 'https://api.test', USER_POOL_ID: POOL, TEST_CLIENT_ID: 'e2e-client' };

  it('[RF-IA-MCP-009] C03 Pessoa de verdade não entra pelo cliente de teste: the check of the access is told that only a test account may', async () => {
    const { testClientId } = loadConfig(vars);
    const verifier = createMemberTokenVerifier(POOL);
    verifier.cacheJwks({ keys: [{ kty: 'RSA', n, e, kid: 'k1', alg: 'RS256', use: 'sig' }] });
    const own = new CognitoMemberAuthenticator({ userPoolId: POOL, testClientId, resource: config.resourceUrl, scope: SCOPE }, clients, verifier);
    expect(await own.authenticate(`Bearer ${token({ client_id: 'e2e-client' })}`)).toMatchObject({ clientName: 'mcp-e2e', testAccountsOnly: true });
    expect(await own.authenticate(`Bearer ${token()}`)).not.toHaveProperty('testAccountsOnly');
    // What the check answers for a real account: no access.
    const refused = makeWorld({}, { authenticator: own, access: { check: async ({ testAccountsOnly }) => (testAccountsOnly ? { state: 'not_granted' } : { state: 'granted', familyId: 'f1' }) } });
    expect(await call(await connect(refused, token({ client_id: 'e2e-client' })), 'get_current_user_context')).toMatchObject({ code: 'access_not_granted' });
  });

  it('[RF-IA-MCP-009] C04 Prod não tem a entrada de teste', () => {
    expect(() => loadConfig({ ...vars, SERVICE_ENV: 'prod' })).toThrow('RF-IA-MCP-009');
    expect(loadConfig({ ...vars, TEST_CLIENT_ID: undefined }).testClientId).toBeUndefined();
  });
});

describe('what the person reads of a client (RF-IA-MCP-010)', () => {
  it('[RF-IA-MCP-010] C01 Primeira conexão sem atrito: the name it gave itself, and every site its login may go back to', () => {
    expect(aiClientOf('Claude', ['https://claude.ai/api/mcp/auth_callback', 'https://claude.com/api/mcp/auth_callback'])).toEqual({ name: 'Claude', site: 'claude.ai, claude.com' });
    // One that takes the name of another cannot hide where it is.
    expect(aiClientOf('Claude', ['https://claude.ai/callback', 'https://evil.example/callback'])).toEqual({ name: 'Claude', site: 'claude.ai, evil.example' });
    expect(aiClientOf('Editor', ['http://127.0.0.1/callback', 'https://editor.example/redirect'])).toEqual({ name: 'Editor', site: 'editor.example' });
    for (const own of ['http://localhost:4180/callback', 'http://127.0.0.1/callback', 'http://[::1]/callback', 'cursor://auth/callback']) expect(aiClientOf('Tool', [own])).toEqual({ name: 'Tool' });
  });
  it('cleans the name, and shows the site when there is none', () => {
    expect(aiClientOf('  Cla\u202Eude\n\u200B AI ', ['http://localhost/'])?.name).toBe('Cla ude AI');
    expect(aiClientOf('x'.repeat(200), ['http://localhost/'])?.name).toHaveLength(60);
    expect(aiClientOf('\u200B', ['https://a.example/'])).toEqual({ name: 'a.example', site: 'a.example' });
    expect(aiClientOf(undefined, ['http://localhost/'])).toEqual({ name: 'MCP' });
    // The contracts take a name of up to 60, and a site of up to 253.
    expect(aiClientOf('', Array.from({ length: 5 }, (_, at) => `https://a-long-site-name-${at}.example/callback`))?.name).toHaveLength(60);
  });
  it('takes no client that the person could not tell apart: by number, with too many sites or with none', () => {
    for (const callbacks of [[], ['https://203.0.113.9/callback'], ['https://[2001:db8::1]/callback'], Array.from({ length: 20 }, (_, at) => `https://site-number-${at}.example/callback`)]) expect(aiClientOf('X', callbacks)).toBeUndefined();
  });

  it('asks Cognito once in a while, and does not make the person sign in again when it is down', async () => {
    let now = 0;
    let answer = (): Promise<unknown> => Promise.resolve({ UserPoolClient: { ClientName: 'Claude', CallbackURLs: ['https://claude.ai/callback'] } });
    const asked: unknown[] = [];
    const used: string[] = [];
    const found = new CognitoAiClients({ send: ((command: { readonly input: unknown }) => (asked.push(command.input), answer())) as never }, POOL, { mark: async (clientId, at) => void used.push(`${clientId} ${at.getTime()}`) }, () => now);
    for (let times = 0; times < 3; times += 1) expect(await found.find(CLAUDE)).toEqual({ name: 'Claude', site: 'claude.ai' });
    expect(asked).toEqual([{ UserPoolId: POOL, ClientId: CLAUDE }]);
    // What keeps the client in the pool (ADR-0093).
    expect(used).toEqual([`${CLAUDE} 0`]);
    now = 11 * 60_000;
    answer = () => Promise.reject(new ResourceNotFoundException({ message: 'gone', $metadata: {} }));
    expect(await found.find(CLAUDE)).toBeUndefined();
    // A token of before ADR-0093, whose client was an address: signing in again is what helps.
    answer = () => Promise.reject(new InvalidParameterException({ message: 'clientId', $metadata: {} }));
    expect(await found.find('https://claude.ai/oauth/mcp-oauth-client-metadata')).toBeUndefined();
    answer = () => Promise.reject(new Error('timeout'));
    await expect(found.find(CLAUDE)).rejects.toMatchObject({ code: 'auth-unavailable', status: 503 });
  });
});

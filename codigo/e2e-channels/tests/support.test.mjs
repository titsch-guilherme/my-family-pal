// Unit tests of the E2E support code. They touch no network: the journeys themselves only run against dev.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadMemberMcpEnv } from '@mfp/e2e-web/support/env.mjs';
import { setMcpAccess } from '@mfp/e2e-web/support/test-accounts.mjs';
import { typeSecret } from '@mfp/e2e-web/support/secret.mjs';
import { claimsOf } from '../support/mcp.mjs';
import { signedIn } from '../support/member.mjs';

const KEY = 'k'.repeat(48);

test('the environment has the server, the test client and the key, and refuses prod and what is missing', () => {
  const env = loadMemberMcpEnv({ MFP_E2E_TEST_KEY: KEY, MFP_E2E_MEMBER_MCP_CLIENT_ID: 'abc' }, '/nonexistent/.env');
  assert.equal(env.mcpUrl, 'https://dev.my-family-pal.com/mcp');
  assert.equal(env.mcpClientId, 'abc');
  assert.throws(() => loadMemberMcpEnv({ MFP_E2E_TEST_KEY: KEY }, '/nonexistent/.env'), /MFP_E2E_MEMBER_MCP_CLIENT_ID is missing/);
  assert.throws(() => loadMemberMcpEnv({ MFP_E2E_MEMBER_MCP_CLIENT_ID: 'abc', MFP_E2E_BASE_URL: 'https://my-family-pal.com' }, '/nonexistent/.env'), /never runs against prod/);
});

test('the access is asked for by the test key, for one account', async () => {
  const calls = [];
  const env = { baseUrl: 'https://dev.example.test', testKey: KEY };
  await setMcpAccess(env, 'e2e-1@e2e.example.test', true, async (url, { headers, body }) => (calls.push({ url, key: headers['x-mfp-test-key'], body: JSON.parse(body) }), Response.json({ result: { granted: true } })));
  assert.deepEqual(calls, [{ url: 'https://dev.example.test/api/family/v1/commands/SetTestAccountMcpAccess', key: KEY, body: { email: 'e2e-1@e2e.example.test', granted: true } }]);
});

test('a person of the journey sends commands with a new key each, waits for the reads and never tells a secret in an error', async () => {
  const account = { email: 'e2e-1@e2e.example.test', password: 'the-password-of-the-run' };
  const keys = [];
  let reads = 0;
  const api = async (url, { headers, body } = {}) => {
    if (url.endsWith('/api/auth/v1/password')) return Response.json({ accessToken: 'the-token', sent: body });
    assert.equal(headers.authorization, 'Bearer the-token');
    if (url.includes('/commands/')) keys.push(headers['idempotency-key']);
    if (url.includes('/commands/Refused')) return Response.json({ code: 'last-admin', detail: 'secret' }, { status: 409 });
    if (url.includes('/queries/')) return (reads += 1) === 1 ? Response.json({ code: 'projection-behind' }, { status: 409 }) : Response.json({ ready: reads > 2 });
    return Response.json({ aggregateId: 'a1' });
  };
  const member = await signedIn({ baseUrl: 'https://dev.example.test' }, account, api);
  await member.command('family', 'CreateFamily', { name: 'x' });
  await assert.rejects(member.command('family', 'Refused'), { message: 'Refused answered 409 (last-admin).' });
  assert.equal(new Set(keys).size, 2);
  assert.deepEqual(await member.query('family', 'GetFamily', {}, ({ ready }) => ready), { ready: true });
  await assert.rejects(signedIn({ baseUrl: 'https://dev.example.test' }, account, async () => new Response(null, { status: 401 })), (error) => !error.message.includes(account.password));
});

test('a page that does not take the password fails without telling it', async () => {
  const field = { fill: async (value) => Promise.reject(new Error(`locator.fill: Timeout. fill("${value}")`)) };
  await assert.rejects(typeSecret(field, 'the-password-of-the-run'), { message: 'The page did not take the password.' });
});

test('the claims of a token are read as they are', () => {
  assert.deepEqual(claimsOf(`h.${Buffer.from('{"sub":"é"}').toString('base64url')}.s`), { sub: 'é' });
});

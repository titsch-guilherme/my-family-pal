// The grant of another AI to a test account, with a simulated `http` of Maestro. node --test scripts/acesso-de-outra-ia.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('./acesso-de-outra-ia.js', import.meta.url), 'utf8');
const EMAIL = 'e2e-abcdefghij@e2e.my-family-pal.test';

function run(env = {}, status = 200) {
  const calls = [];
  const http = {
    post: (url, request) => {
      calls.push({ url, headers: { ...request.headers }, body: JSON.parse(request.body) });
      return { status, body: '{}' };
    },
  };
  try {
    vm.runInNewContext(SOURCE, { http, EMAIL, LIBERAR: 'sim', MFP_E2E_TEST_KEY: 'key-secret', ...env });
    return { calls };
  } catch (failure) {
    return { calls, error: failure.message };
  }
}

test('grants and takes the access back, with the key in the header', () => {
  const granted = run();
  assert.equal(granted.error, undefined);
  assert.deepEqual(granted.calls, [
    {
      url: 'https://dev.my-family-pal.com/api/family/v1/commands/SetTestAccountMcpAccess',
      headers: { 'content-type': 'application/json', 'x-mfp-test-key': 'key-secret' },
      body: { email: EMAIL, granted: true },
    },
  ]);
  assert.equal(run({ LIBERAR: 'nao' }).calls[0].body.granted, false);
});

test('fails before any call in prod, without the key or with another value', () => {
  for (const [env, message] of [
    [{ MFP_E2E_BASE_URL: 'https://my-family-pal.com/' }, /prod/],
    [{ MFP_E2E_TEST_KEY: '' }, /MFP_E2E_TEST_KEY ausente/],
    [{ LIBERAR: 'true' }, /LIBERAR/],
  ]) {
    const { calls, error } = run(env);
    assert.match(error, message);
    assert.equal(calls.length, 0);
  }
});

test('a refusal says only the status', () => {
  const { error } = run({}, 403);
  assert.equal(error, 'SetTestAccountMcpAccess respondeu 403.');
});

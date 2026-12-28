// The invite acceptance through the public API, with a simulated `http` of Maestro. node --test scripts/aceitar-convite.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('./aceitar-convite.js', import.meta.url), 'utf8');
const LEGAL = JSON.parse(readFileSync(new URL('../../contratos/legal/legal-versions.json', import.meta.url), 'utf8'));
const LINK = 'https://dev.my-family-pal.com/invite/abcdefghijklmnopqrstuv_-1';

/** Runs the script; `answers` overrides the queue of statuses of an operation. The clock jumps, so no wait is real. */
function run({ answers = {}, families = [true], env = {} } = {}) {
  const calls = [];
  const reply = (url, request) => {
    const name = url.split('/').pop();
    calls.push({ url, name, headers: request.headers, body: request.body && JSON.parse(request.body) });
    if (name === 'GetMyContext') {
      const family = families.length > 1 ? families.shift() : families[0];
      return { status: 200, body: JSON.stringify({ family: family ? { familyId: 'f' } : null }) };
    }
    const status = answers[name]?.shift() ?? 200;
    return { status, body: JSON.stringify({ accessToken: 'token-secret' }) };
  };
  let now = 0;
  const context = {
    http: { post: reply, get: reply },
    json: JSON.parse,
    Date: { now: () => (now += 500) },
    output: {},
    EMAIL: 'e2e-abcdefghij@e2e.my-family-pal.test',
    SENHA: 'password-secret',
    LINK,
    ...env,
  };
  let error;
  try {
    vm.runInNewContext(SOURCE, context);
  } catch (failure) {
    error = failure.message;
  }
  return { calls, error, names: calls.map((c) => c.name) };
}

test('signs in, accepts the terms in force and the invite, and waits for the family', () => {
  const { calls, error, names } = run({ families: [false, false, true] });
  assert.equal(error, undefined);
  assert.deepEqual(names, ['password', 'RegisterUserAccount', 'AcceptInvite', 'GetMyContext', 'GetMyContext', 'GetMyContext']);
  assert.deepEqual(calls[1].body, { termsVersion: LEGAL.acceptanceVersion });
  assert.deepEqual(calls[2].body, { inviteToken: 'abcdefghijklmnopqrstuv_-1' });
  assert.match(calls[2].headers['idempotency-key'], /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(calls[1].headers['idempotency-key'], calls[2].headers['idempotency-key']);
});

test('repeats a throttled command with the same key and stops at a refusal', () => {
  const throttled = run({ answers: { AcceptInvite: [429, 503, 200] } });
  assert.equal(throttled.error, undefined);
  const keys = throttled.calls.filter((c) => c.name === 'AcceptInvite').map((c) => c.headers['idempotency-key']);
  assert.equal(keys.length, 3);
  assert.equal(new Set(keys).size, 1);
  const refused = run({ answers: { AcceptInvite: [409] } });
  assert.equal(refused.error, 'AcceptInvite respondeu 409.');
  assert.equal(refused.names.filter((n) => n === 'AcceptInvite').length, 1);
});

test('fails with a clear message, without the password, the token or the invite', () => {
  for (const [options, message] of [
    [{ answers: { password: [401] } }, /Entrar com a conta de teste respondeu 401/],
    [{ families: [false] }, /não a mostrou na família/],
    [{ env: { LINK: 'https://dev.my-family-pal.com/app/' } }, /não é um link de convite/],
    [{ env: { MFP_E2E_BASE_URL: 'https://my-family-pal.com' } }, /nunca roda contra prod/],
  ]) {
    const { error } = run(options);
    assert.match(error, message);
    assert.doesNotMatch(error, /secret|abcdefghij/);
  }
});

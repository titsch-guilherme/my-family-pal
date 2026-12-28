// The session on another device, with a simulated `http` of Maestro. node --test scripts/sessao-em-outro-aparelho.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('./sessao-em-outro-aparelho.js', import.meta.url), 'utf8');

/** Runs one step; `answers` is the queue of the responses. */
function run(step, answers, { output = {}, env = {} } = {}) {
  const calls = [];
  const http = {
    post: (url, request) => {
      calls.push({ url, headers: request.headers });
      return { body: '{}', headers: {}, ...answers.shift() };
    },
  };
  const context = { http, output, PASSO: step, EMAIL: 'e2e-abcdefghij@e2e.my-family-pal.test', SENHA: 'password-secret', ...env };
  let error;
  try {
    vm.runInNewContext(SOURCE, context);
  } catch (failure) {
    error = failure.message;
  }
  return { calls, error, output };
}
const cookie = (value) => ({ 'set-cookie': `mfp_rt=${value}; Path=/api/auth; HttpOnly; Secure` });

test('opens the session and keeps the cookie of the renewal', () => {
  const { calls, error, output } = run('abrir', [{ status: 200, headers: cookie('one') }, { status: 200, headers: cookie('two') }]);
  assert.equal(error, undefined);
  assert.deepEqual(calls.map((c) => c.url.split('/').pop()), ['password', 'refresh']);
  assert.equal(calls[1].headers.cookie, 'mfp_rt=one');
  assert.equal(output.outraSessao, 'mfp_rt=two');
});

test('a renewal without a new cookie keeps the first one, whatever the case of the header', () => {
  const { output } = run('abrir', [{ status: 200, headers: { 'Set-Cookie': 'mfp_rt=one; Path=/api/auth' } }, { status: 200 }]);
  assert.equal(output.outraSessao, 'mfp_rt=one');
});

test('fails when the session does not open, has no cookie or does not renew', () => {
  assert.match(run('abrir', [{ status: 401 }]).error, /401/);
  assert.match(run('abrir', [{ status: 200 }]).error, /cookie/);
  assert.match(run('abrir', [{ status: 200, headers: cookie('one') }, { status: 401 }]).error, /401/);
});

test('only a refused renewal proves that the session ended', () => {
  const output = { outraSessao: 'mfp_rt=secret' };
  assert.equal(run('conferir-encerrada', [{ status: 401 }], { output }).error, undefined);
  for (const status of [200, 403, 500]) assert.match(run('conferir-encerrada', [{ status }], { output }).error, new RegExp(String(status)));
  assert.match(run('conferir-encerrada', []).error, /abrir/);
});

test('refuses prod and never says the password or the cookie', () => {
  assert.match(run('abrir', [], { env: { MFP_E2E_BASE_URL: 'https://my-family-pal.com' } }).error, /prod/);
  const { error } = run('conferir-encerrada', [{ status: 200 }], { output: { outraSessao: 'mfp_rt=secret' } });
  assert.doesNotMatch(error, /secret/);
});

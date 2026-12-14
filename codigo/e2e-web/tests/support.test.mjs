// Unit tests of the E2E support code. They touch no network: the journeys themselves only run against dev.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check } from '../scripts/check-black-box.mjs';
import { loadEnv, parseDotenv } from '../support/env.mjs';
import { createTestAccount, deleteTestAccount, randomPassword } from '../support/test-accounts.mjs';

test('the environment comes from variables or the .env, defaults to dev and refuses prod and a missing key', () => {
  assert.deepEqual(parseDotenv('# c\nA=1\nB="two words"\n\nC=\'x\'\nbroken'), { A: '1', B: 'two words', C: 'x' });
  const env = loadEnv({ MFP_E2E_TEST_KEY: 'k'.repeat(48) }, '/nonexistent/.env');
  assert.equal(env.baseUrl, 'https://dev.my-family-pal.com');
  assert.equal(env.appUrl, 'https://dev.my-family-pal.com/app/');
  assert.throws(() => loadEnv({ MFP_E2E_TEST_KEY: 'k', MFP_E2E_BASE_URL: 'https://my-family-pal.com' }, '/nonexistent/.env'), /never runs against prod/);
  assert.throws(() => loadEnv({}, '/nonexistent/.env'), /MFP_E2E_TEST_KEY is missing/);
});

test('each run draws a new password that fits the contract and the pool policy', () => {
  const a = randomPassword();
  assert.notEqual(a, randomPassword());
  assert.ok(a.length >= 12 && a.length <= 64);
  assert.match(a, /[A-Z]/);
  assert.match(a, /[a-z]/);
  assert.match(a, /[0-9]/);
  assert.match(a, /[!#%*+\-=?@]/);
});

test('the pre-flight calls the public command with the key and the cleanup never throws', async () => {
  const calls = [];
  const env = { baseUrl: 'https://dev.example.test', testKey: 'the-key' };
  const ok = async (url, init) => {
    calls.push({ url, init });
    return { ok: true, status: 200, json: async () => ({ result: { email: 'e2e-abcdefghij@e2e.my-family-pal.test', userId: 'u-1' } }) };
  };
  const account = await createTestAccount(env, 'Lia Teste', ok);
  assert.equal(account.email, 'e2e-abcdefghij@e2e.my-family-pal.test');
  assert.equal(calls[0].url, 'https://dev.example.test/api/family/v1/commands/CreateTestAccount');
  assert.equal(calls[0].init.headers['x-mfp-test-key'], 'the-key');
  assert.deepEqual(Object.keys(JSON.parse(calls[0].init.body)).sort(), ['displayName', 'password']);
  const refused = async () => ({ ok: false, status: 403, json: async () => ({}) });
  await assert.rejects(createTestAccount(env, 'Lia Teste', refused), /answered 403/);
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(await deleteTestAccount(env, account.email, refused), false);
    assert.equal(await deleteTestAccount(env, account.email, ok), true);
  } finally {
    console.warn = warn;
  }
});

test('the black-box check flags mocks, interception and fixed credentials, and accepts a justified line', () => {
  const rules = (text) => check(text).map((hit) => hit.rule);
  assert.equal(rules("await page.route('**/api/**', handler)").length, 1);
  assert.equal(rules("headers: { 'x-dev-actor': 'u-1' }").length, 1);
  assert.equal(rules('    mfp.persona: nova').length, 1);
  assert.equal(rules('-e APP_ID=com.myfamilypal.app.mock').length, 1);
  assert.equal(rules("const password = 'uma-senha-fixa-123'").length, 1);
  assert.equal(rules("await page.goto('http://localhost:4000')").length, 1);
  assert.deepEqual(rules("await page.getByRole('button', { name: 'Entrar com e-mail' }).click()"), []);
  assert.deepEqual(rules("const wrong = 'senha-errada-de-proposito-1!' // black-box-ok: wrong on purpose"), []);
});

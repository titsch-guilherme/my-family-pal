// Unit tests of the E2E support code. They touch no network: the journeys themselves only run against dev.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import { check, parseArgs } from '../scripts/check-black-box.mjs';
import { loadAdminEnv, loadEnv, loadSiteEnv, parseDotenv } from '../support/env.mjs';
import { hidePasswords } from '../support/hide-passwords-reporter.mjs';
import { stays, watchVersions } from '../support/journey.mjs';
import { typeSecret } from '../support/secret.mjs';
import { plusMonths } from '../support/tasks.mjs';
import { createTestAccount, deleteTestAccount, randomPassword } from '../support/test-accounts.mjs';
import { createTestOperator, deleteTestOperator } from '../support/test-operators.mjs';
import { authenticator, totp } from '../support/totp.mjs';

test('the environment comes from variables or the .env, defaults to dev and refuses prod and a missing key', () => {
  assert.deepEqual(parseDotenv('# c\nA=1\nB="two words"\n\nC=\'x\'\nbroken'), { A: '1', B: 'two words', C: 'x' });
  const env = loadEnv({ MFP_E2E_TEST_KEY: 'k'.repeat(48) }, '/nonexistent/.env');
  assert.equal(env.baseUrl, 'https://dev.my-family-pal.com');
  assert.equal(env.appUrl, 'https://dev.my-family-pal.com/app/');
  assert.throws(() => loadEnv({ MFP_E2E_TEST_KEY: 'k', MFP_E2E_BASE_URL: 'https://my-family-pal.com' }, '/nonexistent/.env'), /never runs against prod/);
  assert.throws(() => loadEnv({}, '/nonexistent/.env'), /MFP_E2E_TEST_KEY is missing/);
});

test('the public pages need only the address: no key, still dev by default and never prod', () => {
  assert.deepEqual(loadSiteEnv({}, '/nonexistent/.env'), { baseUrl: 'https://dev.my-family-pal.com', appUrl: 'https://dev.my-family-pal.com/app/' });
  assert.throws(() => loadSiteEnv({ MFP_E2E_BASE_URL: 'https://www.my-family-pal.com/' }, '/nonexistent/.env'), /never runs against prod/);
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

test('the backoffice has an address of its own, dev by default and never prod', () => {
  const key = { MFP_E2E_TEST_KEY: 'k' };
  assert.partialDeepStrictEqual(loadAdminEnv(key, '/nonexistent/.env'), { adminUrl: 'https://admin.dev.my-family-pal.com', mcpUrl: 'https://admin.dev.my-family-pal.com/mcp', testKey: 'k' });
  assert.equal(loadAdminEnv({ ...key, MFP_E2E_MCP_CLIENT_ID: 'other' }, '/nonexistent/.env').mcpClientId, 'other');
  assert.throws(() => loadAdminEnv({ ...key, MFP_E2E_ADMIN_URL: 'https://admin.my-family-pal.com' }, '/nonexistent/.env'), /never runs against prod/);
  assert.throws(() => loadAdminEnv({}, '/nonexistent/.env'), /MFP_E2E_TEST_KEY is missing/);
});

test('a test operator is created with a drawn provisional password, and the cleanup never throws', async () => {
  const calls = [];
  const env = { adminUrl: 'https://admin.dev.example.test', testKey: 'the-key' };
  const ok = async (url, init) => {
    calls.push({ url, init });
    return { ok: true, status: 200, json: async () => ({ result: { email: 'e2e-abc@my-family-pal.com', operatorId: 'o-1' } }) };
  };
  const operator = await createTestOperator(env, 'Rafa Teste', ['platform-admin'], ok);
  assert.equal(calls[0].url, 'https://admin.dev.example.test/api/backoffice/v1/commands/CreateTestOperator');
  assert.equal(calls[0].init.headers['x-mfp-test-key'], 'the-key');
  assert.deepEqual(JSON.parse(calls[0].init.body), { password: operator.password, name: 'Rafa Teste', roles: ['platform-admin'] });
  assert.equal(operator.operatorId, 'o-1');
  const refused = async () => ({ ok: false, status: 429, json: async () => ({}) });
  await assert.rejects(createTestOperator(env, 'Rafa Teste', ['support'], refused), /answered 429/);
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(await deleteTestOperator(env, operator.email, refused), false);
    assert.equal(await deleteTestOperator(env, operator.email, ok), true);
  } finally {
    console.warn = warn;
  }
});

test('the authenticator gives the codes of RFC 6238 and never the same one twice', async () => {
  const secret = 'GEZD GNBV GY3T QOJQ GEZD GNBV GY3T QOJQ'; // black-box-ok: test vector of the RFC
  assert.equal(totp(secret, 59_000), '287082');
  assert.equal(totp(secret, 1_111_111_109_000), '081804');
  assert.throws(() => totp('not base32!', 0), /not base32/);
  let now = 59_000;
  const app = authenticator(secret, { now: () => now, wait: async (ms) => { now += ms; } });
  assert.equal(await app.code(), '287082');
  assert.equal(await app.code(), totp(secret, 60_500));
  assert.equal(now, 60_500);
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

test('the black-box check takes --base as the mobile one does: the ref is not read as a folder', () => {
  const defaults = parseArgs([]);
  assert.equal(defaults.base, undefined);
  assert.deepEqual(defaults.folders.map((f) => f.split('/').pop()), ['journeys', 'support']);
  assert.deepEqual(parseArgs(['--base', 'origin/main']), { base: 'origin/main', folders: defaults.folders });
  const mixed = parseArgs(['journeys', '--base', 'abc123', 'support']);
  assert.equal(mixed.base, 'abc123');
  assert.equal(mixed.folders.length, 2);
  assert.ok(mixed.folders.every((f) => !f.endsWith('abc123')));
  assert.throws(() => parseArgs(['--base']), /git ref/);
});

const answer = (path, status, body) => ({ url: () => `https://dev.example.test${path}`, ok: () => status < 400, status: () => status, json: async () => body });

test('the reads catch up only when one that waited for the version of the command answers', async () => {
  const page = new EventEmitter();
  const versions = watchVersions(page, 'family');
  page.emit('response', answer('/api/family/v1/commands/RenameFamily', 202, { versions: [{ aggregateId: 'f-1', version: 4 }] }));
  page.emit('response', answer('/api/family/v1/queries/GetFamily?familyId=f-1', 200, {}));
  page.emit('response', answer('/api/family/v1/queries/GetFamily?familyId=f-1&minVersion=3', 200, {}));
  page.emit('response', answer('/api/family/v1/queries/GetFamily?familyId=f-1&minVersion=4', 409, {}));
  let done = false;
  const waiting = versions.caughtUp('RenameFamily').then(() => { done = true; });
  await new Promise((resolve) => setTimeout(resolve, 600));
  assert.equal(done, false);
  page.emit('response', answer('/api/family/v1/queries/GetFamily?familyId=f-1&minVersion=4', 200, {}));
  await waiting;
  assert.equal(done, true);
});

test('what was saved must hold for the whole window', async () => {
  const page = { waitForTimeout: (ms) => new Promise((resolve) => setTimeout(resolve, ms)) };
  let asked = 0;
  await stays(page, async () => { asked += 1; }, 300);
  assert.ok(asked >= 2);
  await assert.rejects(stays(page, async () => { throw new Error('went back'); }, 300), /went back/);
});

test('a field that does not take the password fails without telling it', async () => {
  const field = { fill: async (value) => Promise.reject(new Error(`locator.fill: Timeout. fill("${value}")`)) };
  await assert.rejects(typeSecret(field, 'the-password-of-the-run'), (error) => !/the-password-of-the-run/.test(`${error.stack}${error.cause ?? ''}`));
});

test('the page Playwright writes on a failure keeps its lines but not what was typed in a password field', () => {
  const page = [
    '- textbox "E-mail" [ref=e1]: lia@example.com',
    '- textbox "Senha" [active] [ref=e2]: segredo-1',
    '- textbox "Confirmar a senha" [ref=e3]:',
    '  - /placeholder: Repita',
    '  - text: "segredo-2: com aspas"',
    '- textbox "Password" [ref=e4]: "segredo-3"',
    '- textbox "Senha atual" [ref=e5]',
    '- button "Entrar com e-mail" [ref=e6]',
  ].join('\n');
  const hidden = hidePasswords(page);
  assert.doesNotMatch(hidden, /segredo/);
  assert.equal(hidden.split('\n').length, 8);
  for (const kept of ['lia@example.com', '"Senha" [active] [ref=e2]: (oculto)', '/placeholder: Repita', '- button "Entrar com e-mail" [ref=e6]'])
    assert.ok(hidden.includes(kept), kept);
});

test('months after a day: a month without that day uses its last one, as the service does (ADR-0087)', () => {
  assert.equal(plusMonths('2027-01-01', 3), '2027-04-01');
  assert.equal(plusMonths('2027-01-31', 3), '2027-04-30');
  assert.equal(plusMonths('2026-11-30', 3), '2027-02-28');
  assert.equal(plusMonths('2026-12-31', 3), '2027-03-31');
});

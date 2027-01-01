// The other person on the shopping list, with a simulated `http` of Maestro. node --test scripts/outra-pessoa-na-lista.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('./outra-pessoa-na-lista.js', import.meta.url), 'utf8');
const item = (text) => ({ itemId: `id-${text}`, kind: 'written', text });

/** Runs one step; `lists` is the queue of the readings (the last one repeats). The clock jumps, so no wait is real. */
function run(step, { lists = [{ toBuy: [], checked: [] }], answers = {}, family = { familyId: 'f' }, env = {} } = {}) {
  const calls = [];
  const reply = (url, request) => {
    const name = url.split('/').pop().split('?')[0];
    calls.push({ name, url, headers: request.headers, body: request.body && JSON.parse(request.body) });
    const status = answers[name]?.shift() ?? 200;
    const bodies = { password: { accessToken: 'token-secret' }, GetMyContext: { family }, SetShoppingItemsChecked: {} };
    const body = name === 'GetShoppingList' ? (lists.length > 1 ? lists.shift() : lists[0]) : bodies[name];
    return { status, body: JSON.stringify(body) };
  };
  let now = 0;
  const context = {
    http: { post: reply, get: reply },
    json: JSON.parse,
    Date: { now: () => (now += 500) },
    output: {},
    PASSO: step,
    EMAIL: 'e2e-abcdefghij@e2e.my-family-pal.test',
    SENHA: 'password-secret',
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

test('waits for the item, then checks only it', () => {
  const lists = [{ toBuy: [], checked: [] }, { toBuy: [item('Queijo'), item('Esponja')], checked: [] }];
  const { calls, error, names } = run('marcar', { lists, env: { ITEM: 'Esponja' } });
  assert.equal(error, undefined);
  assert.deepEqual(names, ['password', 'GetMyContext', 'GetShoppingList', 'GetShoppingList', 'SetShoppingItemsChecked']);
  assert.deepEqual(calls.at(-1).body, { familyId: 'f', itemIds: ['id-Esponja'], checked: true });
});

test('repeats a throttled command with the same key and stops at a refusal', () => {
  const lists = [{ toBuy: [item('Queijo')], checked: [] }];
  const throttled = run('marcar', { lists, env: { ITEM: 'Queijo' }, answers: { SetShoppingItemsChecked: [429, 503, 200] } });
  assert.equal(throttled.error, undefined);
  const keys = throttled.calls.filter((c) => c.name === 'SetShoppingItemsChecked').map((c) => c.headers['idempotency-key']);
  assert.equal(keys.length, 3);
  assert.equal(new Set(keys).size, 1);
  assert.equal(run('marcar', { lists, env: { ITEM: 'Queijo' }, answers: { SetShoppingItemsChecked: [403] } }).error, 'SetShoppingItemsChecked respondeu 403.');
});

test('the check passes only with the items in the expected order', () => {
  const lists = [{ toBuy: [], checked: [item('Queijo')] }, { toBuy: [], checked: [item('Queijo'), item('Esponja')] }];
  assert.equal(run('conferir', { lists, env: { ITENS: 'Queijo|Esponja' } }).error, undefined);
  assert.match(run('conferir', { lists: [lists.at(-1)], env: { ITENS: 'Esponja|Queijo' } }).error, /comprados esperados: Queijo\|Esponja/);
});

test('fails with a clear message, without the password or the token', () => {
  for (const [step, options, message] of [
    ['marcar', { answers: { password: [401] } }, /respondeu 401/],
    ['marcar', { family: null }, /não está numa família/],
    ['marcar', { env: { ITEM: 'Queijo' } }, /não viu o item/],
    ['outro', {}, /PASSO/],
    ['marcar', { env: { MFP_E2E_BASE_URL: 'https://my-family-pal.com' } }, /prod/],
  ]) {
    const { error } = run(step, options);
    assert.match(error, message);
    assert.doesNotMatch(error, /secret|abcdefghij/);
  }
});

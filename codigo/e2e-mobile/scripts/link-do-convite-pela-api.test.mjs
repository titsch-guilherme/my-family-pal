// The invite link read through the public API, with a simulated `http` of Maestro. node --test scripts/link-do-convite-pela-api.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('./link-do-convite-pela-api.js', import.meta.url), 'utf8');
const invite = (inviteId, state = 'open') => ({ inviteId, state });

/** Runs the script. `lists` is the queue of ListPendingInvites answers; `share` gives the status per account and invite.
 * `login` and `me` are the queues of statuses of the sign-in and of GetMyContext; the last one stays. */
function run({ accounts = { ana: true }, lists = [[invite('i1')]], share = () => 200, login = [200], me = [200], output = {}, env = {} } = {}) {
  const names = [];
  const created = Object.keys(accounts).map((name) => {
    output[name] = { email: `${name}@test`, senha: 'password-secret' };
    return `${name}@test`;
  });
  output.contasCriadas = created;
  const answer = (status, body = {}) => ({ status, body: JSON.stringify(body) });
  const next = (queue) => (queue.length > 1 ? queue.shift() : queue[0]);
  let now = 0;
  const context = {
    http: {
      post: (_url, request) => {
        names.push('login');
        return answer(next(login), { accessToken: JSON.parse(request.body).email.split('@')[0] });
      },
      get: (url, request) => {
        const { pathname, searchParams } = new URL(url);
        const name = pathname.split('/').pop();
        const account = request.headers.authorization.replace('Bearer ', '');
        names.push(name);
        if (name === 'GetMyContext') return answer(next(me), { family: accounts[account] ? { familyId: 'f' } : null });
        if (name === 'ListPendingInvites') return answer(200, { items: lists.length > 1 ? lists.shift() : lists[0] });
        const id = searchParams.get('inviteId');
        return answer(share(account, id), { url: `https://dev.my-family-pal.com/invite/${id}` });
      },
    },
    json: JSON.parse,
    Date: { now: () => (now += 500) },
    output,
    ...env,
  };
  let error;
  try {
    vm.runInNewContext(SOURCE, context);
  } catch (failure) {
    error = failure.message;
  }
  return { error, output, names };
}

test('waits for the projection and reads the newest open invite', () => {
  const { error, output, names } = run({ lists: [[], [invite('i1'), invite('i2'), invite('i3', 'expired')]] });
  assert.equal(error, undefined);
  assert.equal(output.link, 'https://dev.my-family-pal.com/invite/i2');
  assert.equal(names.filter((n) => n === 'ListPendingInvites').length, 2);
});

test('never gives again an invite the journey already read', () => {
  const output = { convitesLidos: ['i1'] };
  run({ output, lists: [[invite('i1')], [invite('i1'), invite('i2')]] });
  assert.equal(output.link, 'https://dev.my-family-pal.com/invite/i2');
  const late = run({ output: { convitesLidos: ['i1'], link: 'old' } });
  assert.match(late.error, /nenhum convite novo/);
  assert.equal(late.output.link, null);
});

test('uses the account that can share: skips who has no family and who is refused', () => {
  const { error, output } = run({ accounts: { lia: false, rui: true, ana: true }, share: (account) => (account === 'ana' ? 200 : 403) });
  assert.equal(error, undefined);
  assert.equal(output.link, 'https://dev.my-family-pal.com/invite/i1');
});

test('repeats the sign-in and GetMyContext after a 429 or a server error, and only then', () => {
  const { error, output, names } = run({ login: [429, 503, 200], me: [500, 429, 200] });
  assert.equal(error, undefined);
  assert.equal(output.link, 'https://dev.my-family-pal.com/invite/i1');
  assert.deepEqual(names.slice(0, 6), ['login', 'login', 'login', 'GetMyContext', 'GetMyContext', 'GetMyContext']);

  assert.deepEqual(run({ login: [401] }).names, ['login']);
  assert.equal(run({ login: [503] }).names.length, 4);
});

test('fails with a clear message, without the password or the token', () => {
  for (const [options, message] of [
    [{ share: () => 409 }, /GetInviteShareLink respondeu 409/],
    [{ accounts: {} }, /Nenhuma conta do pré-voo/],
    [{ accounts: { ana: false } }, /está numa família/],
    [{ login: [503] }, /conta de teste respondeu 503/],
    [{ me: [503] }, /GetMyContext respondeu 503/],
    [{ env: { MFP_E2E_BASE_URL: 'https://my-family-pal.com' } }, /nunca roda contra prod/],
  ]) {
    const { error } = run(options);
    assert.match(error, message);
    assert.doesNotMatch(error, /secret/);
  }
});

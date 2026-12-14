import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createAccountErasureHandler } from '../src/adapters/inbound/sqs/account-erasure-handler.ts';
import { CognitoSignInDirectory } from '../src/adapters/outbound/cognito/cognito-sign-in-directory.ts';
import { createAccountErasure } from '../src/application/account-erasure.ts';
import type { SignInDirectory } from '../src/ports/sign-in-directory.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write() {} } });

/** The user pool as the erasure sees it: one sign-in per account `sub`. */
const pool = (subs: string[]) => {
  const users = new Set(subs);
  const directory: SignInDirectory = {
    deleteSignIn: async (userId) => (users.delete(userId) ? 'deleted' : 'absent'),
  };
  return { users, directory };
};

const sqs = (events: object[]) => ({
  Records: events.map((event, i) => ({ messageId: `m${i}`, body: JSON.stringify({ 'detail-type': (event as { type: string }).type, detail: event }) })),
});

describe('cr01 IDF-001 excluir a conta apaga o acesso no user pool (RN-IDF-AUTH-010, RN-IDF-SENHA-010)', () => {
  it('[RF-IDF-AUTH-010] the UserAccountDeleted of an erased account deletes its sign-in, once, and a redelivery is harmless', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.ok(PEOPLE.guilherme, 'DeleteUserAccount', {}, { authTime: Math.floor(h.clock.now().getTime() / 1000) });
    const deleted = h.repo.outbox.filter((event) => event.type === 'mfp.family.UserAccountDeleted.v1');
    expect(deleted).toHaveLength(1);

    const { users, directory } = pool([PEOPLE.guilherme.userId, PEOPLE.marina.userId]);
    const handler = createAccountErasureHandler(createAccountErasure(directory), worker);
    expect(await handler(sqs(deleted))).toEqual({ batchItemFailures: [] });
    expect([...users]).toEqual([PEOPLE.marina.userId]);
    expect(await handler(sqs(deleted))).toEqual({ batchItemFailures: [] });
    expect([...users]).toEqual([PEOPLE.marina.userId]);
  });

  it('ignores other events and sends a failure back to the queue (retries, then the DLQ)', async () => {
    const failing: SignInDirectory = { deleteSignIn: () => Promise.reject(new Error('throttled')) };
    const handler = createAccountErasureHandler(createAccountErasure(failing), worker);
    const base = { specversion: '1.0', source: 's', subject: 'user/U1', familyid: 'none', time: new Date().toISOString(), data: { userId: 'U1' } };
    const result = await handler(sqs([
      { ...base, id: 'e1', type: 'mfp.family.UserAccountRegistered.v1' },
      { ...base, id: 'e2', type: 'mfp.family.UserAccountDeleted.v1' },
    ]));
    expect(result).toEqual({ batchItemFailures: [{ itemIdentifier: 'm1' }] });
  });

  it('the Cognito adapter finds the user by sub, deletes it and refuses a sub that is not an id', async () => {
    const sent: Array<{ name: string; input: Record<string, unknown> }> = [];
    const client = {
      send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sent.push({ name: command.constructor.name, input: command.input });
        if (command.constructor.name === 'ListUsersCommand') return { Users: [{ Username: 'google_123' }] };
        return {};
      },
    };
    const directory = new CognitoSignInDirectory('pool-1', client as never);
    expect(await directory.deleteSignIn('6f1c-aa')).toBe('deleted');
    expect(sent).toEqual([
      { name: 'ListUsersCommand', input: { UserPoolId: 'pool-1', Filter: 'sub = "6f1c-aa"', Limit: 2 } },
      { name: 'AdminDeleteUserCommand', input: { UserPoolId: 'pool-1', Username: 'google_123' } },
    ]);
    await expect(directory.deleteSignIn('x" or email ^= "')).rejects.toThrow('invalid user id');
  });
});

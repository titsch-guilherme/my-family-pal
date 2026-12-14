import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoIdentityRepository } from '../src/adapters/outbound/dynamodb/dynamo-identity-repository.ts';
import { Draft } from '../src/domain/draft.ts';
import type { UserAccount } from '../src/domain/model.ts';
import { createFamily } from '../src/domain/rules.ts';
import { ConcurrentUpdateError, type Commit } from '../src/ports/identity-repository.ts';

const NOW = new Date('2026-12-08T12:00:00.000Z');
const user: UserAccount = {
  userId: 'U1',
  email: 'u1@example.test',
  displayName: 'Ana',
  termsAcceptedVersion: 't1',
  termsAcceptedAt: NOW.toISOString(),
  createdAt: NOW.toISOString(),
  version: 1,
};

const commitOfCreateFamily = (): Commit => {
  let seq = 0;
  const users = new Map([[user.userId, user]]);
  const draft = new Draft({ now: NOW, newId: () => `ID${++seq}` }, undefined, users);
  createFamily(draft, 'U1', 'Casa');
  return {
    before: { family: undefined, users },
    change: draft.change(),
    meta: { correlationId: 'c1', traceparent: 'tp', causationId: 'k1', actorType: 'user' },
    idempotency: {
      scope: 'U1',
      key: 'k1',
      operation: 'CreateFamily',
      fingerprint: 'f',
      status: 200,
      body: {},
      createdAt: NOW.toISOString(),
      expiresAt: 1,
    },
  };
};

const recorder = (fail?: unknown) => {
  const sent: Array<{ input: { TransactItems: Array<Record<string, { Item?: Record<string, unknown>; ConditionExpression?: string; ExpressionAttributeValues?: Record<string, unknown> }>> } }> = [];
  return {
    sent,
    client: {
      send: (command: unknown) => {
        sent.push(command as (typeof sent)[number]);
        return fail ? Promise.reject(fail) : Promise.resolve({});
      },
    },
  };
};

const canceled = (codes: Array<string | undefined>) =>
  Object.assign(new Error('canceled'), {
    name: 'TransactionCanceledException',
    CancellationReasons: codes.map((Code) => (Code ? { Code } : {})),
  });

describe('DynamoIdentityRepository (tabela -write, uma TransactWriteItems)', () => {
  it('writes family, member, account, outbox and idempotency in the same transaction, with version conditions', async () => {
    const { client, sent } = recorder();
    await new DynamoIdentityRepository(client, 'mfp-test-identidade-familia-write', () => NOW).commit(commitOfCreateFamily());
    const items = sent[0]?.input.TransactItems ?? [];
    const keys = items.map((i) => `${String(i.Put?.Item?.PK)}|${String(i.Put?.Item?.SK)}`);
    expect(keys).toEqual([
      'FAMILY#ID1|META',
      'FAMILY#ID1|MEMBER#ID2',
      'USER#U1|META',
      'FAMILY#ID1|EVENT#ID3',
      'FAMILY#ID1|EVENT#ID4',
      'IDEMP#U1#k1|IDEMP',
    ]);
    expect(items[0]?.Put?.ConditionExpression).toBe('attribute_not_exists(PK)');
    expect(items[1]?.Put?.Item).toMatchObject({ GSI1PK: 'USER#U1', GSI1SK: 'FAMILY#ID1' });
    expect(items[2]?.Put?.ConditionExpression).toBe('version = :v');
    expect(items[3]?.Put?.Item).toMatchObject({ entity: 'Event', detailType: 'mfp.family.FamilyCreated.v1' });
    // An expired Idempotency-Key still in the table (late TTL) is taken over, as the read already ignores it.
    expect(items[5]?.Put?.ConditionExpression).toBe('attribute_not_exists(PK) OR expiresAt <= :nowSeconds');
    expect(items[5]?.Put?.ExpressionAttributeValues).toEqual({ ':nowSeconds': Math.floor(NOW.getTime() / 1000) });
  });

  it('maps the cancellation: idempotency -> DuplicateRequestError; version -> ConcurrentUpdateError', async () => {
    const commit = commitOfCreateFamily();
    const dup = recorder(canceled([undefined, undefined, undefined, undefined, undefined, 'ConditionalCheckFailed']));
    await expect(new DynamoIdentityRepository(dup.client, 't').commit(commit)).rejects.toBeInstanceOf(DuplicateRequestError);
    const race = recorder(canceled(['ConditionalCheckFailed']));
    await expect(new DynamoIdentityRepository(race.client, 't').commit(commit)).rejects.toBeInstanceOf(ConcurrentUpdateError);
  });

  it('two transactions on the same item at once (TransactionConflict) are a concurrent change, not an internal error', async () => {
    const conflict = recorder(canceled(['TransactionConflict']));
    await expect(new DynamoIdentityRepository(conflict.client, 't').commit(commitOfCreateFamily())).rejects.toBeInstanceOf(ConcurrentUpdateError);
  });

  it('lists the overdue open invites with a filtered, paginated scan (cr01 IDF-007)', async () => {
    const pages = [
      { Items: [{ familyId: 'F1', inviteId: 'I1' }], LastEvaluatedKey: { PK: 'x' } },
      { Items: [{ familyId: 'F2', inviteId: 'I2' }] },
    ];
    const sent: Array<{ input: Record<string, unknown> }> = [];
    const client = { send: (command: unknown) => (sent.push(command as never), Promise.resolve(pages[sent.length - 1])) };
    const found = await new DynamoIdentityRepository(client, 't').listOverdueInvites(NOW);
    expect(found).toEqual([{ familyId: 'F1', inviteId: 'I1' }, { familyId: 'F2', inviteId: 'I2' }]);
    expect(sent[0]?.input).toMatchObject({
      FilterExpression: '#entity = :invite AND #status = :open AND #expiresAt <= :now',
      ExpressionAttributeValues: { ':invite': 'Invite', ':open': 'open', ':now': NOW.toISOString() },
    });
    expect(sent[1]?.input.ExclusiveStartKey).toEqual({ PK: 'x' });
  });
});


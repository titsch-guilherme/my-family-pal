import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoIdentityRepository } from '../src/adapters/outbound/dynamodb/dynamo-identity-repository.ts';
import { Draft } from '../src/domain/draft.ts';
import type { Family, Invite, UserAccount } from '../src/domain/model.ts';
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

  it('[RF-IDF-FAMILIA-008] deletes a family with a long invite history: the transaction stays under 100 items, invites go in batches (cr01 IDF-009)', async () => {
    const invites: Invite[] = Array.from({ length: 40 }, (_, i) => ({
      inviteId: `INV${i}`,
      type: 'join',
      targetMemberId: `M${i}`,
      invitedName: `Pessoa ${i}`,
      tokenHash: `hash-${i}`,
      createdByMemberId: 'M-ADMIN',
      createdAt: NOW.toISOString(),
      expiresAt: NOW.toISOString(),
      status: 'revoked',
    }));
    const family: Family = {
      familyId: 'F1',
      name: 'Casa',
      createdBy: 'U1',
      createdAt: NOW.toISOString(),
      version: 7,
      members: [{ memberId: 'M-ADMIN', userId: 'U1', kind: 'adult', role: 'admin', displayName: 'Ana', createdAt: NOW.toISOString() } as never],
      invites,
    };
    const commit: Commit = {
      ...commitOfCreateFamily(),
      before: { family, users: new Map([[user.userId, user]]) },
      change: { family: null, users: [{ ...user, familyId: undefined, version: 2 } as UserAccount], deletedUserIds: [], events: [] },
    };
    const sent: Array<{ constructor: { name: string }; input: Record<string, unknown> }> = [];
    let unprocessedOnce = true;
    const client = {
      send: (command: unknown) => {
        const c = command as (typeof sent)[number];
        sent.push(c);
        if (c.constructor.name === 'BatchWriteCommand' && unprocessedOnce) {
          unprocessedOnce = false;
          const requests = (c.input.RequestItems as Record<string, unknown[]>).t ?? [];
          return Promise.resolve({ UnprocessedItems: { t: requests.slice(0, 2) } });
        }
        return Promise.resolve({});
      },
    };
    await new DynamoIdentityRepository(client, 't', () => NOW).commit(commit);

    const transaction = sent.find((c) => c.constructor.name === 'TransactWriteCommand')?.input.TransactItems as unknown[];
    expect(transaction.length).toBeLessThanOrEqual(100);
    expect(JSON.stringify(transaction)).toContain('FAMILY#F1');
    expect(JSON.stringify(transaction)).not.toContain('INVITE#');
    expect(sent.findIndex((c) => c.constructor.name === 'TransactWriteCommand')).toBe(0);
    const batches = sent.filter((c) => c.constructor.name === 'BatchWriteCommand');
    const deleted = batches.flatMap((c) => (c.input.RequestItems as Record<string, Array<{ DeleteRequest: { Key: { PK: string; SK: string } } }>>).t ?? []);
    expect(batches.every((c) => ((c.input.RequestItems as Record<string, unknown[]>).t ?? []).length <= 25)).toBe(true);
    // 40 invites x (INVITE, INVITETOKEN, INVITEREF), plus the 2 retried once.
    expect(deleted).toHaveLength(122);
    expect(new Set(deleted.map((d) => `${d.DeleteRequest.Key.PK}|${d.DeleteRequest.Key.SK}`)).size).toBe(120);
    expect(deleted.map((d) => d.DeleteRequest.Key.PK)).toContain('INVITETOKEN#hash-39');
    expect(deleted.map((d) => d.DeleteRequest.Key.PK)).toContain('INVITEREF#INV0');
  });

  it('[RF-IDF-CONVITE-013] the family left and the family joined go in the same transaction, each under its version (cr01 IDF-006)', async () => {
    const member = (memberId: string, userId: string) =>
      ({ memberId, userId, kind: 'adult', role: 'admin', status: 'active', displayName: memberId, createdAt: NOW.toISOString() }) as never;
    const left: Family = { familyId: 'OLD', name: 'Antiga', createdBy: 'U1', createdAt: NOW.toISOString(), version: 3, members: [member('M-OLD', 'U1')], invites: [] };
    const joined: Family = { familyId: 'NEW', name: 'Nova', createdBy: 'U2', createdAt: NOW.toISOString(), version: 5, members: [member('M-NEW', 'U2')], invites: [] };
    const commit: Commit = {
      ...commitOfCreateFamily(),
      before: { family: joined, users: new Map([[user.userId, user]]), leaving: left },
      change: {
        family: { ...joined, version: 6, members: [...joined.members, member('M-U1', 'U1')] },
        users: [{ ...user, familyId: 'NEW', memberId: 'M-U1', version: 2 } as UserAccount],
        deletedUserIds: [],
        events: [],
        otherFamilies: [{ before: left, after: null }],
      },
    };
    const { sent, client } = recorder();
    await new DynamoIdentityRepository(client, 't', () => NOW).commit(commit);
    expect(sent).toHaveLength(1);
    const items = sent[0]!.input.TransactItems;
    const oldMeta = items.find((i) => (i.Delete as { Key?: { PK: string; SK: string } } | undefined)?.Key?.PK === 'FAMILY#OLD');
    expect(oldMeta?.Delete?.ExpressionAttributeValues).toEqual({ ':v': 3 });
    const newMeta = items.find((i) => i.Put?.Item?.PK === 'FAMILY#NEW' && i.Put.Item.SK === 'META');
    expect(newMeta?.Put?.ExpressionAttributeValues).toEqual({ ':v': 5 });
    expect(items.some((i) => i.Put?.Item?.SK === 'MEMBER#M-U1')).toBe(true);
  });

  it('a failed transaction deletes no invite item', async () => {
    const race = recorder(canceled(['ConditionalCheckFailed']));
    const commit = commitOfCreateFamily();
    await expect(new DynamoIdentityRepository(race.client, 't').commit(commit)).rejects.toBeInstanceOf(ConcurrentUpdateError);
    expect(race.sent).toHaveLength(1);
  });
});


describe('events published by the command itself (ADR-0019 §2)', () => {
  const setup = (fail?: unknown) => {
    const steps: string[] = [];
    const published: unknown[] = [];
    const client = {
      send: async (command: unknown) => {
        steps.push((command as object).constructor.name);
        if (fail) throw fail;
        return {};
      },
    };
    const relay = {
      publish: async (events: ReadonlyArray<unknown>) => {
        steps.push('publish');
        published.push(...events);
      },
    };
    return { steps, published, repo: new DynamoIdentityRepository(client, 'mfp-test-identidade-familia-write', () => NOW, relay) };
  };

  it('go out after the transaction, the same ones the outbox keeps', async () => {
    const { client, sent } = recorder();
    await new DynamoIdentityRepository(client, 'mfp-test-identidade-familia-write', () => NOW).commit(commitOfCreateFamily());
    const stored = (sent[0]?.input.TransactItems ?? []).flatMap((i) => (i.Put?.Item?.entity === 'Event' ? [i.Put.Item.detail] : []));

    const { repo, steps, published } = setup();
    await repo.commit(commitOfCreateFamily());
    expect(steps).toEqual(['TransactWriteCommand', 'publish']);
    expect(published).toEqual(stored);
    expect(stored).toHaveLength(2);
  });

  it('do not go out when the transaction fails', async () => {
    const { repo, steps } = setup(canceled(['ConditionalCheckFailed']));
    await expect(repo.commit(commitOfCreateFamily())).rejects.toBeInstanceOf(ConcurrentUpdateError);
    expect(steps).toEqual(['TransactWriteCommand']);
  });
});

import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoHealthRepository, DynamoMemberDirectory } from '../src/adapters/outbound/dynamodb/dynamo-health-repository.ts';
import type { Workout } from '../src/domain/model.ts';
import { Work } from '../src/domain/work.ts';
import { ConcurrentUpdateError, type Commit } from '../src/ports/health-repository.ts';

const NOW = new Date('2026-12-08T12:00:00.000Z');
const existing: Workout = {
  kind: 'WORKOUT', id: 'W1', familyId: 'F1', memberId: 'm1', version: 3, name: 'A', estimatedMinutes: null,
  exercises: [{ exerciseId: 'plank', sets: [{ durationSeconds: 45 }], restSeconds: 90, supersetGroup: null }],
  createdBy: 'm1', updatedBy: 'm1', createdAt: NOW.toISOString(), updatedAt: NOW.toISOString(), copiedFrom: null, copiedFromMemberId: null,
};

const commitOf = (): Commit => {
  let seq = 0;
  const work = new Work({ now: NOW, timeZone: 'America/Sao_Paulo', newId: () => `ID${++seq}` }, 'F1', [existing]);
  work.put({ ...existing, name: 'B' });
  work.put({ ...existing, id: 'W2', version: 0 });
  work.remove('WORKOUT', 'W1');
  work.put({ ...existing, id: 'W3', version: 0 });
  work.emit('WorkoutCreated', { workoutId: 'W3', memberId: 'm1', name: 'A', exerciseCount: 1, copiedFrom: null }, 'm1', 'W3');
  return {
    familyId: 'F1',
    change: work.change(),
    meta: { correlationId: 'c1', traceparent: 'tp', causationId: 'k1', actorType: 'user' },
    idempotency: { scope: 'U1', key: 'k1', operation: 'CreateWorkout', fingerprint: 'f', status: 200, body: {}, createdAt: NOW.toISOString(), expiresAt: 1 },
  };
};

type Sent = { input: Record<string, unknown> & { TransactItems?: Array<Record<string, { Item?: Record<string, unknown>; Key?: Record<string, unknown>; ConditionExpression?: string; ExpressionAttributeValues?: Record<string, unknown> }>> } };
const recorder = (reply: unknown = {}, fail?: unknown) => {
  const sent: Sent[] = [];
  return {
    sent,
    client: {
      send: (command: unknown) => {
        sent.push(command as Sent);
        return fail ? Promise.reject(fail) : Promise.resolve(reply);
      },
    },
  };
};

const canceled = (codes: Array<string | undefined>) =>
  Object.assign(new Error('canceled'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => (Code ? { Code } : {})) });

describe('DynamoHealthRepository (tabela -write, uma TransactWriteItems)', () => {
  it('grava documentos, outbox e idempotência na mesma transação, com condições de versão', async () => {
    const { client, sent } = recorder();
    await new DynamoHealthRepository(client, 'mfp-test-servico-saude-write', () => NOW).commit(commitOf());
    const items = sent[0]?.input.TransactItems ?? [];
    const keys = items.map((i) => {
      const op = i.Put ?? i.Delete;
      const key = i.Put ? op?.Item : op?.Key;
      return `${i.Put ? 'Put' : 'Delete'} ${String(key?.PK)}|${String(key?.SK)}`;
    });
    expect(keys).toEqual(['Put FAMILY#F1|WORKOUT#W2', 'Put FAMILY#F1|WORKOUT#W3', 'Delete FAMILY#F1|WORKOUT#W1', 'Put FAMILY#F1|EVENT#ID1', 'Put IDEMP#U1#k1|IDEMP']);
    expect(items[0]?.Put?.ConditionExpression).toBe('attribute_not_exists(PK)');
    expect(items[0]?.Put?.Item).toMatchObject({ entity: 'WORKOUT', version: 1, memberId: 'm1' });
    expect(items[2]?.Delete?.ConditionExpression).toBe('version = :v');
    expect(items[2]?.Delete?.ExpressionAttributeValues).toEqual({ ':v': 3 });
    expect(items[3]?.Put?.Item).toMatchObject({ entity: 'Event', detailType: 'mfp.health.WorkoutCreated.v1' });
    expect(items[4]?.Put?.ExpressionAttributeValues).toEqual({ ':nowSeconds': Math.floor(NOW.getTime() / 1000) });
  });

  it('mapeia o cancelamento: idempotência -> DuplicateRequestError; versão -> ConcurrentUpdateError', async () => {
    const dup = recorder({}, canceled([undefined, undefined, undefined, undefined, 'ConditionalCheckFailed']));
    await expect(new DynamoHealthRepository(dup.client, 't').commit(commitOf())).rejects.toBeInstanceOf(DuplicateRequestError);
    const race = recorder({}, canceled(['ConditionalCheckFailed']));
    await expect(new DynamoHealthRepository(race.client, 't').commit(commitOf())).rejects.toBeInstanceOf(ConcurrentUpdateError);
  });

  it('duas transações no mesmo item ao mesmo tempo (TransactionConflict) são uma alteração concorrente, não um erro interno', async () => {
    const conflict = recorder({}, canceled(['TransactionConflict']));
    await expect(new DynamoHealthRepository(conflict.client, 't').commit(commitOf())).rejects.toBeInstanceOf(ConcurrentUpdateError);
    const onKey = recorder({}, canceled([undefined, undefined, undefined, undefined, 'TransactionConflict']));
    await expect(new DynamoHealthRepository(onKey.client, 't').commit(commitOf())).rejects.toBeInstanceOf(ConcurrentUpdateError);
  });

  it('lê por família (consistente) e filtra por membro; o diretório vem da tabela -read', async () => {
    const { client, sent } = recorder({ Items: [{ PK: 'FAMILY#F1', SK: 'WORKOUT#W1', entity: 'WORKOUT', ...existing }, { PK: 'FAMILY#F1', SK: 'WORKOUT#W9', ...existing, id: 'W9', memberId: 'm2' }] });
    const docs = await new DynamoHealthRepository(client, 't').list('F1', 'WORKOUT', 'm1');
    expect(docs).toEqual([existing]);
    expect(sent[0]?.input).toMatchObject({ KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)', ExpressionAttributeValues: { ':pk': 'FAMILY#F1', ':prefix': 'WORKOUT#' }, ConsistentRead: true });
    const dir = recorder({ Item: { PK: 'FAMILY#F1', SK: 'DIRECTORY', familyId: 'F1', members: [] } });
    expect(await new DynamoMemberDirectory(dir.client, 'mfp-test-servico-saude-read').get('F1')).toEqual({ familyId: 'F1', members: [] });
    expect(dir.sent[0]?.input).toMatchObject({ TableName: 'mfp-test-servico-saude-read', Key: { PK: 'FAMILY#F1', SK: 'DIRECTORY' } });
  });
});

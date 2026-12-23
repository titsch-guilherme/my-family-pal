import { describe, expect, it } from 'vitest';
import { createProjectorHandler } from '../src/adapters/inbound/sqs/projector-handler.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { PEOPLE, cloudEvent, makeHarness, workout } from './helpers.ts';

describe('projetor (SQS -> tabela -read)', () => {
  it('relê o documento tocado pelo evento; duplicado e fora de ordem convergem; exclusão deixa marca', async () => {
    const h = await makeHarness();
    h.source.put({ ...workout('W1', 'guilherme', 'A', [{ exerciseId: 'push-up' }]), version: 2 });
    const created = cloudEvent('mfp.health.WorkoutCreated.v1', { workoutId: 'W1', memberId: 'guilherme' });
    expect(await h.container.project(created)).toBe('applied');
    await h.container.project(created);
    expect((await h.read.get('familia-guilherme', 'WORKOUT', 'W1'))?.version).toBe(2);
    // Cópia mais velha não sobrescreve a mais nova.
    await h.read.putIfNewer({ ...workout('W1', 'guilherme', 'velho', [{ exerciseId: 'push-up' }]), version: 1 });
    expect((await h.read.get('familia-guilherme', 'WORKOUT', 'W1'))?.name).toBe('A');
    h.source.delete('familia-guilherme', 'WORKOUT', 'W1');
    await h.container.project(cloudEvent('mfp.health.WorkoutDeleted.v1', { workoutId: 'W1', memberId: 'guilherme' }));
    await h.read.putIfNewer({ ...workout('W1', 'guilherme', 'A', [{ exerciseId: 'push-up' }]), version: 9 });
    expect(await h.read.get('familia-guilherme', 'WORKOUT', 'W1')).toBeUndefined();
    expect(await h.container.project(cloudEvent('mfp.other.Thing.v1', {}))).toBe('ignored');
  });

  it('mantém a projeção da família a partir dos eventos de identidade (a autorização usa esta projeção)', async () => {
    const h = await makeHarness();
    const family = (name: string, data: Record<string, unknown>, time: string) => h.container.project({ ...cloudEvent(`mfp.family.${name}.v1`, data, 'F2', time) });
    await family('MemberJoined', { memberId: 'ana', kind: 'adult', role: 'admin', userId: 'U-ANA' }, '2026-12-01T10:00:00.000Z');
    await family('MemberJoined', { memberId: 'theo', kind: 'dependent' }, '2026-12-01T10:01:00.000Z');
    await family('AccountLinkedToMember', { memberId: 'theo', userId: 'U-THEO' }, '2026-12-02T10:00:00.000Z');
    await family('MemberRoleChanged', { memberId: 'ana', role: 'member' }, '2026-12-03T10:00:00.000Z');
    // Evento atrasado (anterior à última mudança do membro) não volta o estado.
    await family('MemberRoleChanged', { memberId: 'ana', role: 'admin' }, '2026-12-02T09:00:00.000Z');
    let dir = (await h.read.getDirectory('F2'))?.directory;
    expect(dir?.members.find((m) => m.memberId === 'ana')).toMatchObject({ kind: 'adult', role: 'member', userId: 'U-ANA', status: 'active' });
    expect(dir?.members.find((m) => m.memberId === 'theo')).toMatchObject({ kind: 'dependent', role: null, userId: 'U-THEO' });
    await family('DependentConvertedToAdult', { memberId: 'theo', userId: 'U-THEO' }, '2026-12-04T10:00:00.000Z');
    await family('MemberRemoved', { memberId: 'ana', kind: 'adult' }, '2026-12-05T10:00:00.000Z');
    dir = (await h.read.getDirectory('F2'))?.directory;
    expect(dir?.members.find((m) => m.memberId === 'theo')).toMatchObject({ kind: 'adult', role: 'member' });
    expect(dir?.members.find((m) => m.memberId === 'ana')).toMatchObject({ status: 'removed', userId: null });
    await family('FamilyDeleted', { familyId: 'F2' }, '2026-12-06T10:00:00.000Z');
    expect(await h.read.getDirectory('F2')).toBeUndefined();
    // Quem saiu deixa de consultar.
    expect(await h.refused(PEOPLE.outsider, 'ListWorkouts', { memberId: 'guilherme' })).toBe('not-a-family-member');
  });

  it('o handler SQS devolve só as mensagens com erro (ReportBatchItemFailures)', async () => {
    const h = await makeHarness();
    const handler = createProjectorHandler(h.container.project);
    const ok = cloudEvent('mfp.health.GoalCreated.v1', { goalId: 'G-NONE', memberId: 'guilherme' });
    const result = await handler({ Records: [{ messageId: 'm1', body: JSON.stringify({ detail: ok }) }, { messageId: 'm2', body: '{"nope":true}' }] });
    expect(result.batchItemFailures).toEqual([{ itemIdentifier: 'm2' }]);
  });
});

describe('DynamoReadModel', () => {
  const recorder = (reply: unknown = {}, fail?: unknown) => {
    const sent: Array<{ input: Record<string, unknown> }> = [];
    return { sent, client: { send: (c: unknown) => { sent.push(c as { input: Record<string, unknown> }); return fail ? Promise.reject(fail) : Promise.resolve(reply); } } };
  };

  it('escreve só se mais novo e não excluído; uma cópia velha é descartada sem erro', async () => {
    const failed = recorder({}, Object.assign(new Error('x'), { name: 'ConditionalCheckFailedException' }));
    const doc = { ...workout('W1', 'm1', 'A', [{ exerciseId: 'push-up' }]), version: 3 };
    await new DynamoReadModel(failed.client, 'mfp-test-servico-saude-read').putIfNewer(doc);
    expect(failed.sent[0]?.input).toMatchObject({
      TableName: 'mfp-test-servico-saude-read',
      Item: { PK: 'FAMILY#familia-guilherme', SK: 'WORKOUT#W1', version: 3 },
      ConditionExpression: 'attribute_not_exists(PK) OR (attribute_not_exists(deleted) AND version < :v)',
    });
  });

  it('documentos marcados como excluídos não aparecem nas leituras', async () => {
    const { client } = recorder({ Items: [{ PK: 'FAMILY#F', SK: 'GOAL#G1', kind: 'GOAL', id: 'G1', memberId: 'm1', deleted: true }, { PK: 'FAMILY#F', SK: 'GOAL#G2', kind: 'GOAL', id: 'G2', memberId: 'm1' }] });
    expect((await new DynamoReadModel(client, 't').list('F', 'GOAL', 'm1')).map((g) => g.id)).toEqual(['G2']);
  });

  it('[RF-INI-PAINEL-008] the Home reads the sessions without the exercises, page after page, and leaves the deleted ones out', async () => {
    const sent: Array<Record<string, unknown>> = [];
    const pages = [{ Items: [{ id: 'S1' }, { id: 'S2', deleted: true }], LastEvaluatedKey: { PK: 'FAMILY#F', SK: 'SESSION#S2' } }, { Items: [{ id: 'S3' }] }];
    const client = { send: (c: unknown) => { sent.push((c as { input: Record<string, unknown> }).input); return Promise.resolve(pages[sent.length - 1]); } };
    expect(await new DynamoReadModel(client, 't').listSessionHeaders('F')).toEqual([{ id: 'S1' }, { id: 'S3' }]);
    const names = Object.values(sent[0]?.ExpressionAttributeNames as Record<string, string>);
    expect(names).toEqual(expect.arrayContaining(['id', 'performedAt', 'status', 'deleted']));
    expect(names).not.toContain('exercises');
    expect(sent[0]?.ProjectionExpression).toBe(names.map((n) => `#${n}`).join(', '));
    expect(sent[1]?.ExclusiveStartKey).toEqual({ PK: 'FAMILY#F', SK: 'SESSION#S2' });
  });
});

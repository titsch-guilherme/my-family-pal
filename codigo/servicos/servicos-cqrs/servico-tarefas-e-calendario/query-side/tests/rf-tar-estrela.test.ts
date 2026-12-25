import type { Reward, RewardRequest, StarBalance, StarEntry } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { FakeDynamo } from '../../shared/tests/fake-dynamo.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { event, FAMILY, setup, WED } from './helpers.ts';

const at = `${WED}T12:00:00.000Z`;
const doc = { familyId: FAMILY, version: 1 };
const balance = (id: string, total: number, reserved = 0, version = 1): StarBalance => ({ ...doc, kind: 'BALANCE', id, total, reserved, version });
/** Lines with ids that sort as they were written. */
const line = (memberId: string, n: number, patch: Partial<StarEntry> = {}): StarEntry => ({ ...doc, kind: 'STAR', id: `${memberId}~${String(n).padStart(26, '0')}`, memberId, at, movement: 'earned', amount: n, label: `Tarefa ${n}`, actorMemberId: 'jessica', ...patch });
const reward = (id: string, patch: Partial<Reward> = {}): Reward => ({ ...doc, kind: 'REWARD', id, title: id, icon: null, description: null, cost: 10, memberIds: null, deleted: false, cancelled: [], createdBy: 'jessica', createdAt: at, updatedBy: 'jessica', updatedAt: at, ...patch });
const request = (id: string, patch: Partial<RewardRequest> = {}): RewardRequest => ({ ...doc, kind: 'REQUEST', id, rewardId: 'R1', title: 'Filme', cost: 10, memberId: 'theo', requestedAt: at, status: 'waiting', decidedBy: null, decidedAt: null, ...patch });

describe('RF-TAR-ESTRELA-003 Ver saldo e histórico', () => {
  it('[RF-TAR-ESTRELA-003] C01 the balance and the lines, the newest first', async () => {
    const t = await setup(balance('maya', 12, 10), line('maya', 1), line('maya', 2, { movement: 'redeemed', amount: -10, label: 'Filme' }), line('theo', 3));
    const { body } = await t.stars('guilherme', { memberId: 'maya' });
    expect(body.members).toEqual([
      { memberId: 'guilherme', balance: 0, reserved: 0 },
      { memberId: 'jessica', balance: 0, reserved: 0 },
      { memberId: 'theo', balance: 0, reserved: 0 },
      { memberId: 'maya', balance: 2, reserved: 10 },
    ]);
    expect(body.history?.map((h) => [h.kind, h.amount, h.label, h.actorMemberId])).toEqual([['redeemed', -10, 'Filme', 'jessica'], ['earned', 1, 'Tarefa 1', 'jessica']]);
    expect((await t.stars('guilherme')).body.history).toBeNull();
  });

  it('[RF-TAR-ESTRELA-003] C01 page by page', async () => {
    const t = await setup(...Array.from({ length: 60 }, (_, i) => line('maya', i + 1)));
    const first = (await t.stars('jessica', { memberId: 'maya' })).body;
    expect([first.history?.length, first.history?.[0]?.amount, first.history?.at(-1)?.amount]).toEqual([50, 60, 11]);
    const second = (await t.stars('jessica', { memberId: 'maya', nextToken: first.nextToken as string })).body;
    expect([second.history?.length, second.history?.[0]?.amount, second.nextToken]).toEqual([10, 10, null]);
    expect((await t.stars('jessica', { memberId: 'maya', nextToken: 'x' })).status).toBe(400);
  });

  it('[RF-TAR-ESTRELA-003] C02 C03 a dependent sees only their own, whatever they ask for', async () => {
    const t = await setup(balance('theo', 3), balance('maya', 9));
    expect((await t.stars('theo')).body.members).toEqual([{ memberId: 'theo', balance: 3, reserved: 0 }]);
    expect((await t.stars('theo', { memberId: 'theo' })).status).toBe(200);
    expect((await t.stars('theo', { memberId: 'maya' })).body).toMatchObject({ status: 403, code: 'dependent-own-stars-only' });
    expect((await t.stars('outsider')).status).toBe(403);
  });
});

describe('RF-TAR-ESTRELA-004 e -005 Recompensas e pedidos', () => {
  const rewards = [reward('R1', { title: 'Zoológico', cost: 40 }), reward('R2', { title: 'Sorvete', memberIds: ['maya'] }), reward('R3', { title: 'Filme' }), reward('R4', { deleted: true, title: '' })];

  it('[RF-TAR-ESTRELA-004] C01 each one sees the ones for them, by cost', async () => {
    const t = await setup(...rewards);
    expect((await t.rewards('jessica')).body.rewards.map((r) => r.title)).toEqual(['Filme', 'Sorvete', 'Zoológico']);
    expect((await t.rewards('theo')).body.rewards.map((r) => r.title)).toEqual(['Filme', 'Zoológico']);
  });

  it('[RF-TAR-ESTRELA-005] C02 C03 adults see what waits; the dependent also what was declined in the last 7 days', async () => {
    const t = await setup(
      request('P1'),
      request('P2', { memberId: 'maya' }),
      request('P3', { status: 'declined', decidedAt: '2026-12-17T12:00:00.000Z' }),
      request('P4', { status: 'declined', decidedAt: '2026-12-16T14:00:00.000Z' }),
      request('P5', { status: 'accepted', decidedAt: at }),
    );
    expect((await t.rewards('jessica')).body.requests.map((r) => r.requestId)).toEqual(['P1', 'P2']);
    expect((await t.rewards('theo')).body.requests.map((r) => [r.requestId, r.status])).toEqual([['P1', 'waiting'], ['P3', 'declined']]);
    expect((await t.board('guilherme')).body.openRewardRequests).toBe(2);
    expect((await t.board('theo')).body.openRewardRequests).toBeNull();
  });
});

describe('projection of stars and rewards', () => {
  it('a line and its balance follow the event', async () => {
    const t = await setup();
    const changed = event('mfp.planner.StarsChanged.v1', { memberId: 'maya', amount: 2, kind: 'earned' }, { id: '01J00000000000000000000001' });
    t.source.put(balance('maya', 2));
    t.source.put(line('maya', 2, { id: `maya~${changed.id}` }));
    expect((await t.stars('jessica', { versions: 'balance/maya:1' })).body.code).toBe('projection-behind');
    expect(await t.container.project(changed)).toBe('applied');
    const { body } = await t.stars('jessica', { memberId: 'maya', versions: `balance/maya:1,star/maya~${changed.id}:1` });
    expect([body.members[3]?.balance, body.history?.[0]?.entryId]).toEqual([2, changed.id]);
  });

  it('a request, its answer and a deleted reward take the balance along', async () => {
    const t = await setup();
    const now = (...docs: Array<Reward | RewardRequest | StarBalance>) => docs.forEach((d) => t.source.put(d));
    now(reward('R1'), request('P1'), balance('theo', 15, 10));
    await t.container.project(event('mfp.planner.RewardSaved.v1', { rewardId: 'R1', cost: 10 }));
    await t.container.project(event('mfp.planner.RewardRequested.v1', { requestId: 'P1', rewardId: 'R1', memberId: 'theo' }));
    expect((await t.rewards('jessica')).body).toMatchObject({ rewards: [{ rewardId: 'R1' }], requests: [{ requestId: 'P1' }] });
    now(reward('R1', { version: 2, deleted: true, cancelled: [{ requestId: 'P1', memberId: 'theo' }] }), request('P1', { version: 2, status: 'cancelled' }), balance('theo', 15, 0, 2));
    await t.container.project(event('mfp.planner.RewardDeleted.v1', { rewardId: 'R1' }));
    expect((await t.rewards('jessica')).body).toEqual({ rewards: [], requests: [] });
    expect((await t.stars('theo')).body.members).toEqual([{ memberId: 'theo', balance: 15, reserved: 0 }]);
    now(request('P2', { version: 2, status: 'accepted', decidedAt: at }), balance('theo', 5, 0, 3));
    await t.read.putIfNewer(request('P2'));
    await t.container.project(event('mfp.planner.RewardRedeemed.v1', { rewardId: 'R9', memberId: 'theo', cost: 10 }, { aggregateid: 'P2' }));
    expect((await t.rewards('jessica')).body.requests).toEqual([]);
  });

  it('reads the table by ranges: the newest lines, what waits and what was declined since a day', async () => {
    const db = new FakeDynamo();
    const read = new DynamoReadModel(db, 'read');
    const docs = [balance('maya', 6), line('maya', 1), line('maya', 2), line('maya', 3), line('mayara', 4), reward('R1'), request('P1'), request('P2', { status: 'declined', decidedAt: at }), request('P3', { status: 'declined', decidedAt: '2026-12-01T00:00:00Z' })];
    for (const d of docs) await read.putIfNewer(d);
    const lines = await read.statement(FAMILY, { memberId: 'maya', limit: 3 });
    expect(lines.map((l) => l.amount)).toEqual([3, 2, 1]);
    expect((await read.statement(FAMILY, { memberId: 'maya', limit: 3, after: lines[1]?.id as string })).map((l) => l.amount)).toEqual([1]);
    expect((await read.balances(FAMILY)).map((b) => b.total)).toEqual([6]);
    expect((await read.requests(FAMILY, '2026-12-16')).map((r) => r.id)).toEqual(['P2', 'P1']);
    expect((await read.requests(FAMILY, '9999-12-31')).map((r) => r.id)).toEqual(['P1']);
    await read.putIfNewer(request('P1', { version: 2, status: 'accepted' }));
    expect(db.sortKeys('read').filter((sk) => sk.endsWith('P1'))).toEqual(['REQUEST#P1']);
  });
});

import type { StarEntry } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { MAX_REWARDS } from '../src/domain/rewards.ts';
import { daily, FAMILY, members, setup, WED, type Person } from './helpers.ts';

type Redeemed = { outcome: string; requestId: string | null; balance: number };
type T = Awaited<ReturnType<typeof withStars>>;

const THU = '2026-12-24';

const withStars = async () => {
  const t = await setup();
  const stars = async (memberId: string) => {
    const found = (await t.repo.balances(FAMILY)).find((b) => b.id === memberId);
    return found ? { total: found.total, reserved: found.reserved } : { total: 0, reserved: 0 };
  };
  const history = async (memberId: string): Promise<StarEntry[]> => (await t.repo.statement(FAMILY, { memberId, limit: 100 })).reverse();
  return {
    ...t,
    stars,
    history,
    lines: async (memberId: string) => (await history(memberId)).map((e) => `${e.movement} ${e.amount} ${e.label}`),
    give: (memberId: string, amount: number, reason = 'Ajudou a avó', person: Person = 'jessica') => t.send<{ balance: number }>(person, 'AdjustStars', { memberId, amount, reason }),
    reward: async (body: object = {}) => (await t.send<{ rewardId: string }>('jessica', 'SaveReward', { title: 'Escolher o filme', cost: 10, ...body })).body.result.rewardId,
    redeem: (person: Person, rewardId: string, memberId: string, expectedCost = 10) => t.send<Redeemed>(person, 'RedeemReward', { rewardId, memberId, expectedCost }),
    decide: (person: Person, requestId: string | null, decision: string) => t.send(person, 'DecideRewardRequest', { requestId, decision }),
    key: async (who: string, index = 0) => (await t.day()).of(who)[index]?.occurrenceKey as string,
  };
};

describe('RF-TAR-ESTRELA-001 Dar estrelas a uma tarefa', () => {
  it('[RF-TAR-ESTRELA-001] C01 C02 the board shows the value; without it, 0', async () => {
    const t = await withStars();
    await t.routine('guilherme', { title: 'Arrumar a cama', memberIds: ['maya'], stars: 2 });
    await t.routine('guilherme', { title: 'Escovar', memberIds: ['maya'] });
    expect((await t.day()).of('maya').map((o) => o.stars)).toEqual([2, 0]);
  });

  it('[RF-TAR-ESTRELA-001] C03 from 0 to 10', async () => {
    const t = await withStars();
    expect((await t.send('guilherme', 'CreateChore', { title: 'X', assignment: members('maya'), stars: 11 })).status).toBe(400);
  });

  it('[RF-TAR-ESTRELA-001] C04 a new value counts for the next ones, and undoing gives back what came in', async () => {
    const t = await withStars();
    const id = await t.routine('guilherme', { title: 'Cama', memberIds: ['maya'], stars: 2 });
    const first = await t.key('maya');
    await t.mark('guilherme', first);
    t.goTo(THU);
    await t.update('guilherme', id, { stars: 5 }, { occurrenceKey: await t.key('maya') });
    await t.mark('guilherme', await t.key('maya'));
    expect(await t.lines('maya')).toEqual(['earned 2 Cama', 'earned 5 Cama']);
    expect((await t.act('guilherme', 'Reopen', first)).body.result.starsReversed).toBe(2);
    expect(await t.stars('maya')).toEqual({ total: 5, reserved: 0 });
  });
});

describe('RF-TAR-ESTRELA-002 Ganhar estrelas', () => {
  it('[RF-TAR-ESTRELA-002] C01 C02 done adds them and undone takes them away, each one in a new line', async () => {
    const t = await withStars();
    await t.give('maya', 8);
    await t.routine('guilherme', { title: 'Arrumar a cama', memberIds: ['maya'], stars: 2 });
    const key = await t.key('maya');
    expect((await t.mark('jessica', key)).body.result.starsEarned).toBe(2);
    expect(await t.stars('maya')).toEqual({ total: 10, reserved: 0 });
    await t.act('jessica', 'Reopen', key);
    await t.act('jessica', 'Reopen', key);
    expect(await t.stars('maya')).toEqual({ total: 8, reserved: 0 });
    expect(await t.lines('maya')).toEqual(['adjusted 8 Ajudou a avó', 'earned 2 Arrumar a cama', 'reversed -2 Arrumar a cama']);
    expect((await t.history('maya'))[1]).toMatchObject({ at: `${WED}T15:00:00.000Z`, actorMemberId: 'jessica' });
    const [, earned] = t.events('StarsChanged');
    expect(earned).toMatchObject({ aggregateid: 'maya', data: { memberId: 'maya', amount: 2, kind: 'earned' } });
    // The projector finds the line by the id of the event.
    expect((await t.history('maya'))[1]?.id).toBe(`maya~${earned?.id}`);
  });

  it('[RF-TAR-ESTRELA-002] C03 two devices at once: they come in once', async () => {
    const t = await withStars();
    await t.routine('guilherme', { title: 'Cama', memberIds: ['maya'], stars: 2 });
    const key = await t.key('maya');
    const replies = await Promise.all([t.mark('jessica', key), t.mark('guilherme', key)]);
    expect(replies.map((r) => r.body.result.starsEarned).sort()).toEqual([0, 2]);
    expect(await t.lines('maya')).toEqual(['earned 2 Cama']);
  });

  it('[RF-TAR-ESTRELA-002] C04 an open one gives to whoever did it, and they move with the credit', async () => {
    const t = await withStars();
    await t.chore('jessica', { title: 'Regar', assignment: { kind: 'open' }, date: WED, stars: 3 });
    const key = (await t.day()).open[0]?.occurrenceKey as string;
    await t.mark('theo', key);
    expect((await t.stars('theo')).total).toBe(3);
    expect((await t.mark('jessica', key, { completedBy: 'maya' })).body.result.starsEarned).toBe(3);
    expect([(await t.stars('theo')).total, (await t.stars('maya')).total]).toEqual([0, 3]);
    await t.act('jessica', 'Reopen', key);
    expect((await t.stars('maya')).total).toBe(0);
  });

  it('[RF-TAR-ESTRELA-002] C05 skipped or not done takes nothing', async () => {
    const t = await withStars();
    await t.routine('guilherme', { title: 'Cama', memberIds: ['maya'], stars: 2 });
    await t.act('guilherme', 'Skip', await t.key('maya'));
    t.goTo(THU);
    expect(await t.history('maya')).toEqual([]);
  });

  it('[RF-TAR-ESTRELA-002] C06 undone after spending: below zero, and the redemption stays', async () => {
    const t = await withStars();
    await t.routine('guilherme', { title: 'Cama', memberIds: ['maya'], stars: 10 });
    await t.mark('jessica', await t.key('maya'));
    await t.redeem('jessica', await t.reward(), 'maya');
    await t.act('jessica', 'Reopen', await t.key('maya'));
    expect(await t.stars('maya')).toEqual({ total: -10, reserved: 0 });
    expect(await t.lines('maya')).toEqual(['earned 10 Cama', 'redeemed -10 Escolher o filme', 'reversed -10 Cama']);
  });
});

describe('RF-TAR-ESTRELA-004 Criar e editar recompensas', () => {
  it('[RF-TAR-ESTRELA-004] C01 for some members, or for everybody', async () => {
    const t = await withStars();
    const reply = await t.send<{ rewardId: string }>('jessica', 'SaveReward', { title: 'Escolher o filme de sexta', icon: 'film', cost: 10, memberIds: ['theo', 'maya'] });
    const { rewardId } = reply.body.result;
    expect(reply.body.versions).toEqual([{ aggregateId: `reward/${rewardId}`, version: 1 }]);
    await t.reward({ title: 'Sorvete' });
    expect((await t.repo.rewards(FAMILY)).map((r) => r.memberIds)).toEqual([['theo', 'maya'], null]);
    expect(t.events('RewardSaved')[0]?.data).toEqual({ rewardId, cost: 10 });
    expect((await t.send('jessica', 'SaveReward', { title: 'X', cost: 1, memberIds: ['nobody'] })).status).toBe(404);
  });

  it('[RF-TAR-ESTRELA-004] C02 the title and the cost are required, inside the limits', async () => {
    const t = await withStars();
    for (const body of [{ cost: 10 }, { title: 'X' }, { title: '', cost: 10 }, { title: 'X', cost: 0 }, { title: 'X', cost: 1001 }]) expect((await t.send('jessica', 'SaveReward', body)).status).toBe(400);
    for (let i = 0; i < MAX_REWARDS; i += 1) await t.reward({ title: `R${i}` });
    expect((await t.send('jessica', 'SaveReward', { title: 'Mais uma', cost: 1 })).body).toMatchObject({ status: 422, code: 'too-many-rewards' });
  });

  it('[RF-TAR-ESTRELA-004] C03 the new cost is for the next redemption', async () => {
    const t = await withStars();
    await t.give('maya', 30);
    const rewardId = await t.reward();
    await t.redeem('jessica', rewardId, 'maya');
    const edit = (expectedVersion?: number) => t.send('guilherme', 'SaveReward', { rewardId, title: 'Escolher o filme', cost: 15, ...(expectedVersion ? { expectedVersion } : {}) });
    expect((await edit(1)).status).toBe(200);
    expect((await edit(1)).body).toMatchObject({ status: 409, code: 'version-conflict' });
    expect((await edit()).status).toBe(400);
    // The cost the person saw is not the one of now.
    expect((await t.redeem('jessica', rewardId, 'maya', 10)).body).toMatchObject({ status: 409, code: 'reward-changed' });
    await t.redeem('jessica', rewardId, 'maya', 15);
    expect((await t.lines('maya')).slice(1)).toEqual(['redeemed -10 Escolher o filme', 'redeemed -15 Escolher o filme']);
  });

  it('[RF-TAR-ESTRELA-004] C04 deleting cancels what waits, gives the stars back and keeps the redemptions', async () => {
    const t = await withStars();
    await t.give('theo', 25);
    const [film, icecream] = [await t.reward(), await t.reward({ title: 'Sorvete' })];
    await t.redeem('jessica', film, 'theo');
    await t.redeem('theo', film, 'theo');
    expect(await t.stars('theo')).toEqual({ total: 15, reserved: 10 });
    expect((await t.send('jessica', 'DeleteReward', { rewardId: film })).status).toBe(200);
    expect(await t.stars('theo')).toEqual({ total: 15, reserved: 0 });
    expect(await t.repo.requests(FAMILY, WED)).toEqual([]);
    expect((await t.repo.rewards(FAMILY)).map((r) => r.id)).toEqual([icecream]);
    expect(await t.lines('theo')).toEqual(['adjusted 25 Ajudou a avó', 'redeemed -10 Escolher o filme']);
    expect((await t.redeem('theo', film, 'theo')).body).toMatchObject({ status: 404, code: 'reward-not-found' });
  });

  it('[RF-TAR-ESTRELA-004] C04 a request made at the same moment is cancelled too, whichever comes first', async () => {
    const t = await withStars();
    await t.give('theo', 25);
    const first = await t.reward();
    // The request is stored after the deletion has read what waits.
    t.repo.beforeNextCommit = () => t.redeem('theo', first, 'theo');
    expect((await t.send('jessica', 'DeleteReward', { rewardId: first })).status).toBe(200);
    expect(await t.repo.requests(FAMILY, WED)).toEqual([]);
    expect(await t.stars('theo')).toEqual({ total: 25, reserved: 0 });

    const second = await t.reward();
    // The reward is deleted after the request has read it.
    t.repo.beforeNextCommit = () => t.send('jessica', 'DeleteReward', { rewardId: second });
    expect((await t.redeem('theo', second, 'theo')).body).toMatchObject({ status: 404, code: 'reward-not-found' });
    expect(await t.stars('theo')).toEqual({ total: 25, reserved: 0 });
  });

  it('only adults create, change and delete', async () => {
    const t = await withStars();
    const rewardId = await t.reward();
    expect((await t.send('theo', 'SaveReward', { title: 'Videogame', cost: 1 })).body.code).toBe('adult-required');
    expect((await t.send('theo', 'DeleteReward', { rewardId })).body.code).toBe('adult-required');
  });
});

describe('RF-TAR-ESTRELA-005 Resgatar uma recompensa', () => {
  const asked = async (t: T, stars = 15) => {
    await t.give('theo', stars);
    const rewardId = await t.reward();
    const reply = await t.redeem('theo', rewardId, 'theo');
    return { rewardId, reply, requestId: reply.body.result?.requestId };
  };

  it('[RF-TAR-ESTRELA-005] C01 the adult redeems, for anyone it is for', async () => {
    const t = await withStars();
    await t.give('maya', 12);
    const rewardId = await t.reward({ memberIds: ['maya'] });
    expect((await t.redeem('guilherme', rewardId, 'maya')).body).toMatchObject({ aggregateId: rewardId, result: { outcome: 'redeemed', requestId: null, balance: 2 } });
    expect(t.events('RewardRedeemed')[0]?.data).toEqual({ rewardId, memberId: 'maya', cost: 10 });
    expect((await t.redeem('guilherme', rewardId, 'theo')).body).toMatchObject({ status: 422, code: 'reward-not-for-member' });
  });

  it('[RF-TAR-ESTRELA-005] C02 the dependent asks: the stars are held and nothing is spent', async () => {
    const t = await withStars();
    const { rewardId, reply, requestId } = await asked(t);
    expect(reply.body.result).toEqual({ outcome: 'requested', requestId: expect.any(String), balance: 5 });
    expect(await t.stars('theo')).toEqual({ total: 15, reserved: 10 });
    expect(await t.lines('theo')).toHaveLength(1);
    expect(t.events('RewardRequested')[0]?.data).toEqual({ requestId, rewardId, memberId: 'theo' });
    expect((await t.redeem('theo', rewardId, 'theo')).body).toMatchObject({ status: 409, code: 'already-requested' });
    expect((await t.redeem('theo', rewardId, 'maya')).body).toMatchObject({ status: 403, code: 'dependent-own-stars-only' });
    // What is held is not there for another reward, even one an adult redeems.
    expect((await t.redeem('jessica', rewardId, 'theo')).body.code).toBe('insufficient-stars');
  });

  it('[RF-TAR-ESTRELA-005] C03 accepted it is spent; declined they come back; one answer only', async () => {
    const t = await withStars();
    const { rewardId, requestId } = await asked(t);
    expect((await t.decide('theo', requestId as string, 'accept')).body.code).toBe('adult-required');
    expect((await t.decide('jessica', requestId as string, 'decline')).body.aggregateId).toBe(requestId);
    expect(await t.stars('theo')).toEqual({ total: 15, reserved: 0 });
    expect(await t.repo.requests(FAMILY, WED)).toMatchObject([{ status: 'declined', decidedBy: 'jessica' }]);
    expect((await t.decide('guilherme', requestId as string, 'accept')).body).toMatchObject({ status: 409, code: 'request-decided' });

    const again = (await t.redeem('theo', rewardId, 'theo')).body.result.requestId;
    await t.decide('guilherme', again, 'accept');
    expect(await t.stars('theo')).toEqual({ total: 5, reserved: 0 });
    expect((await t.history('theo')).at(-1)).toMatchObject({ movement: 'redeemed', amount: -10, label: 'Escolher o filme', actorMemberId: 'guilherme' });
    expect(t.events('RewardRedeemed')[0]).toMatchObject({ aggregateid: again });
    expect((await t.decide('guilherme', 'nada', 'accept')).status).toBe(404);
  });

  it('[RF-TAR-ESTRELA-005] C03 a task undone after the request: there is no longer enough to accept', async () => {
    const t = await withStars();
    const { requestId } = await asked(t);
    await t.give('theo', -8, 'Lançado por engano');
    expect((await t.decide('jessica', requestId as string, 'accept')).body).toMatchObject({ status: 422, code: 'insufficient-stars' });
    expect((await t.decide('jessica', requestId as string, 'decline')).status).toBe(200);
  });

  it('[RF-TAR-ESTRELA-005] C04 says how many are missing', async () => {
    const t = await withStars();
    await t.give('maya', 6);
    expect((await t.redeem('jessica', await t.reward(), 'maya')).body).toMatchObject({ status: 422, code: 'insufficient-stars', detail: 'Faltam 4 estrelas para esta recompensa.', errors: [{ pointer: '/memberId', detail: 'balance 6' }] });
    expect(await t.stars('maya')).toEqual({ total: 6, reserved: 0 });
  });

  it('[RF-TAR-ESTRELA-005] C05 two at the same time, with stars for one', async () => {
    const t = await withStars();
    await t.give('maya', 12);
    const rewardId = await t.reward();
    const replies = await Promise.all([t.redeem('jessica', rewardId, 'maya'), t.redeem('guilherme', rewardId, 'maya')]);
    expect(replies.map((r) => r.status).sort()).toEqual([200, 422]);
    expect((await t.stars('maya')).total).toBe(2);
  });
});

describe('RF-TAR-ESTRELA-006 Dar ou tirar estrelas', () => {
  it('[RF-TAR-ESTRELA-006] C01 C02 with a reason and who did it; a correction is a new line', async () => {
    const t = await withStars();
    const reply = await t.give('theo', 5);
    expect(reply.body).toMatchObject({ aggregateId: 'theo', result: { balance: 5 } });
    expect((await t.give('theo', -2, 'Lançado por engano', 'guilherme')).body.result.balance).toBe(3);
    expect((await t.history('theo')).map(({ movement, amount, label, actorMemberId }) => [movement, amount, label, actorMemberId])).toEqual([
      ['adjusted', 5, 'Ajudou a avó', 'jessica'],
      ['adjusted', -2, 'Lançado por engano', 'guilherme'],
    ]);
    // The reason is text of the family: it does not leave in the event.
    expect(JSON.stringify(t.events('StarsChanged'))).not.toContain('avó');
  });

  it('[RF-TAR-ESTRELA-006] from 1 to 100 at a time, with a reason', async () => {
    const t = await withStars();
    for (const [amount, reason] of [[0, 'x'], [101, 'x'], [-101, 'x'], [1, '']] as const) expect((await t.give('theo', amount, reason)).status, `${amount}`).toBe(400);
    expect((await t.give('nobody', 1)).status).toBe(404);
  });

  it('[RF-TAR-ESTRELA-006] C03 a dependent is refused', async () => {
    const t = await withStars();
    expect((await t.give('theo', 5, 'Quero', 'theo')).body).toMatchObject({ status: 403, code: 'adult-required' });
  });
});

it('a routine that everybody has gives each one their own', async () => {
  const t = await withStars();
  await t.routine('guilherme', { title: 'Mesa', memberIds: ['theo', 'maya'], recurrence: daily, stars: 1 });
  await t.mark('theo', await t.key('theo'));
  expect([(await t.stars('theo')).total, (await t.stars('maya')).total]).toEqual([1, 0]);
});

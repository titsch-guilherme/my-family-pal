import { applyFamilyEvent, copySks, mainSk, occurrenceKey, type AnyDoc, type CalendarEvent, type FamilyDirectory, type TaskSeries } from '@mfp/servico-tarefas-e-calendario-shared';
import { itemOf } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';
import type { StoredItem } from '@mfp/service-kit/data-erasure';
import { describe, expect, it } from 'vitest';
import { leaveShared, withoutMember } from '../src/application/member-erasure.ts';
import { daily, FAMILY, members, setup, WED, weekly } from './helpers.ts';

const THU = '2026-12-24';

/** The family and the erasure of a member as the Lambda does it: the commits first, and then item by item. */
const family = async () => {
  const t = await setup();
  let ids = 0;
  const leave = leaveShared({ repo: t.repo, directory: t.members, clock: { now: t.now }, ids: { next: () => `N${String((ids += 1)).padStart(25, '0')}` } });
  const gone = async (memberId: string) => {
    const before = (await t.members.get(FAMILY)) as FamilyDirectory;
    t.members.families.set(FAMILY, applyFamilyEvent(before, 'MemberRemoved', { memberId }, t.now().toISOString()) as FamilyDirectory);
  };
  const erase = async (memberId: string) => {
    await leave(FAMILY, memberId);
    for (const [key, doc] of t.repo.docs) {
      const item = itemOf(doc, mainSk(doc.kind, doc.id)) as unknown as StoredItem;
      const left = withoutMember(item, memberId);
      if (!left) t.repo.docs.delete(key);
      else if (left !== item) {
        const { PK: _pk, SK: _sk, entity: _entity, ...next } = left;
        t.repo.docs.set(key, next as unknown as AnyDoc);
      }
    }
  };
  const doc = <D extends AnyDoc>(kind: D['kind'], id: string) => t.repo.docs.get(`${FAMILY}|${kind}|${id}`) as D | undefined;
  const key = (seriesId: string, date: string | null, memberId: string | null) => occurrenceKey({ seriesId, date, memberId, dayPart: null });
  return { ...t, erase, leave: async (memberId: string) => (await gone(memberId), erase(memberId)), gone, task: (id: string) => doc<TaskSeries>('TASK', id) as TaskSeries, doc, key };
};

const chore = (title: string, more: object = {}) => ({ title, assignment: members('theo'), ...more });

describe('[RNF-PRIV-006] [RN-TAR-CHORE-015] a member who is no longer in the family (TAR-P-18)', () => {
  it('their routines end, and one of several members goes on with the others', async () => {
    const t = await family();
    const own = await t.routine('guilherme', { title: 'Escovar os dentes', memberIds: ['theo'] });
    const shared = await t.routine('guilherme', { title: 'Arrumar a cama', memberIds: ['theo', 'maya'] });
    await t.mark('guilherme', occurrenceKey({ seriesId: own, date: WED, memberId: 'theo', dayPart: 'morning' }));
    await t.mark('guilherme', occurrenceKey({ seriesId: shared, date: WED, memberId: 'maya', dayPart: 'morning' }));
    await t.leave('theo');
    expect(t.task(own)).toMatchObject({ deleted: true, title: '-' });
    expect(t.task(shared)).toMatchObject({ deleted: false, assignment: members('maya') });
    expect((await t.day()).list('maya')).toEqual(['Arrumar a cama: done']);
    expect(t.events('TaskDeleted').map((e) => e.data)).toEqual([{ seriesId: own, scope: 'all' }]);
  });

  it('a chore that was only theirs is for anyone, and one they had done goes away', async () => {
    const t = await family();
    const waiting = await t.chore('guilherme', chore('Trocar a lâmpada', { date: WED }));
    const done = await t.chore('guilherme', chore('Lavar o carro', { date: WED }));
    await t.mark('theo', t.key(done, WED, 'theo'));
    await t.leave('theo');
    expect((await t.day()).open.map((o) => `${o.title}: ${o.state}`)).toEqual(['Trocar a lâmpada: todo']);
    expect(t.task(done).deleted).toBe(true);
    expect((await t.mark('jessica', t.key(waiting, WED, null))).body.result.occurrence.state).toBe('done');
    expect(t.events('TaskUpdated').map((e) => e.data)).toEqual([{ seriesId: waiting, scope: 'thisAndFollowing' }]);
  });

  it('a chore that repeats is for anyone from the time nobody did, with what was changed in the next ones, and no old days come back', async () => {
    const t = await family();
    const trash = await t.chore('guilherme', chore('Tirar o lixo', { date: WED, recurrence: { ...daily, timeZone: 'America/Sao_Paulo' }, time: `${WED}T22:00:00.000Z` }));
    await t.update('guilherme', trash, { title: 'Tirar o lixo reciclável' }, { scope: 'this', occurrenceKey: t.key(trash, '2026-12-26', 'theo') });
    t.goTo(THU);
    await t.mark('theo', t.key(trash, THU, 'theo'));
    await t.leave('theo');
    expect(t.task(trash)).toMatchObject({ assignment: { kind: 'open' }, date: '2026-12-25', time: '2026-12-25T22:00:00Z', memberEnds: {} });
    const titles = async (date: string) => (await t.day(date)).open.map((o) => o.title);
    expect([await titles(WED), await titles('2026-12-26'), await titles('2026-12-27')]).toEqual([[], ['Tirar o lixo reciclável'], ['Tirar o lixo']]);
  });

  it('the time going on and not done yet stays as it is, for anyone', async () => {
    const t = await family();
    const plants = await t.chore('guilherme', chore('Regar as plantas', { date: '2026-12-21', recurrence: weekly('MO') }));
    await t.leave('theo');
    expect(t.task(plants).date).toBe('2026-12-21');
    expect((await t.day()).open.map((o) => `${o.title}: ${o.state}`)).toEqual(['Regar as plantas: pending']);
  });

  it('after completion, the open time is for anyone', async () => {
    const t = await family();
    const filter = await t.chore('guilherme', chore('Limpar o filtro', { date: WED, recurrence: { mode: 'afterCompletion', delay: { unit: 'week', interval: 1 } } }));
    await t.mark('theo', occurrenceKey({ seriesId: filter, date: WED, link: 0, memberId: 'theo', dayPart: null }));
    await t.leave('theo');
    expect(t.task(filter)).toMatchObject({ assignment: { kind: 'open' }, chain: { open: { n: 1, date: '2026-12-30' } } });
    expect((await t.day('2026-12-30')).open.map((o) => o.title)).toEqual(['Limpar o filtro']);
  });

  it('a chore of several, where only they were missing, is finished', async () => {
    const t = await family();
    const both = await t.chore('guilherme', chore('Guardar os brinquedos', { assignment: members('theo', 'maya'), date: WED }));
    await t.mark('guilherme', t.key(both, WED, 'maya'));
    await t.leave('theo');
    expect(t.task(both)).toMatchObject({ finished: true, assignment: members('maya') });
  });

  it('when the others had ended before, their part stays and what was left is another chore, for anyone', async () => {
    const t = await family();
    const dishes = await t.chore('guilherme', chore('Lavar a louça', { assignment: members('theo', 'jessica'), date: '2026-12-21', recurrence: daily }));
    await t.mark('jessica', t.key(dishes, '2026-12-22', 'jessica'), { date: '2026-12-22' });
    t.repo.docs.set(`${FAMILY}|TASK|${dishes}`, { ...t.task(dishes), memberEnds: { jessica: WED } });
    await t.leave('theo');
    const series = (await t.repo.activeTasks(FAMILY)).filter((s) => s.title === 'Lavar a louça');
    expect(series.map((s) => [s.assignment, s.follows])).toEqual([[members('jessica'), null], [{ kind: 'open' }, dishes]]);
    expect((await t.day('2026-12-22')).list('jessica')).toEqual(['Lavar a louça: done']);
    expect((await t.day()).open.map((o) => o.title)).toEqual(['Lavar a louça']);
  });

  it('a rotation goes on with the same turns, and with nobody left it is for anyone', async () => {
    const t = await family();
    const table = await t.chore('guilherme', chore('Pôr a mesa', { assignment: { kind: 'rotation', memberIds: ['theo', 'jessica'] }, date: WED, recurrence: daily }));
    await t.leave('theo');
    expect(t.task(table).version).toBe(1);
    expect((await t.day(THU)).list('jessica')).toEqual(['Pôr a mesa: todo']);
    await t.leave('jessica');
    expect(t.task(table).assignment).toEqual({ kind: 'open' });
  });

  it('what they did in a chore of anyone stays handled without saying by whom, and what they had taken is free again', async () => {
    const t = await family();
    const done = await t.chore('guilherme', chore('Varrer a sala', { assignment: { kind: 'open' }, date: WED, recurrence: daily }));
    const taken = await t.chore('guilherme', chore('Comprar pão', { assignment: { kind: 'open' }, date: WED }));
    await t.mark('theo', t.key(done, WED, null));
    await t.act('theo', 'Claim', t.key(taken, WED, null));
    await t.leave('theo');
    const open = (await t.day()).open;
    expect(open.map((o) => `${o.title}: ${o.state}`).sort()).toEqual(['Comprar pão: todo', 'Varrer a sala: skipped']);
    expect(JSON.stringify([...t.repo.docs.values()].filter((d) => d.kind === 'MARK').map(({ completion, claimedBy }: any) => [completion, claimedBy]))).not.toContain('theo');
  });

  it('their stars, requests and days go; a reward stays with the others, and one only for them goes', async () => {
    const t = await family();
    const reward = async (title: string, memberIds: string[]) => (await t.send<{ rewardId: string }>('guilherme', 'SaveReward', { title, cost: 1, memberIds })).body.result.rewardId;
    const [both, own] = [await reward('Cinema', ['theo', 'maya']), await reward('Bicicleta', ['theo'])];
    const beds = await t.chore('guilherme', chore('Arrumar o quarto', { date: WED, stars: 3 }));
    await t.mark('theo', t.key(beds, WED, 'theo'));
    await t.send('guilherme', 'AdjustStars', { memberId: 'maya', amount: 2, reason: 'Ajuda' });
    await t.send('theo', 'RequestReward', { rewardId: both });
    await t.leave('theo');
    const kinds = [...t.repo.docs.values()].map((d) => d.kind);
    expect(kinds.filter((k) => ['REQUEST', 'DAYDONE', 'MARK'].includes(k))).toEqual([]);
    expect([...t.repo.docs.values()].flatMap((d) => (d.kind === 'BALANCE' ? [d.id] : d.kind === 'STAR' ? [d.memberId] : []))).toEqual(['maya', 'maya']);
    expect(await t.repo.rewards(FAMILY)).toEqual([expect.objectContaining({ id: both, memberIds: ['maya'] })]);
    expect(t.events('RewardDeleted').map((e) => e.data)).toEqual([{ rewardId: own }]);
  });

  it('[RN-TAR-CALENDARIO-006] the events stay without them, and one only of theirs is still seen by the adults alone', async () => {
    const t = await family();
    const event = async (title: string, memberIds: string[]) =>
      (await t.send<{ eventId: string }>('guilherme', 'CreateEvent', { title, memberIds, when: { allDay: true, startDate: THU }, timeZone: 'America/Sao_Paulo' })).body.result.eventId;
    const [own, both, all] = [await event('Consulta', ['theo']), await event('Cinema', ['theo', 'maya']), await event('Natal', [])];
    await t.leave('theo');
    const people = (id: string) => t.doc<CalendarEvent>('CALEVENT', id)?.memberIds;
    expect([people(own), people(both), people(all)]).toEqual([['guilherme', 'jessica'], ['maya'], []]);
    expect(t.events('CalendarEventUpdated')).toHaveLength(2);
  });

  it('a second delivery changes nothing, and nothing of the others changes', async () => {
    const t = await family();
    await t.chore('guilherme', chore('Trocar a lâmpada', { date: WED }));
    await t.routine('guilherme', { title: 'Leitura', memberIds: ['theo', 'guilherme'] });
    const other = await t.routine('jessica', { title: 'Yoga', memberIds: ['jessica'] });
    await t.leave('theo');
    const after = JSON.stringify([...t.repo.docs]);
    const sent = t.repo.outbox.length;
    await t.erase('theo');
    expect(JSON.stringify([...t.repo.docs])).toBe(after);
    expect(t.repo.outbox).toHaveLength(sent);
    expect(t.task(other).version).toBe(1);
  });
});

describe('[RNF-PRIV-006] items the documents do not show', () => {
  const item = (SK: string, more: object = {}) => ({ PK: 'FAMILY#F1', SK, version: 1, ...more }) as StoredItem;

  it('the events of the outbox about them go, and the ones of others stay', () => {
    const event = (data: object) => withoutMember(item('EVENT#1', { detail: { data } }), 'M1');
    expect([event({ memberId: 'M1' }), event({ completedBy: 'M1', occurrenceKey: 'S~2026-12-23~open' }), event({ occurrenceKey: 'S~2026-12-23~M1' })]).toEqual([undefined, undefined, undefined]);
    expect(event({ completedBy: 'M2', occurrenceKey: 'S~2026-12-23~M2' })).toBeDefined();
    expect(withoutMember(item('PENDING#x', { startedBy: 'M1' }), 'M1')).toBeUndefined();
    expect(withoutMember(item('ASKED#waiting#R1', { memberId: 'M1' }), 'M1')).toBeUndefined();
  });

  it('the copy by day of a mark goes when the mark is no longer shown on that day', () => {
    const id = 'S~2026-12-23~open';
    const mark = (date: string) => ({ kind: 'MARK', id, completion: { countsFor: 'M1', markedBy: 'M1', completedAt: '', date }, skip: null, claimedBy: null });
    const early = item(`SHOWN#2026-12-21#${id}`, mark('2026-12-21'));
    const late = item(`SHOWN#2026-12-26#${id}`, mark('2026-12-26'));
    expect(withoutMember(early, 'M1')).toBeUndefined();
    const left = withoutMember(late, 'M1') as StoredItem;
    expect(left).toMatchObject({ SK: late.SK, completion: null, skip: { on: '2026-12-26' }, version: 2 });
    expect(copySks(left as never)).toEqual([late.SK]);
  });
});

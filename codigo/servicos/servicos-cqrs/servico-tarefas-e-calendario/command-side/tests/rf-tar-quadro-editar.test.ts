import { copySks } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { daily, FAMILY, members, setup, WED, weekly } from './helpers.ts';

const MON = '2026-12-21';
const TUE = '2026-12-22';
const THU = '2026-12-24';
type T = Awaited<ReturnType<typeof setup>>;
type Who = 'guilherme' | 'jessica';

const keyOn = async (t: T, date: string, who = 'guilherme', index = 0) => (await t.day(date)).of(who)[index]?.occurrenceKey as string;
const titles = async (t: T, date: string, who = 'guilherme') => (await t.day(date)).list(who);

/** "Levar o lixo" every Monday, since 14 December; today is Wednesday 23. */
const trash = async (body: object = {}) => {
  const t = await setup();
  t.goTo('2026-12-14');
  const id = await t.chore('guilherme', { title: 'Lixo', date: '2026-12-14', recurrence: weekly('MO'), ...body });
  await t.mark('guilherme', await keyOn(t, '2026-12-14'));
  t.goTo(WED);
  return { ...t, id };
};

describe('RF-TAR-QUADRO-007 Editar uma tarefa', () => {
  it('[RF-TAR-QUADRO-007] C01 Só esta vez', async () => {
    const t = await trash();
    const occurrenceKey = await keyOn(t, '2026-12-28');
    const reply = await t.update('jessica', t.id, { date: '2026-12-29', title: 'Lixo e reciclagem' }, { scope: 'this', occurrenceKey });
    expect([reply.status, reply.body.result]).toEqual([200, { seriesId: t.id, newSeriesId: null }]);
    expect(await titles(t, '2026-12-28')).toEqual([]);
    expect((await t.day('2026-12-29')).of('guilherme')).toMatchObject([{ title: 'Lixo e reciclagem', date: '2026-12-29', originalDate: '2026-12-28', occurrenceKey }]);
    expect(await titles(t, '2027-01-04')).toEqual(['Lixo: todo']);
    expect(await titles(t, '2026-12-14')).toEqual(['Lixo: done']);
    // Done on the new day, with the key it always had.
    t.goTo('2026-12-30');
    expect(await titles(t, '2026-12-30')).toEqual(['Lixo e reciclagem: pending']);
    expect((await t.mark('guilherme', occurrenceKey)).body.result.occurrence.state).toBe('done');
    expect(t.events('TaskUpdated').map((e) => e.data)).toEqual([{ seriesId: t.id, scope: 'this' }]);
  });

  it('[RF-TAR-QUADRO-007] C05 Tarefa marcada enquanto era editada: nada muda, também quando a marca muda a versão (TAR-P-28)', async () => {
    const again = { mode: 'afterCompletion', delay: { unit: 'day', interval: 3 } };
    for (const recurrence of [weekly('WE'), again, null]) {
      const t = await setup();
      const id = await t.chore('guilherme', { title: 'Lixo', date: WED, ...(recurrence ? { recurrence } : {}) });
      const occurrenceKey = await keyOn(t, WED);
      const { version } = t.repo.docs.get(`${FAMILY}|TASK|${id}`) as { version: number };
      await t.mark('guilherme', occurrenceKey);
      const reply = await t.update('jessica', id, { title: 'Reciclagem' }, { scope: recurrence ? 'this' : 'thisAndFollowing', occurrenceKey, expectedVersion: version });
      expect([reply.status, reply.body.code]).toEqual([409, 'occurrence-handled']);
      expect(await titles(t, WED)).toEqual(['Lixo: done']);
    }
  });

  describe('an hour changed from this one on goes to the date the series starts', () => {
    const SP = 'America/Sao_Paulo';
    const zoned = { ...weekly('MO'), timeZone: SP };
    const dated = async (t: T, date: string) => (await t.day(date)).of('guilherme').map((o) => [o.date, o.time, o.state]);

    it('[RF-TAR-QUADRO-007] C02 an hour in a chore that is late: it is still late, and has the hour from then on', async () => {
      const t = await trash();
      const reply = await t.update('jessica', t.id, { time: '2026-12-21T22:00:00.000Z', recurrence: zoned }, { occurrenceKey: await keyOn(t, WED) });
      expect(reply.status).toBe(200);
      expect(await dated(t, WED)).toEqual([[MON, '2026-12-21T22:00:00Z', 'pending']]);
      expect(await dated(t, '2026-12-28')).toEqual([['2026-12-28', '2026-12-28T22:00:00Z', 'todo']]);
    });

    it('[RF-TAR-QUADRO-007] C02 without the hour, what was late stays late', async () => {
      const t = await trash({ time: '2026-12-14T22:00:00Z', recurrence: zoned });
      expect((await t.update('jessica', t.id, { time: null, recurrence: weekly('MO') }, { occurrenceKey: await keyOn(t, WED) })).status).toBe(200);
      expect(await dated(t, WED)).toEqual([[MON, null, 'pending']]);
    });

    it('[RF-TAR-QUADRO-007] C02 a late one that stops repeating is still late', async () => {
      for (const [changes, time] of [[{}, '2026-12-21T22:00:00Z'], [{ time: '2026-12-21T11:00:00.000Z' }, '2026-12-21T11:00:00Z']] as const) {
        const t = await trash({ time: '2026-12-14T22:00:00Z', recurrence: zoned });
        expect((await t.update('jessica', t.id, { recurrence: null, ...changes }, { occurrenceKey: await keyOn(t, WED) })).status).toBe(200);
        expect(await dated(t, WED)).toEqual([[MON, time, 'pending']]);
      }
    });

    it('[RF-TAR-QUADRO-007] C02 other days and another hour in a chore that is late', async () => {
      const t = await trash({ time: '2026-12-14T22:00:00Z', recurrence: zoned });
      const reply = await t.update('jessica', t.id, { time: '2026-12-21T11:00:00.000Z', recurrence: { ...weekly('TH'), timeZone: SP } }, { occurrenceKey: await keyOn(t, WED) });
      expect(reply.status).toBe(200);
      expect(await dated(t, THU)).toEqual([[THU, '2026-12-24T11:00:00Z', 'todo']]);
    });

    it('[RF-TAR-QUADRO-007] C02 the hour of one that had been moved only that time', async () => {
      const t = await trash({ time: '2026-12-14T22:00:00Z', recurrence: zoned });
      const occurrenceKey = await keyOn(t, '2026-12-28');
      await t.update('jessica', t.id, { date: '2026-12-29' }, { scope: 'this', occurrenceKey });
      expect((await t.update('jessica', t.id, { time: '2026-12-29T11:00:00.000Z' }, { occurrenceKey })).status).toBe(200);
      expect(await dated(t, '2026-12-29')).toEqual([['2026-12-29', '2026-12-29T11:00:00Z', 'todo']]);
      expect(await dated(t, '2027-01-04')).toEqual([['2027-01-04', '2027-01-04T11:00:00Z', 'todo']]);
    });

    it('[RF-TAR-QUADRO-007] C02 the hour from a day that went by, sent on that day or on the first one that changes', async () => {
      for (const sent of ['2026-12-14T11:00:00.000Z', '2026-12-21T11:00:00.000Z']) {
        const t = await trash({ time: '2026-12-14T22:00:00Z', recurrence: zoned });
        const reply = await t.update('jessica', t.id, { time: sent }, { occurrenceKey: `${t.id}~2026-12-14~guilherme` });
        expect(reply.status).toBe(200);
        expect(await dated(t, WED)).toEqual([[MON, '2026-12-21T11:00:00Z', 'pending']]);
      }
    });
  });

  it('only this: stays inside its cycle, and leaves alone what is done or over', async () => {
    const t = await trash();
    const [pending, coming] = [await keyOn(t, WED), await keyOn(t, '2026-12-28')];
    const code = async (occurrenceKey: string, changes: object) => (await t.update('jessica', t.id, changes, { scope: 'this', occurrenceKey })).body.code;
    expect(await code(coming, { date: '2027-01-04' })).toBe('date-outside-cycle');
    expect(await code(coming, { date: MON })).toBe('date-outside-cycle');
    expect(await code(pending, { date: TUE })).toBe('date-outside-cycle');
    expect(await code(coming, { date: null })).toBe('validation-failed');
    expect(await code(coming, { recurrence: weekly('TU') })).toBe('validation-failed');
    expect(await code(`${t.id}~2026-12-14~guilherme`, { title: 'X' })).toBe('occurrence-handled');
    expect(await code(pending, { date: THU })).toBeUndefined();
    expect([await titles(t, WED), await titles(t, THU)]).toEqual([[], ['Lixo: todo']]);
  });

  it('only this: other people, for one member or for the day', async () => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'Louça', memberIds: ['guilherme', 'jessica'] });
    const change = async (assignment: object, body: object = {}) => t.update('jessica', id, { assignment }, { scope: 'this', occurrenceKey: `${id}~${THU}~guilherme~morning`, ...body });
    await change(members('theo'), { memberScope: 'one' });
    const who = async (date: string) => {
      const day = await t.day(date);
      return day.members.filter((m) => day.of(m).length > 0);
    };
    expect([await who(THU), await who(WED)]).toEqual([['jessica', 'theo'], ['guilherme', 'jessica']]);
    await change(members('theo', 'jessica', 'maya'));
    expect(await who(THU)).toEqual(['jessica', 'theo', 'maya']);
    await change(members('maya'));
    expect(await who(THU)).toEqual(['maya']);
    expect((await change({ kind: 'open' })).status).toBe(400);
    const maya = (await t.day(THU)).of('maya')[0]?.occurrenceKey as string;
    t.goTo(THU);
    await t.mark('jessica', maya);
    expect(await titles(t, THU, 'maya')).toEqual(['Louça: done']);
  });

  it('only this: hour, parts of the day and an open chore', async () => {
    const t = await setup();
    const chore = await t.chore('guilherme', { title: 'Remédio', date: WED, time: '2026-12-23T23:30:00Z', recurrence: { ...daily, timeZone: 'America/New_York' } });
    const occurrenceKey = `${chore}~${THU}~guilherme`;
    await t.update('jessica', chore, { time: '2026-12-24T15:00:00Z', assignment: { kind: 'open' }, stars: 4 }, { scope: 'this', occurrenceKey });
    expect((await t.day(THU)).open).toMatchObject([{ time: '2026-12-24T15:00:00Z', stars: 4, open: true, memberId: null }]);
    expect((await t.day('2026-12-25')).of('guilherme')).toMatchObject([{ time: '2026-12-25T23:30:00Z', stars: 0 }]);
    const routine = await t.routine('guilherme', { title: 'Ração', dayParts: ['morning', 'evening'] });
    await t.update('jessica', routine, { dayParts: ['afternoon', 'evening'] }, { scope: 'this', occurrenceKey: `${routine}~${THU}~guilherme~morning` });
    const parts = async (date: string) => (await t.day(date)).of('guilherme').filter((o) => o.title === 'Ração').map((o) => o.dayPart);
    expect([await parts(THU), await parts('2026-12-25')]).toEqual([['afternoon', 'evening'], ['morning', 'evening']]);
  });

  it('[RF-TAR-QUADRO-007] C02 Desta em diante', async () => {
    const t = await trash();
    const reply = await t.update('jessica', t.id, { recurrence: weekly('TH'), title: 'Lixo novo' }, { occurrenceKey: await keyOn(t, WED) });
    const { newSeriesId } = reply.body.result;
    expect(newSeriesId).toEqual(expect.any(String));
    expect([await titles(t, THU), await titles(t, '2026-12-28'), await titles(t, '2026-12-31')]).toEqual([['Lixo novo: todo'], [], ['Lixo novo: todo']]);
    expect(await titles(t, WED)).toEqual([]);
    expect(await titles(t, '2026-12-14')).toEqual(['Lixo: done']);
    expect(reply.body.versions?.map((v) => v.aggregateId)).toEqual([`task/${t.id}`, `task/${newSeriesId}`]);
    expect(t.events('TaskUpdated')[0]?.data).toEqual({ seriesId: t.id, scope: 'thisAndFollowing', newSeriesId });
  });

  it('this and the next ones: a mark already made on the day or ahead is kept and not asked again', async () => {
    const t = await setup();
    t.goTo(TUE);
    const id = await t.routine('guilherme', { title: 'Dentes', memberIds: ['guilherme', 'jessica'], dayParts: ['morning', 'evening'] });
    t.goTo(WED);
    await t.mark('guilherme', `${id}~${WED}~guilherme~morning`);
    await t.act('jessica', 'Skip', `${id}~${THU}~jessica~morning`);
    await t.update('jessica', id, { title: 'Escovar' }, { occurrenceKey: `${id}~${WED}~guilherme~evening` });
    expect(await titles(t, TUE)).toEqual(['Dentes: blank', 'Dentes: blank']);
    expect(await titles(t, WED)).toEqual(['Dentes: done', 'Escovar: todo']);
    expect(await titles(t, THU, 'jessica')).toEqual(['Dentes: skipped', 'Escovar: todo']);
    expect(await titles(t, THU)).toEqual(['Escovar: todo', 'Escovar: todo']);
    // Undone, it is still there to be done, once.
    await t.act('guilherme', 'Reopen', `${id}~${WED}~guilherme~morning`);
    expect(await titles(t, WED)).toEqual(['Dentes: todo', 'Escovar: todo']);
  });

  it('this and the next ones: before anything happened, the same series changes', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Lixo', date: WED, recurrence: weekly('WE') });
    const occurrenceKey = `${id}~${WED}~guilherme`;
    const reply = await t.update('jessica', id, { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo'] }, date: THU, recurrence: daily }, { occurrenceKey });
    expect(reply.body.result.newSeriesId).toBeNull();
    expect([await titles(t, WED), await titles(t, THU, 'jessica'), await titles(t, '2026-12-25', 'theo')]).toEqual([[], ['Lixo: todo'], ['Lixo: todo']]);
  });

  it('this and the next ones: the rotation, the hour, the exceptions and who took it go on', async () => {
    const t = await setup();
    t.goTo(MON);
    const id = await t.chore('guilherme', { title: 'Louça', assignment: { kind: 'rotation', memberIds: ['guilherme', 'jessica', 'theo'] }, date: MON, time: '2026-12-21T23:30:00Z', recurrence: { ...daily, timeZone: 'America/New_York' } });
    t.goTo(WED);
    await t.update('guilherme', id, { title: 'Panelas', stars: 2 }, { scope: 'this', occurrenceKey: `${id}~2026-12-25~jessica` });
    await t.remove('guilherme', id, 'this', `${id}~2026-12-26~theo`);
    await t.update('guilherme', id, { title: 'Pratos' }, { occurrenceKey: `${id}~${WED}~theo` });
    const seen = async (date: string) => {
      const day = await t.day(date);
      return day.members.flatMap((m) => day.of(m).map((o) => [m, o.title, o.stars, o.time]));
    };
    expect(await seen(WED)).toEqual([['theo', 'Pratos', 0, '2026-12-23T23:30:00Z']]);
    expect(await seen(THU)).toEqual([['guilherme', 'Pratos', 0, '2026-12-24T23:30:00Z']]);
    // The title follows the last change; the stars given only that time stay.
    expect(await seen('2026-12-25')).toEqual([['jessica', 'Pratos', 2, '2026-12-25T23:30:00Z']]);
    expect(await seen('2026-12-26')).toEqual([]);

    const open = await t.chore('guilherme', { title: 'Plantas', assignment: { kind: 'open' }, date: TUE, recurrence: weekly('TU', 'WE') });
    await t.act('jessica', 'Claim', `${open}~${WED}~open`);
    await t.update('guilherme', open, { title: 'Regar' }, { occurrenceKey: `${open}~${WED}~open` });
    expect(await titles(t, WED, 'jessica')).toEqual(['Regar: todo']);
  });

  it('[RF-TAR-QUADRO-007] C03 Tarefa de vários membros', async () => {
    const t = await setup();
    t.goTo(TUE);
    const id = await t.routine('guilherme', { title: 'Fio dental', memberIds: ['guilherme', 'jessica'], dayParts: ['evening'] });
    t.goTo(WED);
    const occurrenceKey = `${id}~${WED}~guilherme~evening`;
    const reply = await t.update('guilherme', id, { dayParts: ['morning'] }, { occurrenceKey, memberScope: 'one' });
    const part = async (who: Who, date: string) => (await t.day(date)).of(who).map((o) => [o.dayPart, o.seriesId]);
    const { newSeriesId } = reply.body.result;
    expect([await part('guilherme', WED), await part('jessica', WED)]).toEqual([[['morning', newSeriesId]], [['evening', id]]]);
    expect(await part('guilherme', TUE)).toEqual([['evening', id]]);
    // The next change of what was left is for the one who is still there.
    await t.update('guilherme', id, { title: 'Fio' }, { occurrenceKey: `${id}~${WED}~jessica~evening`, memberScope: 'one' });
    expect([await titles(t, THU), await titles(t, THU, 'jessica')]).toEqual([['Fio dental: todo'], ['Fio: todo']]);
  });

  it('[RF-TAR-ROTINA-003] C02 Tirar um membro', async () => {
    const t = await setup();
    t.goTo(TUE);
    const id = await t.routine('guilherme', { title: 'Ler', memberIds: ['guilherme', 'jessica', 'maya'] });
    t.goTo(WED);
    const reply = await t.update('guilherme', id, { assignment: members('guilherme', 'jessica') }, { occurrenceKey: `${id}~${WED}~maya~morning` });
    expect(reply.status).toBe(200);
    for (const date of [WED, THU]) expect([await titles(t, date), await titles(t, date, 'jessica'), await titles(t, date, 'maya')]).toEqual([['Ler: todo'], ['Ler: todo'], []]);
    // The days before stay as they were.
    expect(await titles(t, TUE, 'maya')).toEqual(['Ler: blank']);
  });

  it('[RF-TAR-CHORE-007] C03 Trocar a vez', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Louça', assignment: { kind: 'rotation', memberIds: ['guilherme', 'jessica', 'theo'] }, date: WED, recurrence: daily });
    const who = async (date: string) => {
      const day = await t.day(date);
      return day.members.filter((m) => day.of(m).some((o) => o.date === date));
    };
    const reply = await t.update('jessica', id, { assignment: members('guilherme') }, { scope: 'this', occurrenceKey: `${id}~${THU}~jessica` });
    expect(reply.status).toBe(200);
    expect([await who(THU), await who('2026-12-25'), await who('2026-12-26'), await who('2026-12-27')]).toEqual([['guilherme'], ['theo'], ['guilherme'], ['jessica']]);
  });

  it('[RF-TAR-QUADRO-007] C04 Tarefa excluída enquanto era editada', async () => {
    const t = await trash();
    const occurrenceKey = await keyOn(t, '2026-12-28');
    await t.remove('guilherme', t.id, 'all');
    const before = t.repo.docs.size;
    const reply = await t.update('jessica', t.id, { title: 'Outro' }, { occurrenceKey, expectedVersion: 1 });
    expect([reply.status, reply.body.code]).toEqual([404, 'task-not-found']);
    expect(t.repo.docs.size).toBe(before);
  });

  it('refuses an old version, a dependent and what the type does not have', async () => {
    const t = await trash();
    const occurrenceKey = await keyOn(t, '2026-12-28');
    expect((await t.update('jessica', t.id, { title: 'X' }, { occurrenceKey, expectedVersion: 9 })).body.code).toBe('version-conflict');
    expect((await t.update('theo', t.id, { title: 'X' }, { occurrenceKey })).body.code).toBe('adult-required');
    expect((await t.update('jessica', t.id, { title: 'X' })).body.code).toBe('validation-failed');
    expect((await t.update('jessica', t.id, { dayParts: ['morning'] }, { occurrenceKey })).body.code).toBe('validation-failed');
    expect((await t.update('jessica', t.id, { reminder: true }, { occurrenceKey })).body.code).toBe('validation-failed');
    expect((await t.update('jessica', t.id, { date: '2026-12-14' }, { occurrenceKey })).body.code).toBe('date-outside-cycle');
    const routine = await t.routine('guilherme', { title: 'Café' });
    for (const changes of [{ time: '2026-12-23T12:00:00Z' }, { recurrence: { mode: 'afterCompletion', delay: null } }, { recurrence: null }, { date: null }]) {
      expect((await t.update('jessica', routine, changes, { occurrenceKey: `${routine}~${WED}~guilherme~morning` })).status, JSON.stringify(changes)).toBe(400);
    }
  });
});

describe('RF-TAR-QUADRO-007 tasks that do not repeat, or repeat from the completion', () => {
  it('one date: changes in place, and what one member already did stays', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Quarto', assignment: members('theo', 'maya'), date: WED });
    expect((await t.update('jessica', id, { title: 'Arrumar', date: THU })).body.result.newSeriesId).toBeNull();
    expect(await titles(t, THU, 'theo')).toEqual(['Arrumar: todo']);
    await t.mark('jessica', `${id}~${THU}~theo`);
    const { newSeriesId } = (await t.update('jessica', id, { date: '2026-12-26', title: 'Depois' })).body.result;
    expect([await titles(t, WED, 'theo'), await titles(t, '2026-12-26', 'theo'), await titles(t, '2026-12-26', 'maya')]).toEqual([['Arrumar: done'], [], ['Depois: todo']]);
    await t.mark('jessica', `${newSeriesId}~2026-12-26~maya`);
    expect((await t.update('jessica', newSeriesId as string, { title: 'X' })).body.code).toBe('occurrence-handled');
    expect(await t.repo.activeTasks(FAMILY)).toEqual([]);
  });

  it('one date becomes a repetition, or loses the date', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Lixo', date: WED, time: '2026-12-23T21:30:00Z' });
    expect((await t.update('jessica', id, { recurrence: daily })).body.code).toBe('validation-failed');
    await t.update('jessica', id, { recurrence: { ...daily, timeZone: 'America/New_York' } });
    expect((await t.day('2026-12-25')).of('guilherme')).toMatchObject([{ time: '2026-12-25T21:30:00Z', recurring: true }]);
    await t.update('jessica', id, { time: null }, { occurrenceKey: `${id}~${WED}~guilherme` });
    expect((await t.day('2026-12-25')).of('guilherme')).toMatchObject([{ time: null }]);
    const other = await t.chore('guilherme', { title: 'Porta', date: WED, time: '2026-12-23T21:30:00Z' });
    await t.update('jessica', other, { date: null, time: null });
    expect((await t.day(THU, { on: THU })).list('guilherme')).toContain('Porta: todo');
  });

  it('from the completion: the open one goes on in a new series, and the done one keeps its name', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Filtro', assignment: { kind: 'rotation', memberIds: ['guilherme', 'jessica'] }, date: MON, recurrence: { mode: 'afterCompletion', delay: { unit: 'day', interval: 3 } } });
    await t.mark('guilherme', `${id}~${MON}+0~guilherme`);
    const occurrenceKey = `${id}~2026-12-26+1~jessica`;
    await t.update('jessica', id, { description: 'Atrás da geladeira' }, { scope: 'this', occurrenceKey });
    const { newSeriesId } = (await t.update('jessica', id, { title: 'Trocar' }, { occurrenceKey })).body.result;
    expect([await titles(t, WED), await titles(t, '2026-12-26', 'jessica')]).toEqual([['Filtro: done'], ['Trocar: todo']]);
    expect((await t.act('guilherme', 'Reopen', `${id}~${MON}+0~guilherme`)).body.code).toBe('next-occurrence-handled');
    await t.mark('jessica', `${newSeriesId}~2026-12-26+0~jessica`);
    expect(await titles(t, '2026-12-26', 'guilherme')).toEqual(['Trocar: todo']);
  });

  it('[RF-TAR-QUADRO-007] an emptied field is cleared', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Lixo', icon: 'trash', description: 'Atrás da geladeira', durationMinutes: 5, date: WED, time: `${WED}T21:00:00.000Z` });
    expect((await t.update('jessica', id, { icon: null, description: null, durationMinutes: null, time: null })).status).toBe(200);
    expect(await t.repo.get(FAMILY, 'TASK', id)).toMatchObject({ icon: null, description: null, durationMinutes: null, time: null });
  });
});

describe('RF-TAR-QUADRO-007 a task that was already edited (review of PR 557)', () => {
  const who = async (t: T, date: string) => {
    const day = await t.day(date);
    return day.members.flatMap((m) => day.of(m).map((o) => `${m}: ${o.title}`));
  };

  it('the rotation goes on from whose turn it is, even if that time was given to someone else', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Louça', assignment: { kind: 'rotation', memberIds: ['guilherme', 'jessica', 'theo'] }, date: WED, recurrence: daily });
    const occurrenceKey = `${id}~${THU}~jessica`;
    await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey });
    await t.update('guilherme', id, { title: 'Pratos' }, { occurrenceKey });
    expect([await who(t, WED), await who(t, THU), await who(t, '2026-12-25'), await who(t, '2026-12-26'), await who(t, '2026-12-27')]).toEqual([
      ['guilherme: Louça'], ['maya: Pratos'], ['theo: Pratos'], ['guilherme: Pratos'], ['jessica: Pratos'],
    ]);
  });

  it('a change before another one stops where that one starts, and nobody has the task twice', async () => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'A' });
    await t.update('guilherme', id, { title: 'B' }, { occurrenceKey: `${id}~2026-12-28~guilherme~morning` });
    const occurrenceKey = `${id}~2026-12-25~guilherme~morning`;
    expect((await t.update('guilherme', id, { date: '2026-12-28' }, { occurrenceKey })).body.code).toBe('date-outside-cycle');
    await t.update('guilherme', id, { title: 'C' }, { occurrenceKey });
    expect([await who(t, THU), await who(t, '2026-12-25'), await who(t, '2026-12-29')]).toEqual([['guilherme: A'], ['guilherme: C'], ['guilherme: B']]);
  });

  it.each([WED, '2026-12-25'])('a change for all, from %s, does not bring back who has a change of their own later', async (from) => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'A', memberIds: ['guilherme', 'jessica'] });
    await t.update('guilherme', id, { title: 'B' }, { occurrenceKey: `${id}~2026-12-28~jessica~morning`, memberScope: 'one' });
    await t.update('guilherme', id, { title: 'C' }, { occurrenceKey: `${id}~${from}~guilherme~morning` });
    expect([await who(t, '2026-12-25'), await who(t, '2026-12-29')]).toEqual([['guilherme: C', 'jessica: C'], ['guilherme: C', 'jessica: B']]);
  });

  it('for one member: the owner of the series, even if that time was given to someone else', async () => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'A', memberIds: ['guilherme', 'jessica'] });
    const occurrenceKey = `${id}~${THU}~guilherme~morning`;
    await t.update('guilherme', id, { assignment: members('theo') }, { scope: 'this', occurrenceKey, memberScope: 'one' });
    await t.update('guilherme', id, { title: 'B' }, { occurrenceKey, memberScope: 'one' });
    expect([await who(t, WED), await who(t, THU), await who(t, '2026-12-25')]).toEqual([['guilherme: A', 'jessica: A'], ['jessica: A', 'theo: B'], ['guilherme: B', 'jessica: A']]);
  });

  it('a time left behind in a series that was cut does not move the cut', async () => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'A', memberIds: ['guilherme', 'jessica'] });
    const at = (date: string, member = 'guilherme') => `${id}~${date}~${member}~morning`;
    for (const member of ['guilherme', 'jessica']) await t.act('guilherme', 'Skip', at('2026-12-27', member));
    await t.update('guilherme', id, { title: 'B' }, { occurrenceKey: at(THU, 'jessica'), memberScope: 'one' });
    expect((await t.update('guilherme', id, { title: 'X' }, { occurrenceKey: at('2026-12-27', 'jessica'), memberScope: 'one' })).body.code).toBe('occurrence-handled');
    await t.update('guilherme', id, { title: 'C' }, { occurrenceKey: at('2026-12-25') });
    expect((await t.remove('guilherme', id, 'thisAndFollowing', at('2026-12-27'))).body.code).toBe('occurrence-handled');
    t.goTo('2026-12-28');
    expect((await t.remove('guilherme', id, 'thisAndFollowing', at(WED))).body.code).toBe('occurrence-closed');
    for (const date of ['2026-12-25', '2026-12-26', '2026-12-28']) expect(await who(t, date)).toEqual(['guilherme: C', 'jessica: B']);
  });

  it('from the completion: who left the chain does not come back with a new date', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'A', assignment: members('guilherme', 'jessica'), date: WED, recurrence: { mode: 'afterCompletion', delay: null } });
    await t.update('guilherme', id, { title: 'B' }, { occurrenceKey: `${id}~${WED}+0~jessica`, memberScope: 'one' });
    await t.update('guilherme', id, { date: THU }, { occurrenceKey: `${id}~${WED}+0~guilherme` });
    expect([await who(t, WED), await who(t, THU)]).toEqual([['jessica: B'], ['guilherme: A']]);
  });

  it('a task without a date goes back to an owner it had, with a mark of that time', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'A', assignment: { kind: 'open' } });
    await t.act('jessica', 'Claim', `${id}~no-date~open`);
    expect((await t.update('guilherme', id, { assignment: members('guilherme') })).status).toBe(200);
    expect((await t.update('guilherme', id, { assignment: { kind: 'open' } })).status).toBe(200);
  });

  it('a pending chore moved ahead can still be done today', async () => {
    const t = await setup();
    t.goTo(MON);
    const id = await t.chore('guilherme', { title: 'A', date: MON, recurrence: weekly('MO') });
    t.goTo(WED);
    await t.update('guilherme', id, { date: '2026-12-25' }, { scope: 'this', occurrenceKey: `${id}~${MON}~guilherme` });
    expect((await t.mark('guilherme', `${id}~${MON}~guilherme`)).status).toBe(200);
  });
});

describe('RF-TAR-QUADRO-008 Excluir uma tarefa', () => {
  it('[RF-TAR-QUADRO-008] C01 Excluir a repetição', async () => {
    const t = await setup();
    t.goTo(TUE);
    const id = await t.routine('guilherme', { title: 'Moer café' });
    await t.mark('guilherme', `${id}~${TUE}~guilherme~morning`);
    t.goTo(WED);
    expect((await t.remove('guilherme', id, 'thisAndFollowing', `${id}~${WED}~guilherme~morning`)).status).toBe(200);
    expect([await titles(t, TUE), await titles(t, WED), await titles(t, THU)]).toEqual([['Moer café: done'], [], []]);
    expect(t.events('TaskDeleted').map((e) => e.data)).toEqual([{ seriesId: id, scope: 'thisAndFollowing' }]);
  });

  it('[RF-TAR-QUADRO-008] C02 Excluir tudo', async () => {
    const t = await trash();
    const reply = await t.remove('guilherme', t.id, 'all');
    expect(reply.body.versions).toEqual([{ aggregateId: `task/${t.id}`, version: 2 }]);
    expect([await titles(t, '2026-12-14'), await titles(t, WED), await titles(t, '2026-12-28')]).toEqual([[], [], []]);
    expect(JSON.stringify([...t.repo.docs.values()])).not.toContain('Lixo');
    expect((await t.remove('guilherme', t.id, 'all')).body.code).toBe('task-not-found');
    expect((await t.mark('guilherme', `${t.id}~${MON}~guilherme`)).body.code).toBe('occurrence-not-found');
  });

  it('[RF-TAR-QUADRO-008] C03 Cancelar', async () => {
    // Nothing is sent when the person gives up, and a refused request changes nothing either.
    const t = await trash();
    expect((await t.remove('theo', t.id, 'all')).body.code).toBe('adult-required');
    expect((await t.remove('guilherme', t.id, 'this')).status).toBe(400);
    expect([await titles(t, '2026-12-14'), await titles(t, WED)]).toEqual([['Lixo: done'], ['Lixo: pending']]);
  });

  it('only this: the others stay, and the next one of a chain is created', async () => {
    const t = await trash();
    await t.remove('guilherme', t.id, 'this', await keyOn(t, WED));
    expect([await titles(t, WED), await titles(t, MON), await titles(t, '2026-12-28')]).toEqual([[], [], ['Lixo: todo']]);
    // With the one before deleted, the next one can be done early.
    expect((await t.day('2026-12-28')).of('guilherme')[0]?.canChange).toBe(true);
    const chain = await t.chore('jessica', { title: 'Filtro', assignment: members('jessica'), date: MON, recurrence: { mode: 'afterCompletion', delay: { unit: 'day', interval: 2 } } });
    await t.remove('guilherme', chain, 'this', `${chain}~${MON}+0~jessica`);
    expect([await titles(t, WED, 'jessica'), await titles(t, '2026-12-25', 'jessica')]).toEqual([[], ['Filtro: todo']]);
  });

  /** The trash of every Monday, that became "Vidro" on 28 December and "Papel" on 11 January. */
  const divided = async () => {
    const t = await trash();
    const edit = async (id: string, title: string, date: string) => (await t.update('jessica', id, { title }, { occurrenceKey: await keyOn(t, date) })).body.result.newSeriesId as string;
    const glass = await edit(t.id, 'Vidro', '2026-12-28');
    return { ...t, glass, paper: await edit(glass, 'Papel', '2027-01-11'), pending: await keyOn(t, WED) };
  };
  const mondays = async (t: T) => (await Promise.all(['2026-12-14', '2026-12-28', '2027-01-04', '2027-01-11'].map((date) => titles(t, date)))).flat();

  it('[RF-TAR-QUADRO-008] C04 everything of a divided task: all its parts and their history, from any of them (TAR-P-25)', async () => {
    for (const part of ['id', 'glass', 'paper'] as const) {
      const t = await divided();
      await t.chore('guilherme', { title: 'Outra', date: WED });
      expect(await mondays(t)).toEqual(['Lixo: done', 'Vidro: todo', 'Vidro: todo', 'Papel: todo']);
      expect((await t.remove('guilherme', t[part], 'all')).status).toBe(200);
      expect(await mondays(t)).toEqual([]);
      expect(await titles(t, WED)).toEqual(['Outra: todo']);
      expect(JSON.stringify([...t.repo.docs.values()])).not.toMatch(/Lixo|Vidro|Papel/);
      expect(t.events('TaskDeleted').map((e) => (e.data as { seriesId: string }).seriesId).sort()).toEqual([t.id, t.glass, t.paper].sort());
    }
  });

  it('[RF-TAR-QUADRO-008] C05 this and the next ones ends the parts that come later too (TAR-P-25)', async () => {
    const t = await divided();
    await t.remove('guilherme', t.id, 'thisAndFollowing', t.pending);
    expect(await mondays(t)).toEqual(['Lixo: done']);
    // From the middle, only what comes after.
    const other = await divided();
    await other.remove('guilherme', other.glass, 'thisAndFollowing', await keyOn(other, '2027-01-04'));
    expect(await mondays(other)).toEqual(['Lixo: done', 'Vidro: todo']);
  });

  it('[RF-TAR-QUADRO-008] C05 what was already done in a later part stays', async () => {
    const t = await divided();
    await t.mark('guilherme', t.pending);
    expect((await t.mark('guilherme', await keyOn(t, '2026-12-28'))).status).toBe(200);
    await t.remove('guilherme', t.id, 'thisAndFollowing', t.pending);
    // Done early, it is on the day it was done.
    expect([await titles(t, WED), await mondays(t)]).toEqual([['Lixo: done', 'Vidro: done'], ['Lixo: done']]);
  });

  it('[RF-TAR-QUADRO-008] the part of one member goes with everything, and stays when the others end on that day', async () => {
    const forTheo = async () => {
      const t = await setup();
      const id = await t.chore('guilherme', { title: 'Quarto', assignment: members('theo', 'maya'), date: WED, recurrence: daily });
      await t.update('jessica', id, { title: 'Quarto e banheiro' }, { memberScope: 'one', occurrenceKey: `${id}~${THU}~theo` });
      return { ...t, id };
    };
    const shown = async (t: T) => [await titles(t, WED, 'theo'), await titles(t, THU, 'theo'), await titles(t, THU, 'maya')].flat();
    const t = await forTheo();
    await t.remove('guilherme', t.id, 'thisAndFollowing', `${t.id}~${THU}~maya`);
    expect(await shown(t)).toEqual(['Quarto: todo', 'Quarto e banheiro: todo']);
    const all = await forTheo();
    await all.remove('guilherme', all.id, 'all');
    expect(await shown(all)).toEqual([]);
  });

  /** A routine divided on each of 65 days in a row, and how many items each commit writes from then on. */
  const dividedOften = async () => {
    const t = await setup();
    const first = await t.routine('guilherme', { title: 'Parte 0' });
    const parts = [first];
    const keys = [`${first}~${WED}~guilherme~morning`];
    for (let n = 1; n <= 65; n += 1) {
      const date = new Date(Date.UTC(2026, 11, 23 + n)).toISOString().slice(0, 10);
      const before = parts.at(-1) as string;
      parts.push((await t.update('jessica', before, { title: `Parte ${n}` }, { occurrenceKey: `${before}~${date}~guilherme~morning` })).body.result.newSeriesId as string);
      keys.push(`${parts.at(-1)}~${date}~guilherme~morning`);
    }
    const commits: { readonly parts: number; readonly items: number; readonly answers: boolean }[] = [];
    const commit = t.repo.commit.bind(t.repo);
    t.repo.commit = (input) => {
      const { puts, unchanged, events } = input.change;
      const copies = puts.flatMap(({ doc, before }) => [...new Set([...copySks(doc), ...(before ? copySks(before) : [])])]);
      commits.push({ parts: puts.length, items: puts.length + unchanged.length + events.length + copies.length + (input.idempotency ? 1 : 0), answers: input.idempotency !== undefined });
      return commit(input);
    };
    return { ...t, parts, keys, commits, left: () => [...t.repo.docs.values()].flatMap((doc) => (doc.kind === 'TASK' && !doc.deleted ? [doc.title] : [])) };
  };

  it('[RF-TAR-QUADRO-008] C02 a task divided more times than one transaction holds', async () => {
    const t = await dividedOften();
    expect((await t.remove('guilherme', t.parts[0] as string, 'all')).status).toBe(200);
    expect(t.commits.map((c) => [c.parts, c.answers])).toEqual([[30, false], [30, false], [6, true]]);
    expect(Math.max(...t.commits.map((c) => c.items))).toBeLessThanOrEqual(100);
    expect(JSON.stringify([...t.repo.docs.values()])).not.toContain('Parte');
    expect(t.events('TaskDeleted')).toHaveLength(66);
  });

  it('[RF-TAR-QUADRO-008] C01 this and the next ones of a task divided more times than one transaction holds', async () => {
    const t = await dividedOften();
    expect((await t.remove('guilherme', t.parts[3] as string, 'thisAndFollowing', t.keys[3] as string)).status).toBe(200);
    expect(t.commits.map((c) => [c.parts, c.answers])).toEqual([[30, false], [30, false], [3, true]]);
    expect(Math.max(...t.commits.map((c) => c.items))).toBeLessThanOrEqual(100);
    expect(t.left()).toEqual(['Parte 0', 'Parte 1', 'Parte 2']);
    expect(t.events('TaskDeleted')).toHaveLength(63);
  });

  it('[RF-TAR-QUADRO-008] C01 parts with something done stay, and do not count again', async () => {
    const t = await dividedOften();
    const marks = [...t.repo.docs.values()].length;
    for (const [n, key] of t.keys.entries()) {
      if (n === 0) continue;
      const [seriesId] = key.split('~') as [string];
      const at = new Date(Date.UTC(2026, 11, 23 + n)).toISOString().slice(0, 10);
const completion = { countsFor: 'guilherme', markedBy: 'guilherme', completedAt: `${at}T12:00:00.000Z`, date: at };
      const mark = { kind: 'MARK', id: key, familyId: FAMILY, version: 1, seriesId, completion, skip: null, claimedBy: null, previousLink: null, updatedBy: 'guilherme', updatedAt: completion.completedAt };
      t.repo.docs.set(`${FAMILY}|MARK|${key}`, mark as never);
    }
    expect([...t.repo.docs.values()]).toHaveLength(marks + 65);
    expect((await t.remove('guilherme', t.parts[0] as string, 'thisAndFollowing', t.keys[0] as string)).status).toBe(200);
    expect(t.commits.map((c) => [c.parts, c.answers])).toEqual([[30, false], [30, false], [6, true]]);
    expect(t.left()).toHaveLength(65);
    expect(t.events('TaskDeleted')).toHaveLength(66);
  });

  it('one date for two members: one at a time, and the series goes away with the last one', async () => {
    const t = await setup();
    const id = await t.chore('guilherme', { title: 'Quarto', assignment: members('theo', 'maya'), date: WED });
    await t.remove('guilherme', id, 'this', `${id}~${WED}~theo`);
    expect([await titles(t, WED, 'theo'), await titles(t, WED, 'maya')]).toEqual([[], ['Quarto: todo']]);
    await t.remove('guilherme', id, 'this', `${id}~${WED}~maya`);
    expect(JSON.stringify([...t.repo.docs.values()])).not.toContain('Quarto');
  });
});

describe('what the review of PR 557 left for later', () => {
  /** The trash of every Monday, cut on 28 December; the one of 21 December is still waiting. */
  const cut = async (changes: object = { title: 'Lixo e vidro' }) => {
    const t = await trash();
    const { newSeriesId } = (await t.update('jessica', t.id, changes, { occurrenceKey: await keyOn(t, '2026-12-28') })).body.result;
    return { t, pending: await keyOn(t, WED), next: `${newSeriesId}~${(changes as { date?: string }).date ?? '2026-12-28'}~guilherme` };
  };

  it('[RF-TAR-CHORE-003] after a cut, the next one waits for the one still open in the series before (RN-TAR-CHORE-010)', async () => {
    const { t, pending, next } = await cut();
    expect((await t.mark('guilherme', next)).status).toBe(422);
    expect((await t.mark('guilherme', pending)).status).toBe(200);
    expect((await t.mark('guilherme', next)).status).toBe(200);
  });

  it('[RF-TAR-CHORE-003] once the cycle before is over, it does not hold the next one', async () => {
    const { t, next } = await cut({ date: '2027-01-04' });
    expect((await t.mark('guilherme', next)).status).toBe(422);
    t.goTo('2026-12-28');
    expect((await t.mark('guilherme', next)).status).toBe(200);
  });

  it('[RF-TAR-CHORE-003] an occurrence that is gone holds nothing: deleted after the cut', async () => {
    const { t, pending, next } = await cut();
    expect((await t.mark('guilherme', next)).status).toBe(422);
    expect((await t.remove('jessica', t.id, 'this', pending)).status).toBe(200);
    expect((await t.day('2026-12-28')).of('guilherme')).toMatchObject([{ occurrenceKey: next, canChange: true }]);
    expect((await t.mark('guilherme', next)).status).toBe(200);
  });

  it('[RF-TAR-CHORE-003] nor one that an earlier cut handed to a third series', async () => {
    const { t, pending, next } = await cut();
    const { newSeriesId } = (await t.update('jessica', t.id, { title: 'Papel' }, { occurrenceKey: pending })).body.result;
    expect((await t.mark('guilherme', `${newSeriesId}~2026-12-21~guilherme`)).status).toBe(200);
    expect((await t.mark('guilherme', next)).status).toBe(200);
  });

  it('[RF-TAR-CHORE-003] a turn of a rotation and an open chore wait too; someone new has nothing to wait for', async () => {
    for (const assignment of [{ kind: 'rotation', memberIds: ['guilherme', 'jessica'] }, { kind: 'open' }]) {
      const t = await setup();
      const id = await t.chore('guilherme', { title: 'Lixo', date: MON, recurrence: weekly('MO'), assignment });
      const key = (series: string, date: string, who: string) => `${series}~${date}~${assignment.kind === 'open' ? 'open' : who}`;
      const { newSeriesId } = (await t.update('jessica', id, { title: 'Vidro' }, { occurrenceKey: key(id, '2026-12-28', 'jessica') })).body.result;
      const next = key(newSeriesId as string, '2026-12-28', 'jessica');
      expect((await t.mark('jessica', next)).status).toBe(422);
      expect((await t.mark('jessica', key(id, MON, 'guilherme'))).status).toBe(200);
      expect((await t.mark('jessica', next)).status).toBe(200);
    }
    const { t, next } = await cut({ assignment: members('jessica') });
    expect((await t.mark('jessica', next.replace('guilherme', 'jessica'))).status).toBe(200);
  });

  it('[RF-TAR-QUADRO-007] a change for one member leaves one more active task: not over 500 (DEC-1256)', async () => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'Louça', memberIds: ['guilherme', 'jessica'] });
    const series = await t.repo.get(FAMILY, 'TASK', id);
    for (let i = 1; i < 500; i += 1) t.repo.docs.set(`${FAMILY}|TASK|F${i}`, { ...series, id: `F${i}` } as never);
    const occurrenceKey = `${id}~${THU}~guilherme~morning`;
    expect(await t.update('guilherme', id, { title: 'Fio' }, { occurrenceKey, memberScope: 'one' })).toMatchObject({ status: 422, body: { code: 'too-many-tasks' } });
    expect((await t.update('guilherme', id, { title: 'Fio' }, { occurrenceKey })).status).toBe(200);
  });
});

import { occurrenceKey } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { daily, members, WED, weekly } from './helpers.ts';
import { chore, family } from './member-family.ts';

const THU = '2026-12-24';
const FRI = '2026-12-25';
const SAT = '2026-12-26';

describe('[RNF-PRIV-006] [TAR-P-18] what is of who stays, when a member leaves', () => {
  it('a day of Maya given to Theo only that time, and done, does not come back to Maya', async () => {
    const t = await family();
    const bed = await t.chore('guilherme', chore('Arrumar a cama', { assignment: members('maya'), date: WED, recurrence: daily }));
    await t.update('guilherme', bed, { assignment: members('theo') }, { scope: 'this', occurrenceKey: t.key(bed, WED, 'maya') });
    expect((await t.mark('theo', t.key(bed, WED, 'maya'))).status).toBe(200);
    await t.leave('theo');
    expect((await t.day()).list('maya')).not.toContain('Arrumar a cama: todo');
    t.goTo(THU);
    expect((await t.day(WED)).list('maya')).not.toContain('Arrumar a cama: notDone');
  });

  it('a chore of Maya that an adult said Theo did does not come back to Maya', async () => {
    const t = await family();
    const bed = await t.chore('guilherme', chore('Arrumar a cama', { assignment: members('maya'), date: WED, recurrence: daily }));
    expect((await t.mark('guilherme', t.key(bed, WED, 'maya'), { completedBy: 'theo' })).status).toBe(200);
    await t.leave('theo');
    expect((await t.day()).list('maya')).not.toContain('Arrumar a cama: todo');
  });

  it.each(['chore', 'routine'] as const)('Maya added to some days of a %s of Theo keeps what she did and what is still hers', async (type) => {
    const t = await family();
    const id = type === 'chore' ? await t.chore('guilherme', chore('Lavar a louça', { date: WED, recurrence: daily })) : await t.routine('guilherme', { title: 'Lavar a louça', memberIds: ['theo'] });
    const key = (date: string, memberId: string) => occurrenceKey({ seriesId: id, date, memberId, dayPart: type === 'routine' ? 'morning' : null });
    for (const date of [WED, SAT]) await t.update('guilherme', id, { assignment: members('theo', 'maya') }, { scope: 'this', occurrenceKey: key(date, 'theo') });
    await t.mark('guilherme', key(WED, 'maya'));
    await t.gone('theo');
    const seen = async () => [(await t.day()).list('maya'), (await t.day(SAT)).list('maya')];
    expect(await seen()).toEqual([['Lavar a louça: done'], ['Lavar a louça: todo']]);
    await t.erase('theo');
    expect(await seen()).toEqual([['Lavar a louça: done'], ['Lavar a louça: todo']]);
  });

  it('the next time, which Theo had done early, is not asked again', async () => {
    const t = await family();
    const plants = await t.chore('guilherme', chore('Regar as plantas', { date: '2026-12-21', recurrence: weekly('MO') }));
    for (const date of ['2026-12-21', '2026-12-28']) expect((await t.mark('theo', t.key(plants, date, 'theo'))).status).toBe(200);
    await t.leave('theo');
    expect((await t.day('2026-12-28')).open.map((o) => `${o.title}: ${o.state}`)).not.toContain('Regar as plantas: todo');
  });

  it('a turn of Theo that Maya did stays hers when nobody is left in the rotation', async () => {
    const t = await family();
    const table = await t.chore('guilherme', chore('Pôr a mesa', { assignment: { kind: 'rotation', memberIds: ['theo', 'jessica'] }, date: WED, recurrence: daily }));
    await t.mark('guilherme', t.key(table, WED, 'theo'), { completedBy: 'maya' });
    await t.leave('jessica');
    await t.leave('theo');
    expect((await t.day()).list('maya')).toEqual(['Pôr a mesa: done']);
    expect((await t.day()).open).toEqual([]);
    expect((await t.day(THU)).open.map((o) => `${o.title}: ${o.state}`)).toEqual(['Pôr a mesa: todo']);
  });

  it('a chore only of Theo that Maya did stays as hers', async () => {
    const t = await family();
    const car = await t.chore('guilherme', chore('Lavar o carro', { date: WED }));
    await t.mark('guilherme', t.key(car, WED, 'theo'), { completedBy: 'maya' });
    await t.leave('theo');
    const { open, list } = await t.day();
    expect([open, list('maya')]).toEqual([[], ['Lavar o carro: done']]);
    expect(t.task(car)).toMatchObject({ finished: true, deleted: false });
  });

  it.each(['only his', 'of a rotation that goes on'])('a time %s given to Maya and then skipped is not asked again, and one given and waiting stays', async (kind) => {
    const t = await family();
    const assignment = kind === 'only his' ? members('theo') : { kind: 'rotation', memberIds: ['theo', 'jessica'] };
    const ids = [];
    for (const title of ['Pulada', 'Esperando']) {
      const id = await t.chore('guilherme', chore(title, { assignment, date: WED, recurrence: weekly('WE') }));
      ids.push(id);
      await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey: t.key(id, WED, 'theo') });
    }
    expect((await t.act('guilherme', 'Skip', t.key(ids[0] as string, WED, 'theo'))).status).toBe(200);
    t.goTo(THU);
    await t.leave('theo');
    expect((await t.day()).list('maya')).toEqual(['Esperando: pending']);
    expect((await t.day()).open).toEqual([]);
  });

  it('a later time an adult had skipped is not asked again', async () => {
    const t = await family();
    const plants = await t.chore('guilherme', chore('Regar as plantas', { date: WED, recurrence: daily }));
    expect((await t.act('guilherme', 'Skip', t.key(plants, SAT, 'theo'))).status).toBe(200);
    await t.leave('theo');
    const open = async (day: string) => (await t.day(day)).open.map((o) => o.state);
    expect([await open(WED), await open(SAT), await open('2026-12-27')]).toEqual([['todo'], [], ['todo']]);
  });

  it('after completion, the open time given to Maya is still hers, and one she did stays', async () => {
    const t = await family();
    const filter = await t.chore('guilherme', chore('Limpar o filtro', { date: WED, recurrence: { mode: 'afterCompletion', delay: { unit: 'day', interval: 1 } } }));
    const link = (date: string, n: number) => occurrenceKey({ seriesId: filter, date, link: n, memberId: 'theo', dayPart: null });
    await t.mark('guilherme', link(WED, 0), { completedBy: 'maya' });
    expect((await t.update('guilherme', filter, { assignment: members('maya') }, { scope: 'this', occurrenceKey: link(THU, 1) })).status).toBe(200);
    await t.leave('theo');
    const seen = async () => [(await t.day()).list('maya'), (await t.day(THU)).list('maya'), (await t.day(THU)).open];
    expect(await seen()).toEqual([['Limpar o filtro: done'], ['Limpar o filtro: todo'], []]);
  });

  it.each([['only his', ['theo']], ['of several', ['theo', 'guilherme']]])('a day added for Jessica in a chore %s, handed to Theo and done by her, stays hers', async (_whose, owners) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Lavar a louça', { assignment: members(...owners), date: WED, recurrence: weekly('WE') }));
    await t.update('guilherme', id, { assignment: members(...owners, 'jessica') }, { scope: 'this', occurrenceKey: t.key(id, WED, 'theo') });
    const hers = t.key(id, WED, 'jessica');
    expect((await t.update('guilherme', id, { assignment: members('theo') }, { scope: 'this', memberScope: 'one', occurrenceKey: hers })).status).toBe(200);
    expect((await t.mark('guilherme', hers, { completedBy: 'jessica' })).status).toBe(200);
    await t.gone('theo');
    expect((await t.day()).list('jessica')).toEqual(['Lavar a louça: done']);
    await t.erase('theo');
    expect((await t.day()).list('jessica')).toEqual(['Lavar a louça: done']);
    expect(JSON.stringify(t.task(id))).not.toContain('theo');
  });

  it.each(['on dates', 'after completion'])('a time of Theo given to Maya, repeated %s, stays on her board between his leaving and the erasure', async (kind) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { date: WED, recurrence: kind === 'on dates' ? daily : { mode: 'afterCompletion', delay: null } }));
    const occurrenceKey = (await t.day()).of('theo').find((o) => o.title === 'Regar as plantas')?.occurrenceKey as string;
    await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey });
    const seen = async () => (await t.day()).list('maya');
    expect(await seen()).toEqual(['Regar as plantas: todo']);
    await t.gone('theo');
    expect(await seen()).toEqual(['Regar as plantas: todo']);
    await t.erase('theo');
    expect(await seen()).toEqual(['Regar as plantas: todo']);
  });

  it.each(['on dates', 'after completion'])('a chore of Theo repeated %s, changed from a time given to Maya on before the erasure, is not lost', async (kind) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { date: WED, recurrence: kind === 'on dates' ? daily : { mode: 'afterCompletion', delay: null } }));
    const occurrenceKey = (await t.day()).of('theo').find((o) => o.title === 'Regar as plantas')?.occurrenceKey as string;
    await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey });
    await t.gone('theo');
    expect((await t.update('guilherme', id, { title: 'Regar a horta' }, { occurrenceKey })).status).toBe(200);
    await t.erase('theo');
    // Maya keeps her time on dates; a change to a chain and the next ones drops what was changed only once, as always.
    expect((await t.day()).list('maya')).toEqual(kind === 'on dates' ? ['Regar a horta: todo'] : []);
    expect(JSON.stringify((await t.day(kind === 'on dates' ? THU : WED)))).toContain('Regar a horta');
  });

  it.each(
    [[['theo']], [['theo', 'jessica']]].flatMap(([owners]) => (['members', 'rotation'] as const).flatMap((kind) => (['this', 'thisAndFollowing'] as const).map((scope) => [kind, owners as string[], scope] as const))).filter(([kind, owners]) => kind === 'members' || owners.length > 1),
  )('after completion, a time of Theo given to Maya and then deleted does not come back (%s %s, %s)', async (kind, owners, scope) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind, memberIds: owners }, date: WED, recurrence: { mode: 'afterCompletion', delay: null } }));
    const link = (n: number) => occurrenceKey({ seriesId: id, date: WED, link: n, memberId: 'theo', dayPart: null });
    // One was done before, so that deleting from here on keeps the series; in a rotation the next turn of Theo is two later.
    expect((await t.mark('guilherme', link(0))).status).toBe(200);
    if (kind === 'rotation') await t.mark('guilherme', occurrenceKey({ seriesId: id, date: WED, link: 1, memberId: 'jessica', dayPart: null }));
    const turn = link(kind === 'rotation' ? 2 : 1);
    expect((await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey: turn })).status).toBe(200);
    expect((await t.day()).list('maya')).toEqual(['Regar as plantas: todo']);
    expect((await t.remove('guilherme', id, scope, turn)).status).toBe(200);
    if (kind === 'rotation') await t.leave('jessica');
    await t.leave('theo');
    expect((await t.day()).list('maya')).toEqual([]);
    expect((await t.day()).open.filter((o) => o.state === 'todo')).toHaveLength(scope === 'this' ? (kind === 'rotation' || owners.length === 1 ? 1 : 0) : 0);
  });

  it('a turn of who left, given to Maya in a rotation that goes on, is still hers, and the other turns do not depend on it', async () => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo', 'guilherme'] }, date: WED, recurrence: daily }));
    // Hers are today, Wednesday, and again on Saturday.
    for (const date of [WED, SAT]) expect((await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey: t.key(id, date, 'jessica') })).status).toBe(200);
    const seen = async () => {
      const turns: string[] = [];
      for (const date of [WED, THU, '2026-12-25', SAT, '2026-12-27', '2026-12-28']) {
        const day = await t.day(date);
        turns.push(['maya', 'theo', 'guilherme', 'jessica'].filter((who) => day.list(who).some((o) => o.startsWith('Regar as plantas'))).join());
      }
      return turns;
    };
    expect(await seen()).toEqual(['maya', 'theo', 'guilherme', 'maya', 'theo', 'guilherme']);
    await t.gone('jessica');
    const after = await seen();
    expect(after).toEqual(['maya', 'guilherme', 'theo', 'maya', 'theo', 'guilherme']);
    await t.erase('jessica');
    expect(await seen()).toEqual(after);
    await t.leave('maya');
    expect(await seen()).toEqual(['theo', 'guilherme', 'theo', 'guilherme', 'theo', 'guilherme']);
  });

  it.each(['done by Maya', 'done by her', 'given to Maya and skipped', 'skipped', 'given to Maya and deleted', 'deleted'])('a turn of who left in a rotation that goes on, %s, is not asked of the next one', async (kind) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo'] }, date: WED, recurrence: daily }));
    const key = t.key(id, WED, 'jessica');
    if (kind.startsWith('given')) await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey: key });
    if (kind.startsWith('done')) expect((await t.mark('guilherme', key, { completedBy: kind === 'done by Maya' ? 'maya' : 'jessica' })).status).toBe(200);
    if (kind.endsWith('skipped')) expect((await t.act('guilherme', 'Skip', key)).status).toBe(200);
    if (kind.endsWith('deleted')) expect((await t.remove('guilherme', id, 'this', key)).status).toBe(200);
    await t.gone('jessica');
    for (let i = 0; i < 2; i += 1) {
      await t.erase('jessica');
      expect([(await t.day()).list('theo'), (await t.day()).list('maya')]).toEqual([[], kind === 'done by Maya' ? ['Regar as plantas: done'] : []]);
    }
    expect((await t.day(THU)).list('theo')).toEqual(['Regar as plantas: todo']);
  });

  it.each(['theo', 'jessica'])('a turn skipped before the order moved does not hide what Maya did in its place, when a second member leaves (%s erased first)', async (first) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['theo', 'jessica', 'maya', 'guilherme'] }, date: WED, recurrence: daily }));
    expect((await t.act('guilherme', 'Skip', t.key(id, THU, 'jessica'))).status).toBe(200);
    await t.gone('theo');
    // Jessica has today now, and until the erasure Thursday is of Maya.
    t.goTo(THU);
    expect((await t.mark('guilherme', t.key(id, THU, 'maya'))).status).toBe(200);
    t.after({ minutes: 1 });
    await t.gone('jessica');
    for (const who of first === 'theo' ? ['theo', 'jessica'] : ['jessica', 'theo', 'jessica']) {
      expect((await t.day()).list('maya')).toEqual(['Regar as plantas: done']);
      await t.erase(who);
    }
    expect((await t.day()).list('maya')).toEqual(['Regar as plantas: done']);
  });

  it('a skipped turn of who left that Theo does before the erasure stays as his', async () => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo'] }, date: WED, recurrence: daily }));
    expect((await t.act('guilherme', 'Skip', t.key(id, WED, 'jessica'))).status).toBe(200);
    await t.gone('jessica');
    expect((await t.mark('theo', t.key(id, WED, 'theo'))).status).toBe(200);
    for (let i = 0; i < 2; i += 1) {
      await t.erase('jessica');
      expect((await t.day()).list('theo')).toEqual(['Regar as plantas: done']);
    }
  });

  it.each(['jessica', 'maya'])('a turn of Jessica that Maya did is not asked again when Maya leaves too (%s erased first)', async (first) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo'] }, date: WED, recurrence: daily }));
    const key = t.key(id, WED, 'jessica');
    expect((await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey: key })).status).toBe(200);
    expect((await t.mark('guilherme', key)).status).toBe(200);
    for (const who of ['jessica', 'maya']) {
      await t.gone(who);
      t.after({ minutes: 1 });
      if (first === 'jessica') await t.erase(who);
    }
    for (const who of first === 'maya' ? ['maya', 'jessica', 'maya'] : ['maya']) await t.erase(who);
    expect([(await t.day()).list('theo'), (await t.day()).open]).toEqual([[], []]);
    expect((await t.day(THU)).list('theo')).toEqual(['Regar as plantas: todo']);
    expect(JSON.stringify([...t.repo.docs.values()].filter((d) => d.kind === 'TASK' || d.kind === 'MARK'))).not.toContain('maya');
  });

  // Friday is of Maya, and the order gives it to Guilherme when Jessica leaves.
  const moved = async () => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['guilherme', 'jessica', 'theo', 'maya'] }, date: '2026-12-22', recurrence: daily }));
    const turns = async (...days: string[]) => {
      const seen: string[] = [];
      for (const date of days) {
        const day = await t.day(date);
        seen.push(['guilherme', 'jessica', 'theo', 'maya'].flatMap((who) => day.list(who).map((o) => `${who} ${o.replace('Regar as plantas: ', '')}`)).join());
      }
      return seen;
    };
    return { t, id, key: t.key(id, FRI, 'maya'), turns };
  };

  it.each([
    ['skipped', 'maya skipped'],
    ['given to Theo', 'theo todo'],
    ['deleted', ''],
    ['given to Jessica', 'guilherme todo'],
  ])('a later turn of who stays, %s, is not asked of the next one when the order moves', async (kind, expected) => {
    const { t, id, key, turns } = await moved();
    if (kind === 'skipped') expect((await t.act('guilherme', 'Skip', key)).status).toBe(200);
    if (kind === 'deleted') expect((await t.remove('guilherme', id, 'this', key)).status).toBe(200);
    if (kind.startsWith('given')) expect((await t.update('guilherme', id, { assignment: members(kind.slice(9).toLowerCase()) }, { scope: 'this', occurrenceKey: key })).status).toBe(200);
    await t.gone('jessica');
    for (let i = 0; i < 2; i += 1) {
      await t.erase('jessica');
      // The turns after it are the ones of the new order.
      expect(await turns(WED, THU, FRI, SAT, '2026-12-27')).toEqual(['theo todo', 'maya todo', expected, 'theo todo', 'maya todo']);
    }
  });

  it.each(['maya', 'theo', 'jessica'])('the next turn of Theo, done early by %s, is not asked of Maya', async (who) => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo', 'maya'] }, date: WED, recurrence: weekly('WE', 'TH', 'FR', 'SA') }));
    for (const [date, owner] of [[WED, 'jessica'], [THU, 'theo']] as const) expect((await t.mark('guilherme', t.key(id, date, owner), { completedBy: owner === 'theo' ? who : owner })).status).toBe(200);
    await t.gone('jessica');
    await t.erase('jessica');
    const today = await t.day();
    const list = [today.list('theo'), today.list('maya')];
    const thursday = await t.day(THU);
    expect([...list, thursday.list('theo'), thursday.list('maya')].flat().filter((o) => o.endsWith('todo'))).toEqual([]);
    if (who !== 'jessica') expect(today.list(who)).toEqual(['Regar as plantas: done']);
  });

  it('a skipped turn of who stays is not asked again when they leave too', async () => {
    const { t, key, turns } = await moved();
    expect((await t.act('guilherme', 'Skip', key)).status).toBe(200);
    await t.leave('jessica');
    t.after({ minutes: 1 });
    await t.leave('maya');
    expect((await turns(FRI))[0]).toBe('');
  });

  it('after completion too, and the turn goes on to the next one', async () => {
    const t = await family();
    const id = await t.chore('guilherme', chore('Regar as plantas', { assignment: { kind: 'rotation', memberIds: ['jessica', 'theo'] }, date: WED, recurrence: { mode: 'afterCompletion', delay: null } }));
    const turn = occurrenceKey({ seriesId: id, date: WED, link: 0, memberId: 'jessica', dayPart: null });
    expect((await t.update('guilherme', id, { assignment: members('maya') }, { scope: 'this', occurrenceKey: turn })).status).toBe(200);
    for (const step of [t.gone, t.erase]) {
      await step('jessica');
      expect([(await t.day()).list('maya'), (await t.day()).list('theo')]).toEqual([['Regar as plantas: todo'], []]);
    }
    expect((await t.mark('guilherme', turn)).status).toBe(200);
    expect([(await t.day()).list('maya'), (await t.day()).list('theo')]).toEqual([['Regar as plantas: done'], ['Regar as plantas: todo']]);
  });

  it('a second delivery changes nothing of what others took over', async () => {
    const t = await family();
    const turn = await t.chore('guilherme', chore('Pôr a mesa', { assignment: { kind: 'rotation', memberIds: ['theo', 'jessica'] }, date: WED, recurrence: weekly('WE') }));
    const own = await t.chore('guilherme', chore('Lavar a louça', { date: WED, recurrence: daily }));
    const both = await t.chore('guilherme', chore('Varrer', { assignment: members('theo', 'jessica'), date: WED, recurrence: daily }));
    for (const id of [turn, own, both]) expect((await t.update('guilherme', id, { assignment: members(...(id === both ? ['maya', 'jessica'] : ['maya'])) }, { scope: 'this', occurrenceKey: t.key(id, WED, 'theo') })).status).toBe(200);
    await t.mark('guilherme', t.key(own, WED, 'theo'));
    t.goTo(THU);
    await t.leave('theo');
    expect([(await t.day(WED)).list('maya').sort(), (await t.day()).list('maya')]).toEqual([['Lavar a louça: done', 'Pôr a mesa: pending', 'Varrer: notDone'], ['Pôr a mesa: pending']]);
    // DynamoDB gives the attributes back in another order.
    const turned = (value: unknown): unknown =>
      Array.isArray(value) ? value.map(turned) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([k, v]) => [k, turned(v)])) : value;
    for (const [key, doc] of t.repo.docs) t.repo.docs.set(key, turned(doc) as typeof doc);
    const [after, sent] = [JSON.stringify([...t.repo.docs]), t.repo.outbox.length];
    await t.erase('theo');
    expect([JSON.stringify([...t.repo.docs]) === after, t.repo.outbox.length]).toEqual([true, sent]);
  });
});

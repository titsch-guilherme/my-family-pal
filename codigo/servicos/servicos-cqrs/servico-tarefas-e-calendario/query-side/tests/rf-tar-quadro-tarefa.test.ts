import { describe, expect, it } from 'vitest';
import { chore, done, event, routine, setup, WED } from './helpers.ts';

const weekly = (...weekdays: Array<'MO' | 'WE'>) => ({ mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays }) as const;
const open = { kind: 'open' } as const;

describe('RF-TAR-QUADRO-004 Buscar uma tarefa', () => {
  it('[RF-TAR-QUADRO-004] C01 Achar pelo nome', async () => {
    const t = await setup(
      chore('S1', { title: 'Trocar tapete do cachorro', recurrence: weekly('WE') }),
      chore('S2', { title: 'Compras', description: 'Um TAPÊTE novo', date: null }),
      routine('S3', ['theo', 'maya'], ['morning', 'evening'], { title: 'Limpar o tapete' }),
      chore('S4', { title: 'Tapete velho', recurrence: weekly('WE'), date: '2026-12-02', endsBefore: '2026-12-16' }),
      chore('S5', { title: 'Tapete já lavado', finished: true }),
      done(`S1~${WED}~guilherme`, 'guilherme'),
      done(`S3~${WED}~theo~morning`, 'theo'),
      done(`S3~${WED}~maya~morning`, 'maya'),
    );
    const { items, nextToken } = (await t.search('jessica', 'tapete')).body;
    expect(items.map((i) => [i.title, i.type, i.occurrenceKey, i.nextDate])).toEqual([
      ['Compras', 'chore', 'S2~no-date~guilherme', null],
      ['Limpar o tapete', 'routine', `S3~${WED}~theo~evening`, WED],
      ['Trocar tapete do cachorro', 'chore', 'S1~2026-12-30~guilherme', '2026-12-30'],
    ]);
    expect(items[1]?.assignment).toEqual({ kind: 'members', memberIds: ['theo', 'maya'] });
    expect(nextToken).toBeNull();
  });

  it('[RF-TAR-QUADRO-004] C02 Nada encontrado', async () => {
    const t = await setup(chore('S1', { title: 'Lixo' }));
    expect((await t.search('jessica', 'Lavar o carro')).body).toEqual({ items: [], nextToken: null });
    expect([(await t.search('jessica', 'l')).status, (await t.search('jessica', 'l ')).status]).toEqual([400, 400]);
  });

  it('a pending chore shows its own date; a dependent finds only their own and the open ones', async () => {
    const t = await setup(
      chore('S1', { title: 'Lavar a', date: '2026-12-21' }),
      chore('S2', { title: 'Lavar b', assignment: open }),
      chore('S3', { title: 'Lavar c', assignment: { kind: 'rotation', memberIds: ['jessica', 'theo'] }, recurrence: weekly('WE') }),
    );
    expect((await t.search('guilherme', 'lavar')).body.items.map((i) => i.nextDate)).toEqual(['2026-12-21', WED, WED]);
    expect((await t.search('theo', 'lavar')).body.items.map((i) => [i.title, i.nextDate])).toEqual([['Lavar b', WED], ['Lavar c', '2026-12-30']]);
    expect((await t.search('outsider', 'lavar')).body.code).toBe('not-a-family-member');
  });

  it('goes page by page', async () => {
    const t = await setup(...Array.from({ length: 53 }, (_, i) => chore(`S${100 + i}`, { title: 'Lavar' })));
    const first = (await t.search('guilherme', 'lavar')).body;
    const second = (await t.search('guilherme', 'lavar', { nextToken: first.nextToken as string })).body;
    expect([first.items.length, second.items.length, second.nextToken]).toEqual([50, 3, null]);
    expect(new Set([...first.items, ...second.items].map((i) => i.seriesId)).size).toBe(53);
    expect((await t.search('guilherme', 'lavar', { nextToken: 'lixo' })).status).toBe(400);
  });
});

describe('RF-TAR-QUADRO-007 abrir a tarefa', () => {
  it('[RF-TAR-QUADRO-007] C01 Só esta vez: the form opens with what that time has', async () => {
    const t = await setup(chore('S1', { title: 'Lixo', recurrence: weekly('WE'), stars: 1, version: 3, exceptions: { '2026-12-30~guilherme': { title: 'Lixo e vidro', date: '2026-12-31' } } }));
    const series = (await t.task('guilherme', 'S1')).body;
    expect(series).toMatchObject({ title: 'Lixo', date: WED, occurrence: null, canEdit: true, version: 3 });
    const moved = (await t.task('guilherme', 'S1', { occurrenceKey: 'S1~2026-12-30~guilherme' })).body;
    expect(moved).toMatchObject({ title: 'Lixo e vidro', stars: 1, occurrence: { title: 'Lixo e vidro', date: '2026-12-31', originalDate: '2026-12-30', state: 'todo' } });
    expect((await t.task('guilherme', 'S1', { occurrenceKey: 'S1~2026-12-29~guilherme' })).body.occurrence).toBeNull();
  });

  it('a chore done on a day that is neither its date nor today opens as done', async () => {
    const key = 'S1~2026-12-15~guilherme';
    const t = await setup(chore('S1', { date: '2026-12-15', finished: true }), done(key, 'guilherme', '2026-12-18'));
    expect((await t.task('guilherme', 'S1', { occurrenceKey: key })).body.occurrence?.state).toBe('done');
  });

  it('[RF-TAR-QUADRO-007] C04 Tarefa excluída enquanto era editada', async () => {
    const t = await setup(chore('S1', { deleted: true, finished: true, version: 4 }));
    expect((await t.task('guilherme', 'S1', { minVersion: 4 })).body.code).toBe('task-not-found');
    expect((await t.task('guilherme', 'S1', { minVersion: 5 })).body.code).toBe('projection-behind');
    expect((await t.task('guilherme', 'S9')).status).toBe(404);
    expect((await t.task('outsider', 'S1')).status).toBe(403);
  });

  it('a dependent opens their own and the open ones, without editing', async () => {
    const t = await setup(chore('S1'), chore('S2', { assignment: open }), chore('S3', { assignment: { kind: 'members', memberIds: ['guilherme', 'theo'] }, memberEnds: { guilherme: WED } }));
    expect((await t.task('theo', 'S1')).body.code).toBe('dependent-own-tasks-only');
    expect((await t.task('theo', 'S2')).body.canEdit).toBe(false);
    expect((await t.task('theo', 'S3')).body.assignment).toEqual({ kind: 'members', memberIds: ['theo'] });
  });

  it('a dependent opens one of somebody else that is theirs only this time, and nothing more of it', async () => {
    const t = await setup(chore('S1', { recurrence: weekly('WE'), exceptions: { [`${WED}~guilherme`]: { memberId: 'theo' } } }));
    expect((await t.task('theo', 'S1', { occurrenceKey: `S1~${WED}~guilherme` })).body.occurrence?.memberId).toBe('theo');
    expect((await t.task('theo', 'S1', { occurrenceKey: 'S1~2026-12-30~guilherme' })).body.code).toBe('dependent-own-tasks-only');
    expect((await t.task('theo', 'S1')).body.code).toBe('dependent-own-tasks-only');
  });

  it('an edit that cut the series brings both to the read table', async () => {
    const t = await setup();
    t.source.put(chore('S1', { version: 2, recurrence: weekly('WE'), date: '2026-12-02', endsBefore: WED }));
    t.source.put(chore('S2', { recurrence: weekly('WE') }));
    await t.container.project(event('mfp.planner.TaskUpdated.v1', { seriesId: 'S1', scope: 'thisAndFollowing', newSeriesId: 'S2' }, { aggregateid: 'S1' }));
    expect((await t.board('guilherme')).body.days[0]?.members[0]?.occurrences.map((o) => o.seriesId)).toEqual(['S2']);
  });

  it('[RF-TAR-CHORE-003] the open task and the board agree on whether the next one still waits for the series before', async () => {
    const next = 'S2~2026-12-28~guilherme';
    const after = chore('S2', { date: '2026-12-28', recurrence: weekly('MO'), continues: { guilherme: { key: 'S1~2026-12-21~guilherme', closesOn: '2026-12-28' } } });
    const before = { date: '2026-12-14', recurrence: weekly('MO'), endsBefore: '2026-12-28' };
    const canChange = async (t: Awaited<ReturnType<typeof setup>>) => [
      (await t.task('guilherme', 'S2', { occurrenceKey: next })).body.occurrence?.canChange,
      (await t.board('guilherme', { from: '2026-12-28' })).body.days[0]?.members[0]?.occurrences.find((o) => o.occurrenceKey === next)?.canChange,
    ];
    expect(await canChange(await setup(chore('S1', before), after))).toEqual([false, false]);
    expect(await canChange(await setup(chore('S1', { ...before, exceptions: { '2026-12-21~guilherme': { deleted: true } } }), after))).toEqual([true, true]);
  });
});

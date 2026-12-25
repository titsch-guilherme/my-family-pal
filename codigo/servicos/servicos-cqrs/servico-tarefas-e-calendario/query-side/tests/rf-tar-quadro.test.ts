import { describe, expect, it } from 'vitest';
import { chore, done, routine, setup, WED } from './helpers.ts';

const MON = '2026-12-21';
const weekly = (...weekdays: Array<'MO' | 'WE'>) => ({ mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays }) as const;

describe('RF-TAR-QUADRO-001 Ver o dia de cada membro', () => {
  it('[RF-TAR-QUADRO-001] C01 Um grupo por membro', async () => {
    const t = await setup(
      routine('noite', ['guilherme', 'jessica'], ['evening']),
      routine('manha', ['guilherme', 'maya'], ['morning']),
      routine('tarde', ['guilherme'], ['afternoon']),
      chore('sem-data', { date: null }),
      chore('sem-hora'),
      chore('com-hora', { time: '2026-12-23T21:30:00.000Z' }),
      chore('cedo', { time: '2026-12-23T12:00:00.000Z' }),
      chore('pendente-nova', { date: '2026-12-22' }),
      chore('pendente-velha', { date: MON }),
      chore('livre', { assignment: { kind: 'open' } }),
    );
    const { days } = (await t.board('jessica')).body;
    expect(days[0]?.open.map((o) => o.title)).toEqual(['livre']);
    // Who is looking comes first, then the order of the family (RN-TAR-QUADRO-001).
    expect(days[0]?.members.map((m) => m.memberId)).toEqual(['jessica', 'guilherme', 'theo', 'maya']);
    const his = days[0]?.members[1];
    expect(his?.occurrences.map((o) => o.title)).toEqual(['pendente-velha', 'pendente-nova', 'cedo', 'com-hora', 'sem-hora', 'sem-data', 'manha', 'tarde', 'noite']);
    expect(his?.progress).toEqual({ done: 0, total: 9 });
  });

  it('[RF-TAR-QUADRO-001] C02 Progresso do dia', async () => {
    const t = await setup(routine('a', ['guilherme'], ['morning', 'evening']), chore('b'), chore('c', { date: MON }), done(`a~${WED}~guilherme~morning`, 'guilherme'));
    const mine = (await t.board('guilherme')).body.days[0]?.members[0];
    expect(mine?.progress).toEqual({ done: 1, total: 4 });
    expect(mine?.occurrences.map((o) => o.state)).toEqual(['pending', 'todo', 'done', 'todo']);
    const skipped = { ...done(`b~${WED}~guilherme`, 'guilherme'), completion: null, skip: { by: 'jessica', on: WED } };
    await t.read.putIfNewer(skipped);
    expect((await t.board('guilherme')).body.days[0]?.members[0]?.progress).toEqual({ done: 1, total: 3 });
  });
});

describe('RF-TAR-QUADRO-002 Navegar entre dias e ver a semana', () => {
  it('[RF-TAR-QUADRO-002] C01 Dia seguinte', async () => {
    const t = await setup(routine('rotina', ['guilherme'], ['morning']), chore('pendente', { date: MON }), chore('amanha', { date: '2026-12-24' }), chore('sem-data', { date: null }));
    const mine = (await t.board('guilherme', { from: '2026-12-24' })).body.days[0]?.members[0];
    expect(mine?.occurrences.map((o) => [o.title, o.state, o.canChange])).toEqual([
      ['amanha', 'todo', true],
      ['rotina', 'todo', false],
    ]);
  });

  it('[RF-TAR-QUADRO-002] C02 Dia passado', async () => {
    const t = await setup(routine('fio-dental', ['guilherme'], ['evening']), chore('banheiro', { date: '2026-12-16', recurrence: weekly('WE') }));
    const yesterday = (await t.board('guilherme', { from: '2026-12-22' })).body.days[0]?.members[0];
    expect(yesterday?.occurrences).toMatchObject([{ title: 'fio-dental', state: 'blank', completion: null }]);
    expect((await t.board('guilherme', { from: '2026-12-16' })).body.days[0]?.members[0]?.occurrences[0]).toMatchObject({ title: 'banheiro', state: 'notDone' });
  });

  it('[RF-TAR-QUADRO-002] C04 Semana', async () => {
    const t = await setup(routine('rotina', ['guilherme', 'maya'], ['morning']), chore('lixo', { date: MON, recurrence: weekly('MO', 'WE') }));
    const { days } = (await t.board('guilherme', { from: '2026-12-20', days: 7 })).body;
    expect(days.map((d) => d.date)).toEqual(['2026-12-20', MON, '2026-12-22', WED, '2026-12-24', '2026-12-25', '2026-12-26']);
    expect(days.map((d) => d.members[0]?.occurrences.length)).toEqual([1, 2, 1, 2, 1, 1, 1]);
    expect(days.every((d) => d.members.find((m) => m.memberId === 'maya')?.occurrences.length === 1)).toBe(true);
  });

  it('goes 12 months back and forth, and refuses a wrong clock', async () => {
    const t = await setup();
    const code = async (params: Record<string, string | number>) => (await t.board('guilherme', params)).body.code;
    expect((await t.board('guilherme', { from: '2025-12-23' })).status).toBe(200);
    expect(await code({ from: '2025-12-22' })).toBe('period-out-of-range');
    expect(await code({ from: '2027-12-20', days: 7 })).toBe('period-out-of-range');
    expect(await code({ from: '2026-02-30' })).toBe('validation-failed');
    expect(await code({ today: '2026-12-25' })).toBe('invalid-today');
    expect((await t.board('guilherme', { days: 8 })).status).toBe(400);
  });
});

describe('RF-TAR-QUADRO-009 O quadro do dependente com conta', () => {
  it('[RF-TAR-QUADRO-009] C01 Marcar as próprias', async () => {
    const t = await setup(
      routine('dentes', ['theo', 'maya'], ['morning']),
      chore('livre', { assignment: { kind: 'open' } }),
      chore('pega', { assignment: { kind: 'open' } }),
      { ...done(`pega~${WED}~open`, 'jessica'), completion: null, claimedBy: 'jessica' },
    );
    const { days, openRewardRequests } = (await t.board('theo')).body;
    expect(days[0]?.open.map((o) => [o.title, o.canChange])).toEqual([['livre', true]]);
    expect(days[0]?.members).toMatchObject([{ memberId: 'theo', occurrences: [{ title: 'dentes', canChange: true }] }]);
    expect(openRewardRequests).toBeNull();
    expect((await t.board('guilherme')).body.openRewardRequests).toBe(0);
  });

  it('who is not of the family gets a 403, whatever else is in the request', async () => {
    const t = await setup();
    expect((await t.board('outsider')).body.code).toBe('not-a-family-member');
    expect((await t.board('outsider', { versions: 'task/S1:9' })).body.code).toBe('not-a-family-member');
    expect((await t.board('guilherme', { familyId: 'FAM2' })).body.code).toBe('not-a-family-member');
  });
});

describe('read your own write (ADR-0078)', () => {
  it('waits for the versions a command answered', async () => {
    const t = await setup(chore('S1', { version: 2 }));
    const behind = await t.board('guilherme', { versions: `task/S1:2,mark/S1~${WED}~guilherme:1` });
    expect([behind.status, behind.body.code, behind.headers['retry-after']]).toEqual([409, 'projection-behind', '1']);
    await t.read.putIfNewer(done(`S1~${WED}~guilherme`, 'guilherme'));
    expect((await t.board('guilherme', { versions: `task/S1:2,mark/S1~${WED}~guilherme:1,novidade/R1:4` })).status).toBe(200);
    expect((await t.board('guilherme', { versions: 'S1:2' })).status).toBe(400);
  });
});

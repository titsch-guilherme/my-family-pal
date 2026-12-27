import { addDays, type TaskMark } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { chore, done, routine, setup, WED } from './helpers.ts';

const morning = ['morning'] as const;
/** The routine of `who` done on each day. */
const doneOn = (id: string, who: string, dates: ReadonlyArray<string>, part = 'morning'): TaskMark[] => dates.map((date) => done(`${id}~${date}~${who}~${part}`, who, date));
const daysTo = (last: string, count: number) => Array.from({ length: count }, (_, i) => addDays(last, i - count + 1));
const skippedOn = (id: string, who: string, date: string): TaskMark => ({ ...done(`${id}~${date}~${who}~morning`, who), completion: null, skip: { on: date } as TaskMark['skip'] });
const TUE = '2026-12-22';

describe('RF-TAR-HABITO-001 Ver o histórico de um hábito', () => {
  it('[RF-TAR-HABITO-001] C01 Mês do hábito', async () => {
    const t = await setup(routine('S1', ['jessica'], [...morning], { title: 'Devocional', icon: 'book' }), ...doneOn('S1', 'jessica', daysTo('2026-12-18', 18)));
    const { body } = await t.habit('jessica', 'S1');
    expect([body.title, body.icon, body.days.length, body.doneDays]).toEqual(['Devocional', 'book', 31, 18]);
    const on = (date: string) => body.days.find((d) => d.date === date)?.state;
    expect([on('2026-12-18'), on(TUE), on(WED), on('2026-12-24')]).toEqual(['done', 'blank', 'planned', 'planned']);
    // Before it existed there is nothing planned.
    expect((await t.habit('jessica', 'S1', { month: '2026-11' })).body).toMatchObject({ days: [], doneDays: 0, record: 18 });
  });

  it('[RF-TAR-HABITO-001] C03 Dias não previstos', async () => {
    const recurrence = { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['MO', 'WE'] } as const;
    const t = await setup(routine('S1', ['jessica'], [...morning], { recurrence }));
    expect((await t.habit('jessica', 'S1')).body.days.map((d) => Number(d.date.slice(8)))).toEqual([2, 7, 9, 14, 16, 21, 23, 28, 30]);
  });

  it('[RF-TAR-HABITO-001] C04 Dependente com conta', async () => {
    const t = await setup(routine('S1', ['maya', 'theo'], [...morning]), ...doneOn('S1', 'maya', [TUE]), ...doneOn('S1', 'theo', [WED]));
    expect((await t.habit('theo', 'S1', { memberId: 'maya' })).status).toBe(403);
    expect((await t.habit('theo', 'S1')).body).toMatchObject({ doneDays: 1, streak: 1 });
    expect((await t.habit('guilherme', 'S1', { memberId: 'maya' })).body.doneDays).toBe(1);
    expect((await t.habit('outsider', 'S1', { memberId: 'maya' })).body.code).toBe('not-a-family-member');
  });

  it('only routines, in the last 12 months', async () => {
    const t = await setup(routine('S1', ['jessica'], [...morning], { date: '2025-01-01' }), chore('S2'), routine('S3', ['jessica'], [...morning], { deleted: true }));
    const code = async (seriesId: string, month: string) => (await t.habit('jessica', seriesId, { month })).body.code;
    expect(await code('S2', '2026-12')).toBe('not-a-routine');
    expect([await code('S3', '2026-12'), await code('S9', '2026-12')]).toEqual(['task-not-found', 'task-not-found']);
    expect([await code('S1', '2025-11'), await code('S1', '2027-01')]).toEqual(['period-out-of-range', 'period-out-of-range']);
    // The oldest month comes whole.
    expect((await t.habit('jessica', 'S1', { month: '2025-12' })).body.days).toHaveLength(31);
  });
});

describe('RF-TAR-HABITO-002 Sequência e recorde', () => {
  const streak = async (...marks: TaskMark[]) => {
    const { body } = await (await setup(routine('S1', ['jessica'], [...morning]), ...marks)).habit('jessica', 'S1');
    return [body.streak, body.record];
  };

  it('[RF-TAR-HABITO-002] C01 Sequência em andamento', async () => {
    expect(await streak(...doneOn('S1', 'jessica', daysTo(WED, 7)))).toEqual([7, 7]);
  });

  it('[RF-TAR-HABITO-002] C02 Hoje ainda por fazer', async () => {
    expect(await streak(...doneOn('S1', 'jessica', daysTo(TUE, 6)))).toEqual([6, 6]);
  });

  it('[RF-TAR-HABITO-002] C03 Dia em branco', async () => {
    expect(await streak(...doneOn('S1', 'jessica', [...daysTo('2026-12-21', 5), WED]))).toEqual([1, 5]);
  });

  it('[RF-TAR-HABITO-002] C04 Sem cobrança', async () => {
    expect(await streak(...doneOn('S1', 'jessica', daysTo('2026-12-20', 4)))).toEqual([0, 4]);
  });

  it('[RF-TAR-HABITO-002] C05 Dia pulado', async () => {
    expect(await streak(...doneOn('S1', 'jessica', [...daysTo('2026-12-21', 5), WED]), skippedOn('S1', 'jessica', TUE))).toEqual([6, 6]);
  });

  it('a day with two parts counts when both were done (RN-TAR-HABITO-003)', async () => {
    const t = await setup(
      routine('S1', ['jessica'], ['morning', 'evening']),
      ...doneOn('S1', 'jessica', daysTo(WED, 3)),
      ...doneOn('S1', 'jessica', ['2026-12-21', '2026-12-20'], 'evening'),
      ...doneOn('S1', 'jessica', ['2026-12-20']),
    );
    const { body } = await t.habit('jessica', 'S1');
    expect(body.days.filter((d) => d.state === 'partial').map((d) => d.date)).toEqual([TUE, WED]);
    expect([body.streak, body.record, body.doneDays]).toEqual([0, 2, 2]);
  });

  it('goes on across an edit of "this and the next ones", from either series', async () => {
    const t = await setup(
      routine('S1', ['jessica', 'theo'], [...morning], { endsBefore: '2026-12-21' }),
      routine('S2', ['jessica', 'theo'], [...morning], { date: '2026-12-21', follows: 'S1', title: 'Ler' }),
      routine('S3', ['jessica'], [...morning]),
      ...doneOn('S1', 'jessica', daysTo('2026-12-20', 4)),
      ...doneOn('S2', 'jessica', daysTo(WED, 3)),
    );
    for (const id of ['S1', 'S2']) expect((await t.habit('jessica', id)).body).toMatchObject({ doneDays: 7, streak: 7, record: 7 });
    expect((await t.habit('jessica', 'S3')).body.doneDays).toBe(0);
  });

  it('never more than one year in a row', async () => {
    const t = await setup(routine('S1', ['jessica'], [...morning], { date: '2025-01-01' }), ...doneOn('S1', 'jessica', daysTo(WED, 500)));
    expect((await t.habit('jessica', 'S1')).body).toMatchObject({ streak: 365, record: 365 });
  });
});

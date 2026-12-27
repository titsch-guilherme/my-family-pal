import { describe, expect, it } from 'vitest';
import { FAMILY, setup, WED } from './helpers.ts';

describe('RF-TAR-HABITO-003 Dar uma duração à tarefa', () => {
  it('[RF-TAR-HABITO-003] C01 Com duração', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Escovar os dentes', durationMinutes: 2 });
    await t.chore('guilherme', { title: 'Regar as plantas', date: WED, durationMinutes: 180 });
    expect((await t.day()).of('guilherme').map((o) => o.durationMinutes).sort()).toEqual([180, 2]);
    expect((await t.send('theo', 'CreateRoutine', { title: 'X' })).status).not.toBe(200);
  });

  it('[RF-TAR-HABITO-003] C02 Sem duração', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Escovar os dentes' });
    expect((await t.day()).of('guilherme')[0]?.durationMinutes).toBeNull();
  });

  it('[RF-TAR-HABITO-003] C03 Fora do limite', async () => {
    const t = await setup();
    for (const durationMinutes of [0, 181]) {
      const reply = await t.send('guilherme', 'CreateChore', { title: 'X', assignment: { kind: 'open' }, durationMinutes });
      expect([reply.status, reply.body.code, reply.body.errors?.[0]?.pointer]).toEqual([400, 'validation-failed', '/durationMinutes']);
    }
    expect(t.repo.docs.size).toBe(0);
  });
});

describe('RF-TAR-HABITO-002 Sequência e recorde', () => {
  it('a series cut by an edit is followed by the new one', async () => {
    const t = await setup();
    t.goTo('2026-12-21');
    const id = await t.routine('guilherme', { title: 'Ler' });
    await t.mark('guilherme', (await t.day()).of('guilherme')[0]?.occurrenceKey as string);
    t.goTo(WED);
    const occurrenceKey = (await t.day()).of('guilherme')[0]?.occurrenceKey as string;
    const { newSeriesId } = (await t.update('guilherme', id, { title: 'Ler um capítulo' }, { occurrenceKey })).body.result as { newSeriesId: string };
    expect([(await t.repo.get(FAMILY, 'TASK', id))?.follows, (await t.repo.get(FAMILY, 'TASK', newSeriesId))?.follows]).toEqual([null, id]);
  });
});

import { describe, expect, it } from 'vitest';
import { daily, members, setup, WED, weekly } from './helpers.ts';

const MON = '2026-12-21';
const TUE = '2026-12-22';

describe('RF-TAR-QUADRO-005 Marcar e desmarcar como feita', () => {
  it('[RF-TAR-QUADRO-005] C01 Marcar com um toque', async () => {
    const t = await setup();
    const seriesId = await t.routine('jessica', { title: 'Colocar ração', memberIds: ['jessica'], stars: 2 });
    const [food] = (await t.day()).of('jessica');
    const reply = await t.mark('jessica', food?.occurrenceKey as string);
    expect(reply.body.result).toMatchObject({
      alreadyDone: false,
      starsEarned: 2,
      occurrence: { state: 'done', completion: { countsFor: 'jessica', markedBy: 'jessica', completedAt: '2026-12-23T15:00:00.000Z', date: WED } },
    });
    expect(reply.body.aggregateId).toBe(seriesId);
    expect(reply.body.versions).toEqual([
      { aggregateId: `mark/${food?.occurrenceKey}`, version: 1 },
      { aggregateId: 'balance/jessica', version: 1 },
      { aggregateId: expect.stringMatching(/^star\/jessica~/), version: 1 },
    ]);
    expect(t.events('TaskOccurrenceCompleted')[0]).toMatchObject({ aggregateid: seriesId, data: { type: 'routine', completedBy: 'jessica' } });
  });

  it('[RF-TAR-QUADRO-005] C02 Desmarcar', async () => {
    const t = await setup();
    await t.routine('jessica', { title: 'Colocar ração', memberIds: ['jessica'], stars: 2 });
    t.goTo(MON);
    await t.chore('jessica', { title: 'Pagar a conta', assignment: members('jessica'), date: MON });
    t.goTo(WED);
    for (const o of (await t.day()).of('jessica')) {
      await t.mark('jessica', o.occurrenceKey);
      const reply = await t.act('jessica', 'Reopen', o.occurrenceKey);
      expect(reply.body.result).toMatchObject({ starsReversed: o.stars, occurrence: { state: o.state, completion: null } });
      expect((await t.act('jessica', 'Reopen', o.occurrenceKey)).body.result.starsReversed).toBe(0);
    }
    expect((await t.day()).list('jessica')).toEqual(['Pagar a conta: pending', 'Colocar ração: todo']);
    expect(t.events('TaskOccurrenceReopened')).toHaveLength(2);
  });

  it('[RF-TAR-QUADRO-005] C03 Marcar para outra pessoa', async () => {
    const t = await setup();
    await t.routine('jessica', { title: 'Se comportar à mesa', memberIds: ['maya'] });
    const reply = await t.mark('guilherme', (await t.day()).of('maya')[0]?.occurrenceKey as string);
    expect(reply.body.result.occurrence.completion).toMatchObject({ countsFor: 'maya', markedBy: 'guilherme' });
  });

  it('[RF-TAR-QUADRO-005] C04 Dois aparelhos ao mesmo tempo', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Lavar a louça', assignment: { kind: 'open' }, date: WED });
    const key = (await t.day()).open[0]?.occurrenceKey as string;
    t.repo.beforeNextCommit = () => t.mark('jessica', key);
    const second = await t.mark('guilherme', key);
    expect(second.status).toBe(200);
    expect(second.body.result).toMatchObject({ alreadyDone: true, starsEarned: 0, occurrence: { completion: { countsFor: 'jessica' } } });
    expect(t.events('TaskOccurrenceCompleted')).toHaveLength(1);
  });

  it('[RF-TAR-QUADRO-005] C06 Corrigir um dia passado', async () => {
    const t = await setup();
    t.goTo('2026-12-10');
    await t.routine('guilherme', { title: 'Treinar' });
    t.goTo(WED);
    const on = async (date: string) => (await t.day(date)).of('guilherme')[0];
    const yesterday = (await on(TUE))?.occurrenceKey as string;
    // A routine counts on its own day only.
    expect((await t.mark('guilherme', yesterday)).body.code).toBe('date-not-allowed');
    await t.mark('guilherme', yesterday, { date: TUE });
    expect([(await on(TUE))?.state, (await on(WED))?.state]).toEqual(['done', 'todo']);
    expect([(await on('2026-12-16'))?.canChange, (await on('2026-12-15'))?.canChange, (await on('2026-12-24'))?.canChange]).toEqual([true, false, false]);
    expect((await t.mark('guilherme', (await on('2026-12-15'))?.occurrenceKey as string, { date: '2026-12-15' })).body.code).toBe('date-not-allowed');
    t.goTo('2026-12-30');
    expect((await t.act('guilherme', 'Reopen', yesterday)).body.code).toBe('date-not-allowed');
  });

  it('a key that names nothing is a 404', async () => {
    const t = await setup();
    const id = await t.routine('guilherme', { title: 'Treinar', recurrence: weekly('WE') });
    for (const key of ['lixo', 'S9~2026-12-23~guilherme~morning', `${id}~2026-12-22~guilherme~morning`, `${id}~${WED}~maya~morning`, `${id}~${WED}~guilherme~evening`]) {
      expect((await t.mark('guilherme', key)).body.code, key).toBe('occurrence-not-found');
    }
  });

  it('the same request sent twice counts once', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Treinar' });
    const body = { occurrenceKey: (await t.day()).of('guilherme')[0]?.occurrenceKey, date: WED, today: WED };
    const [first, again] = [await t.send('guilherme', 'CompleteTaskOccurrence', body, 'same-key-1'), await t.send('guilherme', 'CompleteTaskOccurrence', body, 'same-key-1')];
    expect(again.body).toEqual(first.body);
    expect(t.events('TaskOccurrenceCompleted')).toHaveLength(1);
  });
});

describe('RF-TAR-QUADRO-006 Pular uma vez', () => {
  const trash = async () => {
    const t = await setup();
    t.goTo(MON);
    await t.chore('guilherme', { title: 'Levar o lixo', date: MON, recurrence: weekly('MO') });
    t.goTo(WED);
    return { ...t, key: (await t.day()).of('guilherme')[0]?.occurrenceKey as string };
  };

  it('[RF-TAR-QUADRO-006] C01 Pular', async () => {
    const t = await trash();
    expect((await t.act('guilherme', 'Skip', t.key)).body.result.occurrence).toMatchObject({ state: 'skipped', canChange: false });
    const day = await t.day();
    expect([day.list('guilherme'), day.progress('guilherme')]).toEqual([['Levar o lixo: skipped'], { done: 0, total: 0 }]);
    expect((await t.day('2026-12-28')).list('guilherme')).toEqual(['Levar o lixo: todo']);
    expect((await t.mark('guilherme', t.key)).body.code).toBe('occurrence-skipped');
    t.goTo('2026-12-24');
    expect((await t.day()).of('guilherme')).toEqual([]);
  });

  it('[RF-TAR-QUADRO-006] C02 Desfazer', async () => {
    const t = await trash();
    await t.act('guilherme', 'Skip', t.key);
    expect((await t.act('jessica', 'Unskip', t.key)).body.result.occurrence.state).toBe('pending');
    await t.act('guilherme', 'Skip', t.key);
    t.goTo('2026-12-28');
    expect((await t.act('guilherme', 'Unskip', t.key)).body.code).toBe('next-occurrence-started');
    expect(t.events('TaskOccurrenceUnskipped')).toHaveLength(1);
  });

  it('[RF-TAR-QUADRO-006] C03 Tarefa que não se repete', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Renovar passaporte', date: WED });
    const [passport] = (await t.day()).of('guilherme');
    expect(passport?.recurring).toBe(false);
    expect((await t.act('guilherme', 'Skip', passport?.occurrenceKey as string)).body.code).toBe('not-recurring');
  });

  it('a routine whose day is over, or a task already done, is not skipped', async () => {
    const t = await setup();
    t.goTo(TUE);
    await t.routine('guilherme', { title: 'Treinar' });
    const key = (await t.day()).of('guilherme')[0]?.occurrenceKey as string;
    t.goTo(WED);
    expect((await t.act('guilherme', 'Skip', key)).body.code).toBe('occurrence-closed');
    const today = (await t.day()).of('guilherme')[0]?.occurrenceKey as string;
    await t.mark('guilherme', today);
    expect((await t.act('guilherme', 'Skip', today)).body.code).toBe('occurrence-done');
  });
});

describe('RF-TAR-QUADRO-009 O quadro do dependente com conta', () => {
  const family = async () => {
    const t = await setup();
    await t.routine('jessica', { title: 'Escovar os dentes', memberIds: ['theo', 'maya'] });
    await t.chore('jessica', { title: 'Regar as plantas', assignment: { kind: 'open' }, date: WED });
    return t;
  };

  it('[RF-TAR-QUADRO-009] C01 Marcar as próprias', async () => {
    const t = await family();
    const day = await t.day(WED, { as: 'theo' });
    expect(day.members).toEqual(['theo']);
    expect(day.open.map((o) => o.title)).toEqual(['Regar as plantas']);
    const key = day.of('theo')[0]?.occurrenceKey as string;
    expect((await t.mark('theo', key)).status).toBe(200);
    expect((await t.act('theo', 'Reopen', key)).status).toBe(200);
  });

  it('[RF-TAR-QUADRO-009] C02 Pegar uma tarefa livre', async () => {
    const t = await family();
    const reply = await t.mark('theo', (await t.day()).open[0]?.occurrenceKey as string);
    expect(reply.body.result.occurrence.completion).toMatchObject({ countsFor: 'theo', markedBy: 'theo' });
  });

  it('[RF-TAR-QUADRO-009] C03 Sem criar nem mudar', async () => {
    const t = await family();
    const key = (await t.day()).of('theo')[0]?.occurrenceKey as string;
    const replies = [
      await t.act('theo', 'Skip', key),
      await t.act('theo', 'Unskip', key),
      await t.send('theo', 'CreateChore', { title: 'X', assignment: { kind: 'open' } }),
      await t.send('theo', 'CreateRoutine', { title: 'X', memberIds: ['theo'], recurrence: daily, dayParts: ['morning'], startDate: WED }),
    ];
    expect(replies.map((r) => [r.status, r.body.code])).toEqual(replies.map(() => [403, 'adult-required']));
  });

  it('[RF-TAR-QUADRO-009] C04 Pedido direto ao serviço', async () => {
    const t = await family();
    const day = await t.day();
    expect((await t.mark('theo', day.of('maya')[0]?.occurrenceKey as string)).body.code).toBe('dependent-own-tasks-only');
    expect((await t.mark('theo', day.open[0]?.occurrenceKey as string, { completedBy: 'maya' })).status).toBe(403);
    expect((await t.mark('outsider', day.open[0]?.occurrenceKey as string)).body.code).toBe('not-a-family-member');
    expect(t.events('TaskOccurrenceCompleted')).toEqual([]);
  });
});

describe('RF-TAR-QUADRO-010 Comemorar ao concluir todas as tarefas', () => {
  it('[RF-TAR-QUADRO-010] C01 Última tarefa do dia', async () => {
    const t = await setup();
    for (const title of ['Café', 'Treinar', 'Ler']) await t.routine('guilherme', { title });
    await t.chore('guilherme', { title: 'Livre de todos', assignment: { kind: 'open' }, date: WED });
    const answers = [];
    for (const o of (await t.day()).of('guilherme')) answers.push((await t.mark('guilherme', o.occurrenceKey)).body.result.dayCompleted);
    expect(answers).toEqual([false, false, true]);
    expect(t.events('TaskDayCompleted').map((e) => e.data)).toEqual([{ memberId: 'guilherme', date: WED }]);
    // Undone and done again: the member finished again, but the event of the day already went out (RN-TAR-QUADRO-018).
    const key = (await t.day()).of('guilherme')[0]?.occurrenceKey as string;
    await t.act('guilherme', 'Reopen', key);
    expect((await t.mark('guilherme', key)).body.result.dayCompleted).toBe(true);
    expect(t.events('TaskDayCompleted')).toHaveLength(1);
  });

  it('[RF-TAR-QUADRO-010] C04 Dia sem tarefas', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Café' });
    await t.mark('guilherme', (await t.day()).of('guilherme')[0]?.occurrenceKey as string);
    expect((await t.day()).progress('maya')).toEqual({ done: 0, total: 0 });
    expect(t.events('TaskDayCompleted').map((e) => (e.data as { memberId: string }).memberId)).toEqual(['guilherme']);
  });

  it('[RF-TAR-QUADRO-010] C05 Dia passado', async () => {
    const t = await setup();
    t.goTo(TUE);
    await t.routine('guilherme', { title: 'Café' });
    const key = (await t.day()).of('guilherme')[0]?.occurrenceKey as string;
    t.goTo(WED);
    expect((await t.mark('guilherme', key, { date: TUE })).body.result.dayCompleted).toBe(false);
    expect(t.events('TaskDayCompleted')).toEqual([]);
  });
});

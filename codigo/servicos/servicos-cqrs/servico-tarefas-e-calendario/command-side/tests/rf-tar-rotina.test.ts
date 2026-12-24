import { describe, expect, it } from 'vitest';
import { setup, WED, weekly } from './helpers.ts';

describe('RF-TAR-ROTINA-001 Criar uma rotina', () => {
  it('[RF-TAR-ROTINA-001] C01 Rotina diária', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Café' });
    for (const date of [WED, '2026-12-24', '2027-02-10']) {
      expect((await t.day(date)).of('guilherme')).toMatchObject([{ title: 'Café', type: 'routine', dayPart: 'morning', state: 'todo', recurring: true }]);
    }
    expect((await t.day('2026-12-22')).of('guilherme')).toEqual([]);
    expect(t.events('TaskCreated')[0]?.data).toMatchObject({ type: 'routine', memberIds: ['guilherme'], open: false });
    expect(JSON.stringify(t.repo.outbox)).not.toContain('Café');
  });

  it('[RF-TAR-ROTINA-001] C02 Dias da semana', async () => {
    const t = await setup();
    await t.routine('jessica', { title: 'Estudar inglês', memberIds: ['jessica'], recurrence: weekly('MO', 'WE'), dayParts: ['evening'] });
    const shown = [];
    for (const date of [WED, '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30']) {
      if ((await t.day(date)).of('jessica').some((o) => o.dayPart === 'evening')) shown.push(date);
    }
    expect(shown).toEqual([WED, '2026-12-28', '2026-12-30']);
  });

  it('[RF-TAR-ROTINA-001] C03 Mais de uma parte do dia', async () => {
    const t = await setup();
    await t.routine('jessica', { title: 'Colocar ração', memberIds: ['jessica'], dayParts: ['evening', 'morning'] });
    const [morning, evening] = (await t.day()).of('jessica');
    expect([morning?.dayPart, evening?.dayPart]).toEqual(['morning', 'evening']);
    await t.mark('jessica', morning?.occurrenceKey as string);
    expect((await t.day()).of('jessica').map((o) => o.state)).toEqual(['done', 'todo']);
  });

  it('[RF-TAR-ROTINA-001] C04 Campos obrigatórios', async () => {
    const t = await setup();
    const body = { title: 'Café', memberIds: ['guilherme'], recurrence: weekly('MO'), dayParts: ['morning'], startDate: WED };
    for (const [field, value] of [['title', ''], ['title', '   '], ['memberIds', []], ['dayParts', []]] as const) {
      const reply = await t.send('guilherme', 'CreateRoutine', { ...body, [field]: value });
      expect(reply.status, field).toBe(400);
      expect(JSON.stringify(reply.body.errors), field).toContain(field);
    }
    expect((await t.send('guilherme', 'CreateRoutine', { ...body, startDate: '2026-02-30' })).status).toBe(400);
    const ended = await t.send('guilherme', 'CreateRoutine', { ...body, recurrence: { ...weekly('MO'), until: '2026-12-27' } });
    expect([ended.status, ended.body.code]).toEqual([422, 'recurrence-without-dates']);
    expect((await t.send('guilherme', 'CreateRoutine', { ...body, memberIds: ['ninguem'] })).status).toBe(404);
    expect(t.repo.docs.size).toBe(0);
  });

  it('[RF-TAR-ROTINA-001] C05 Ícone sugerido', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Alongar' });
    await t.routine('guilherme', { title: 'Treinar', icon: 'dumbbell' });
    // `null` is the default icon of the app, which only the app draws.
    expect((await t.day()).of('guilherme').map((o) => o.icon)).toEqual([null, 'dumbbell']);
  });
});

describe('RF-TAR-ROTINA-002 Rotina não feita passa em branco', () => {
  it('[RF-TAR-ROTINA-002] C01 No dia seguinte ela volta limpa', async () => {
    const t = await setup();
    t.goTo('2026-12-22');
    await t.routine('guilherme', { title: 'Fio dental' });
    t.goTo(WED);
    const day = await t.day();
    expect(day.of('guilherme')).toMatchObject([{ title: 'Fio dental', state: 'todo', date: WED }]);
    expect(day.progress('guilherme')).toEqual({ done: 0, total: 1 });
  });

  it('[RF-TAR-ROTINA-002] C02 Vários dias sem marcar', async () => {
    const t = await setup();
    t.goTo('2026-12-18');
    await t.routine('jessica', { title: 'Devocional', memberIds: ['jessica'] });
    t.goTo(WED);
    expect((await t.day()).list('jessica')).toEqual(['Devocional: todo']);
    expect(t.repo.docs.size).toBe(1);
  });

  it('[RF-TAR-ROTINA-002] C03 Não entra nas pendências', async () => {
    const t = await setup();
    t.goTo('2026-12-21');
    await t.routine('guilherme', { title: 'Devocional', recurrence: weekly('MO') });
    t.goTo(WED);
    expect((await t.day()).of('guilherme')).toEqual([]);
    expect((await t.day('2026-12-21')).list('guilherme')).toEqual(['Devocional: blank']);
  });

  it('[RF-TAR-ROTINA-002] C04 Sem aviso', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Café' });
    t.goTo('2026-12-26');
    await t.day();
    expect(t.repo.outbox.map((e) => e.type)).toEqual(['mfp.planner.TaskCreated.v1']);
  });

  it('[RF-TAR-ROTINA-002] C05 Parte do dia que já passou', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Café' });
    const [coffee] = (await t.day()).of('guilherme');
    expect(coffee).toMatchObject({ dayPart: 'morning', state: 'todo', canChange: true });
    expect((await t.mark('guilherme', coffee?.occurrenceKey as string)).body.result.occurrence.state).toBe('done');
  });
});

describe('RF-TAR-ROTINA-003 A mesma rotina para vários membros', () => {
  it('[RF-TAR-ROTINA-003] C01 Cada um marca a sua', async () => {
    const t = await setup();
    await t.routine('guilherme', { title: 'Escovar os dentes', memberIds: ['guilherme', 'jessica', 'maya'] });
    await t.mark('jessica', (await t.day()).of('jessica')[0]?.occurrenceKey as string);
    const day = await t.day();
    expect(['guilherme', 'jessica', 'maya'].map((m) => day.of(m)[0]?.state)).toEqual(['todo', 'done', 'todo']);
  });
});

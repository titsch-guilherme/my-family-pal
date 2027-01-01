import { applyFamilyEvent, type FamilyDirectory } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { daily, DIRECTORY, FAMILY, members, setup, WED, weekly } from './helpers.ts';

const MON = '2026-12-21';
const THU = '2026-12-24';

describe('RF-TAR-CHORE-001 Criar uma tarefa doméstica', () => {
  it('[RF-TAR-CHORE-001] C01 Com data', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Comprar presente da Natália', date: '2026-12-28' });
    expect((await t.day('2026-12-28')).list('guilherme')).toEqual(['Comprar presente da Natália: todo']);
    expect((await t.day()).of('guilherme')).toEqual([]);
  });

  it('[RF-TAR-CHORE-001] C02 Com hora', async () => {
    const t = await setup();
    await t.chore('jessica', { title: 'Levar o lixo', assignment: members('jessica'), date: WED, time: '2026-12-23T21:30:00Z' });
    expect((await t.day()).of('jessica')[0]).toMatchObject({ time: '2026-12-23T21:30:00Z', recurring: false });
    // 18:30 in New York: the wall clock does not move when the daylight saving time starts, in March (TAR-P-19).
    await t.chore('jessica', { title: 'Remédio', assignment: members('jessica'), date: WED, time: '2026-12-23T23:30:00Z', recurrence: { ...weekly('WE'), timeZone: 'America/New_York' } });
    const at = async (date: string) => (await t.day(date)).of('jessica').find((o) => o.title === 'Remédio')?.time;
    expect([await at('2026-12-30'), await at('2027-03-17')]).toEqual(['2026-12-30T23:30:00Z', '2027-03-17T22:30:00Z']);
    const refused = async (body: object) => (await t.send('jessica', 'CreateChore', { title: 'X', assignment: members('jessica'), date: WED, ...body })).body.code;
    expect(await refused({ time: '2026-12-26T21:30:00Z' })).toBe('time-not-on-date');
    expect(await refused({ time: '2026-12-23T21:30:00Z', recurrence: daily })).toBe('validation-failed');
    expect(await refused({ time: '2026-12-23T21:30:00Z', recurrence: { ...daily, timeZone: 'Mars/Base' } })).toBe('validation-failed');
    expect(await refused({ recurrence: { ...daily, timeZone: 'America/New_York' } })).toBe('validation-failed');
  });

  it('[RF-TAR-CHORE-001] C03 Sem data', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Consertar a porta' });
    t.goTo('2027-01-15');
    const [door] = (await t.day()).of('guilherme');
    expect(door).toMatchObject({ title: 'Consertar a porta', state: 'todo', date: null });
    await t.mark('guilherme', door?.occurrenceKey as string);
    expect((await t.day()).list('guilherme')).toEqual(['Consertar a porta: done']);
    t.goTo('2027-01-16');
    expect((await t.day()).of('guilherme')).toEqual([]);
    expect((await t.day('2027-01-15')).list('guilherme')).toEqual(['Consertar a porta: done']);
    // Out of the list the board reads every time.
    expect(await t.repo.activeTasks(FAMILY)).toEqual([]);
  });

  it('[RF-TAR-CHORE-001] C04 Toda semana', async () => {
    const t = await setup();
    await t.chore('jessica', { title: 'Lavar o banheiro', assignment: members('jessica'), date: WED, recurrence: { ...weekly('WE'), until: '2027-03-31' } });
    const has = async (date: string) => (await t.day(date)).of('jessica').length;
    expect([await has(WED), await has(THU), await has('2027-01-13'), await has('2027-03-31'), await has('2027-04-07')]).toEqual([1, 0, 1, 1, 0]);
  });

  const daysOf = async (t: Awaited<ReturnType<typeof setup>>, memberId: string, dates: string[]) => {
    const has = [];
    for (const date of dates) if ((await t.day(date)).of(memberId).length > 0) has.push(date);
    return has;
  };

  it('[RF-TAR-CHORE-001] C07 Todo mês, pela semana', async () => {
    const t = await setup();
    await t.chore('jessica', { title: 'Trocar a areia do gato', assignment: members('jessica'), date: '2026-12-29', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'last', weekday: 'TU' } });
    expect(await daysOf(t, 'jessica', ['2026-12-29', '2027-01-19', '2027-01-26', '2027-01-29', '2027-02-23'])).toEqual(['2026-12-29', '2027-01-26', '2027-02-23']);
  });

  it('[RF-TAR-CHORE-001] C08 Todo mês, pelo número do dia', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Pagar o aluguel', date: '2027-01-31', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 31 } });
    expect(await daysOf(t, 'guilherme', ['2027-01-31', '2027-02-27', '2027-02-28', '2027-03-28', '2027-03-31'])).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
  });

  it('[RF-TAR-CHORE-001] C05 Campos obrigatórios', async () => {
    const t = await setup();
    const codes = [];
    for (const body of [
      { title: '', assignment: { kind: 'open' } },
      { title: 'X' },
      { title: 'X', assignment: { kind: 'open' }, time: '2026-12-23T21:30:00Z' },
      { title: 'X', assignment: { kind: 'open' }, recurrence: daily },
      { title: 'X', assignment: { kind: 'open' }, date: WED, reminder: true },
      { title: 'X', assignment: { kind: 'rotation', memberIds: ['guilherme', 'jessica'] }, date: WED },
    ]) {
      codes.push((await t.send('guilherme', 'CreateChore', body)).status);
    }
    expect(codes).toEqual([400, 400, 400, 400, 400, 400]);
    expect(t.repo.docs.size).toBe(0);
  });
});

describe('RF-TAR-CHORE-002 Tarefa doméstica fica pendente até ser feita', () => {
  const pending = async () => {
    const t = await setup();
    t.goTo(MON);
    await t.chore('guilherme', { title: 'Levar o carro à revisão', date: MON });
    await t.chore('guilherme', { title: 'Comprar pão', date: WED });
    t.goTo(WED);
    return t;
  };

  it('[RF-TAR-CHORE-002] C01 Passou do dia', async () => {
    const t = await pending();
    expect((await t.day()).of('guilherme')).toMatchObject([{ title: 'Levar o carro à revisão', state: 'pending', originalDate: MON }, { state: 'todo' }]);
    // Tomorrow does not repeat what is pending today (RN-TAR-QUADRO-005).
    expect((await t.day(THU)).of('guilherme')).toEqual([]);
  });

  it('[RF-TAR-CHORE-002] C02 Fazer depois', async () => {
    const t = await pending();
    const [car] = (await t.day()).of('guilherme');
    const reply = await t.mark('guilherme', car?.occurrenceKey as string);
    expect(reply.body.result.occurrence).toMatchObject({ state: 'done', completion: { date: WED } });
    const day = await t.day();
    expect(day.list('guilherme')).toEqual(['Levar o carro à revisão: done', 'Comprar pão: todo']);
    expect(day.progress('guilherme')).toEqual({ done: 1, total: 2 });
    t.goTo(THU);
    expect((await t.day()).list('guilherme')).toEqual(['Comprar pão: pending']);
  });

  it('[RF-TAR-CHORE-002] C04 Sem insistência', async () => {
    const t = await pending();
    const before = t.repo.outbox.length;
    t.goTo('2026-12-30');
    expect((await t.day()).list('guilherme')).toEqual(['Levar o carro à revisão: pending', 'Comprar pão: pending']);
    expect(t.repo.outbox.length).toBe(before);
  });
});

describe('RF-TAR-CHORE-003 O novo ciclo encerra a pendência anterior', () => {
  it('[RF-TAR-CHORE-003] C01 Começou um novo ciclo', async () => {
    const t = await setup();
    t.goTo('2026-12-16');
    await t.chore('jessica', { title: 'Lavar o banheiro', assignment: members('jessica'), date: '2026-12-16', recurrence: weekly('WE') });
    t.goTo('2026-12-22');
    expect((await t.day()).list('jessica')).toEqual(['Lavar o banheiro: pending']);
    t.goTo(WED);
    expect((await t.day()).of('jessica')).toMatchObject([{ date: WED, state: 'todo' }]);
    expect((await t.day('2026-12-16')).list('jessica')).toEqual(['Lavar o banheiro: notDone']);
  });

  it('[RF-TAR-CHORE-003] C02 Dois dias na mesma semana', async () => {
    const t = await setup();
    t.goTo(MON);
    await t.chore('guilherme', { title: 'Levar o lixo', date: MON, recurrence: weekly('MO', 'TH') });
    t.goTo(THU);
    expect((await t.day()).of('guilherme')).toMatchObject([{ date: THU, state: 'todo' }]);
    const [monday] = (await t.day(MON)).of('guilherme');
    expect(monday?.state).toBe('notDone');
    // Correcting it counts on a day of its own cycle, never on the new one (RN-TAR-QUADRO-011).
    expect((await t.mark('guilherme', monday?.occurrenceKey as string)).body.code).toBe('date-not-allowed');
    expect((await t.mark('guilherme', monday?.occurrenceKey as string, { date: MON })).body.result.occurrence.state).toBe('done');
    expect((await t.day()).progress('guilherme')).toEqual({ done: 0, total: 1 });
  });

  it('[RF-TAR-CHORE-003] C03 Feita com atraso antes do novo ciclo', async () => {
    const t = await setup();
    t.goTo(MON);
    await t.chore('guilherme', { title: 'Levar o lixo', date: MON, recurrence: weekly('MO', 'TH') });
    t.goTo(WED);
    await t.mark('guilherme', (await t.day()).of('guilherme')[0]?.occurrenceKey as string);
    t.goTo(THU);
    expect((await t.day()).of('guilherme')).toMatchObject([{ date: THU, state: 'todo' }]);
    expect((await t.day(WED)).of('guilherme')).toMatchObject([{ date: MON, state: 'done' }]);
  });

  it('[RF-TAR-CHORE-003] C04 Aparelhos em fusos diferentes', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Lavar a louça', assignment: { kind: 'open' }, date: WED, recurrence: daily });
    // The same moment: still Wednesday on one device, already Thursday on the other.
    const [his] = (await t.day(WED, { on: WED })).open;
    const [hers] = (await t.day(THU, { on: THU })).open;
    expect([his?.date, his?.state, hers?.date, hers?.state]).toEqual([WED, 'todo', THU, 'todo']);
    expect((await t.mark('jessica', hers?.occurrenceKey as string, { date: THU, today: THU })).status).toBe(200);
    expect((await t.mark('jessica', hers?.occurrenceKey as string, { date: '2026-12-26', today: '2026-12-26' })).body.code).toBe('invalid-today');
  });

  it('only the next one can be done early, and then it does not come back on its day (RN-TAR-CHORE-010)', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Lavar o carro', date: WED, recurrence: weekly('WE') });
    const key = async (date: string) => (await t.day(date)).of('guilherme')[0];
    const next = await key('2026-12-30');
    expect(next?.canChange).toBe(false);
    expect((await t.mark('guilherme', next?.occurrenceKey as string)).body.code).toBe('date-not-allowed');
    await t.mark('guilherme', (await key(WED))?.occurrenceKey as string);
    expect((await key('2026-12-30'))?.canChange).toBe(true);
    expect((await key('2027-01-06'))?.canChange).toBe(false);
    expect((await t.mark('guilherme', next?.occurrenceKey as string)).status).toBe(200);
    expect(await key('2026-12-30')).toBeUndefined();
    t.goTo('2027-01-01');
    expect((await t.day()).of('guilherme')).toEqual([]);
  });
});

describe('RF-TAR-CHORE-004 Repetir a partir da conclusão', () => {
  const after = (delay: object | null) => ({ mode: 'afterCompletion', delay });

  it('[RF-TAR-CHORE-004] C01 Um tempo depois', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Trocar o filtro do ar', date: MON, recurrence: after({ unit: 'month', interval: 3 }) });
    await t.mark('guilherme', (await t.day()).of('guilherme')[0]?.occurrenceKey as string);
    expect((await t.day('2027-03-23')).list('guilherme')).toEqual(['Trocar o filtro do ar: todo']);
    expect((await t.day()).list('guilherme')).toEqual(['Trocar o filtro do ar: done']);
  });

  it('[RF-TAR-CHORE-004] C02 Logo em seguida', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Encher a jarra de água', assignment: { kind: 'open' }, date: WED, recurrence: after(null) });
    await t.mark('jessica', (await t.day()).open[0]?.occurrenceKey as string);
    const day = await t.day();
    // The done one stays with the open ones, saying who did it, and does not count in their progress.
    expect(day.open.map((o) => [o.title, o.state, o.completion?.countsFor ?? null]).sort()).toEqual([
      ['Encher a jarra de água', 'done', 'jessica'],
      ['Encher a jarra de água', 'todo', null],
    ]);
    expect(day.progress('jessica')).toEqual({ done: 0, total: 0 });
    await t.mark('jessica', day.open.find((o) => o.state === 'todo')?.occurrenceKey as string);
    expect((await t.day()).open.map((o) => o.state).sort()).toEqual(['done', 'done', 'todo']);
  });

  it('[RF-TAR-CHORE-004] C03 Enquanto não é feita', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Trocar o filtro do ar', date: WED, recurrence: after({ unit: 'week', interval: 1 }) });
    t.goTo('2027-01-06');
    expect((await t.day()).of('guilherme')).toMatchObject([{ state: 'pending', originalDate: WED }]);
    expect((await t.day('2026-12-30')).of('guilherme')).toEqual([]);
  });

  it('[RF-TAR-CHORE-004] C04 Desmarcar', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Regar', date: MON, recurrence: after({ unit: 'day', interval: 2 }) });
    const [first] = (await t.day()).of('guilherme');
    const key = first?.occurrenceKey as string;
    await t.mark('guilherme', key);
    expect((await t.day('2026-12-25')).list('guilherme')).toEqual(['Regar: todo']);
    expect((await t.act('guilherme', 'Reopen', key)).body.result.occurrence.state).toBe('pending');
    expect((await t.day('2026-12-25')).of('guilherme')).toEqual([]);
    expect((await t.day()).list('guilherme')).toEqual(['Regar: pending']);
    // Once the next one was done, this one cannot be undone any more (RN-TAR-CHORE-011).
    await t.mark('guilherme', key);
    await t.mark('guilherme', (await t.day('2026-12-25')).of('guilherme')[0]?.occurrenceKey as string);
    expect((await t.act('guilherme', 'Reopen', key)).body.code).toBe('next-occurrence-handled');
  });

  it('undoing two in a row leaves only the first one open (RN-TAR-CHORE-010, -011)', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Encher a jarra de água', date: WED, recurrence: after(null) });
    const openKey = async () => (await t.day()).of('guilherme').find((o) => o.state === 'todo')?.occurrenceKey as string;
    const first = await openKey();
    await t.mark('guilherme', first);
    const second = await openKey();
    await t.mark('guilherme', second);
    await t.act('guilherme', 'Reopen', second);
    await t.act('guilherme', 'Reopen', first);
    expect((await t.day()).of('guilherme').map((o) => o.occurrenceKey)).toEqual([first]);
    expect((await t.mark('guilherme', second)).status).toBe(404);
  });

  it('undoing one gives back the next one somebody had taken, with an event for each mark that changed', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Encher a jarra de água', assignment: { kind: 'open' }, date: WED, recurrence: after(null) });
    const first = (await t.day()).open[0]?.occurrenceKey as string;
    await t.mark('guilherme', first);
    const second = (await t.day()).open.find((o) => o.state === 'todo')?.occurrenceKey as string;
    await t.act('jessica', 'Claim', second);
    const reply = await t.act('guilherme', 'Reopen', first);
    const day = await t.day();
    expect([day.open.map((o) => o.occurrenceKey), day.list('jessica')]).toEqual([[first], []]);
    // The client waits for every version of the answer, so the projector has to hear about each mark (ADR-0078).
    expect(reply.body.versions?.map((v) => v.aggregateId)).toContain(`mark/${second}`);
    expect(t.events('TaskOccurrenceClaimed').at(-1)?.data).toEqual({ occurrenceKey: second, memberId: null });
  });

  it('skipping counts from the day it was skipped (RN-TAR-CHORE-011)', async () => {
    const t = await setup();
    await t.chore('guilherme', { title: 'Regar', date: MON, recurrence: after({ unit: 'day', interval: 2 }) });
    const key = (await t.day()).of('guilherme')[0]?.occurrenceKey as string;
    await t.act('guilherme', 'Skip', key);
    expect((await t.day('2026-12-25')).list('guilherme')).toEqual(['Regar: todo']);
    await t.act('guilherme', 'Unskip', key);
    expect((await t.day()).list('guilherme')).toEqual(['Regar: pending']);
  });
});

describe('RF-TAR-CHORE-005 Deixar livre para quem puder fazer', () => {
  const open = async () => {
    const t = await setup();
    await t.chore('jessica', { title: 'Regar as plantas', assignment: { kind: 'open' }, date: WED, recurrence: weekly('WE'), stars: 3 });
    return { ...t, key: (await t.day()).open[0]?.occurrenceKey as string };
  };

  it('[RF-TAR-CHORE-005] C01 Aparece em "Livres"', async () => {
    const t = await open();
    const day = await t.day();
    expect(day.open).toMatchObject([{ title: 'Regar as plantas', memberId: null, open: true, state: 'todo' }]);
    expect(day.members.flatMap((m) => day.of(m))).toEqual([]);
  });

  it('[RF-TAR-CHORE-005] C02 Quem fez', async () => {
    const t = await open();
    const reply = await t.mark('guilherme', t.key);
    expect(reply.body.result.occurrence.completion).toMatchObject({ countsFor: 'guilherme', markedBy: 'guilherme' });
    const swapped = await t.mark('guilherme', t.key, { completedBy: 'maya' });
    expect(swapped.body.result).toMatchObject({ alreadyDone: false, occurrence: { memberId: null, completion: { countsFor: 'maya', markedBy: 'guilherme' } } });
    const day = await t.day();
    // Approved prototype QuadroTarefas, `livreFeita`: it stays in "Livres".
    expect([day.list('maya'), day.open.map((o) => `${o.title}: ${o.state}`)]).toEqual([[], ['Regar as plantas: done']]);
    expect((await t.mark('theo', t.key)).status).toBe(403);
  });

  it('[RF-TAR-CHORE-005] C03 Pegar para mim', async () => {
    const t = await open();
    expect((await t.act('guilherme', 'Claim', t.key)).body.result.occurrence).toMatchObject({ memberId: 'guilherme', open: true, state: 'todo' });
    const day = await t.day();
    expect([day.open.length, day.list('guilherme')]).toEqual([0, ['Regar as plantas: todo']]);
    expect((await t.day('2026-12-30')).open.length).toBe(1);
    await t.act('guilherme', 'Claim', t.key, { release: true });
    expect((await t.day()).open.length).toBe(1);
    expect(t.events('TaskOccurrenceClaimed').map((e) => (e.data as { memberId: string | null }).memberId)).toEqual(['guilherme', null]);
  });

  it('[RF-TAR-CHORE-005] C04 Alguém pegou antes', async () => {
    const t = await open();
    t.repo.beforeNextCommit = () => t.act('jessica', 'Claim', t.key);
    const reply = await t.act('guilherme', 'Claim', t.key);
    expect([reply.status, reply.body.result.occurrence.memberId]).toEqual([200, 'jessica']);
    expect((await t.act('theo', 'Claim', t.key, { release: true })).status).toBe(403);
    await t.chore('guilherme', { title: 'Do Guilherme', date: WED });
    expect((await t.act('jessica', 'Claim', (await t.day()).of('guilherme')[0]?.occurrenceKey as string)).body.code).toBe('not-open');
  });
});

describe('RF-TAR-CHORE-006 Dar a tarefa a mais de um membro', () => {
  it('[RF-TAR-CHORE-006] C01 Uma para cada', async () => {
    const t = await setup();
    await t.chore('jessica', { title: 'Arrumar o quarto', assignment: members('theo', 'maya'), date: WED });
    await t.mark('theo', (await t.day()).of('theo')[0]?.occurrenceKey as string);
    const day = await t.day();
    expect([day.list('theo'), day.list('maya')]).toEqual([['Arrumar o quarto: done'], ['Arrumar o quarto: todo']]);
  });

  it('[RF-TAR-CHORE-006] C02 Pendência individual', async () => {
    const t = await setup();
    await t.chore('jessica', { title: 'Arrumar o quarto', assignment: members('theo', 'maya'), date: WED });
    await t.mark('theo', (await t.day()).of('theo')[0]?.occurrenceKey as string);
    t.goTo(THU);
    const day = await t.day();
    expect([day.list('theo'), day.list('maya')]).toEqual([[], ['Arrumar o quarto: pending']]);
  });
});

describe('RF-TAR-CHORE-007 Revezar entre membros', () => {
  const rotation = async (...memberIds: string[]) => {
    const t = await setup();
    await t.chore('jessica', { title: 'Lavar a louça', assignment: { kind: 'rotation', memberIds }, date: WED, recurrence: daily });
    return t;
  };

  it('[RF-TAR-CHORE-007] C01 Uma vez de cada', async () => {
    const t = await rotation('guilherme', 'jessica');
    const [today, tomorrow, after] = [await t.day(), await t.day(THU), await t.day('2026-12-25')];
    expect([today.of('guilherme').length, today.of('jessica').length]).toEqual([1, 0]);
    expect([tomorrow.of('guilherme').length, tomorrow.of('jessica').length]).toEqual([0, 1]);
    expect(after.of('guilherme').length).toBe(1);
  });

  it('[RF-TAR-CHORE-007] C02 Quem não fez passa a vez', async () => {
    const t = await rotation('guilherme', 'jessica');
    t.goTo(THU);
    const day = await t.day();
    expect([day.list('guilherme'), day.list('jessica')]).toEqual([[], ['Lavar a louça: todo']]);
    expect((await t.day(WED)).list('guilherme')).toEqual(['Lavar a louça: notDone']);
  });

  it('who leaves the family leaves the rotation (RN-TAR-CHORE-015)', async () => {
    const t = await rotation('guilherme', 'jessica', 'theo');
    t.members.families.set(FAMILY, applyFamilyEvent(DIRECTORY, 'MemberLeft', { memberId: 'jessica' }, `${THU}T09:00:00.000Z`) as FamilyDirectory);
    t.goTo(THU);
    expect((await t.day()).list('theo')).toEqual(['Lavar a louça: todo']);
    expect((await t.day('2026-12-25')).list('guilherme')).toEqual(['Lavar a louça: todo']);
  });
});

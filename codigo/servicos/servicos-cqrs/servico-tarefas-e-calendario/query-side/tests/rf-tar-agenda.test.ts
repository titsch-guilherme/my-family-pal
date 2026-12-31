import type { EventWhen } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { calendarEvent, connection, event, FAMILY, setup } from './helpers.ts';

const timed = (start: string, end: string | null = null): EventWhen => ({ allDay: false, start, end });
const allDay = (startDate: string, endDate = startDate): EventWhen => ({ allDay: true, startDate, endDate });
const week = ['2026-12-21', '2026-12-27'] as const;
const BROKEN = '2026-12-22T14:59:59.000Z';

describe('[RF-TAR-AGENDA-002] Assinar uma agenda por link: no calendário', () => {
  it('[RF-TAR-AGENDA-002] C01 Link válido: os eventos entram na cor do dono, junto com os da família', async () => {
    const t = await setup(connection('L', [{ name: 'Escola', ownerMemberId: 'maya' }]), calendarEvent('ceia', { title: 'Ceia', when: timed('2026-12-24T23:00:00Z') }));
    await t.copied('L-0', 'Reunião', timed('2026-12-24T13:00:00Z', '2026-12-24T14:00:00Z'));
    await t.copied('L-0', 'Recesso', allDay('2026-12-24', '2027-01-05'), true);
    await t.copied('L-0', 'Março', allDay('2027-03-05'));
    const { entries } = (await t.calendar('guilherme', ...week)).body;
    expect(entries.map((e) => [e.kind, e.title, e.memberIds, e.calendarId, e.recurring])).toEqual([
      ['external', 'Recesso', ['maya'], 'L-0', true],
      ['external', 'Reunião', ['maya'], 'L-0', false],
      ['event', 'Ceia', [], null, false],
    ]);
  });

  it('[RF-TAR-CALENDARIO-003] C03 Evento de agenda conectada: só leitura, com a agenda de onde vem; a busca também acha', async () => {
    const t = await setup(connection('L', [{ name: 'Escola' }]));
    await t.copied('L-0', 'Reunião', timed('2026-12-24T13:00:00Z'));
    const [found] = (await t.searchCalendar('jessica', 'reuniao')).body.entries;
    expect(found).toMatchObject({ kind: 'external', title: 'Reunião' });
    const { body } = await t.calendarEvent('jessica', found?.eventId ?? '');
    expect(body).toMatchObject({ kind: 'external', title: 'Reunião', location: 'Sala 3', notes: 'Levar caderno', calendar: { calendarId: 'L-0', name: 'Escola' }, canEdit: false, version: null, createdBy: null });
    expect(await t.calendarEvent('jessica', 'L-0~S2026-12-24~none')).toMatchObject({ status: 404, body: { code: 'event-not-found' } });
  });
});

describe('[RF-TAR-AGENDA-003] Escolher agendas, donos e o que mostrar', () => {
  it('[RF-TAR-AGENDA-003] C02 Mostrar só "Ocupado": nem a cópia que ainda não foi refeita mostra o texto', async () => {
    const t = await setup(connection('L', [{ detail: 'busyOnly' }]));
    await t.copied('L-0', 'Médico', timed('2026-12-24T13:00:00Z'));
    const [entry] = (await t.calendar('jessica', ...week)).body.entries;
    expect(entry).toMatchObject({ kind: 'external', title: null, location: null });
    expect((await t.calendarEvent('guilherme', entry?.eventId ?? '')).body).toMatchObject({ title: null, location: null, notes: null });
    expect((await t.searchCalendar('jessica', 'medico')).body.entries).toEqual([]);
  });

  it('[RF-TAR-AGENDA-003] C01 Ligar uma agenda: a desligada e a desconectada não aparecem', async () => {
    const t = await setup(connection('L', [{ enabled: false }]), connection('M', [{}], { deleted: true }));
    for (const id of ['L-0', 'M-0']) await t.copied(id, `De ${id}`, timed('2026-12-24T13:00:00Z'));
    expect((await t.calendar('jessica', ...week)).body.entries).toEqual([]);
    expect((await t.searchCalendar('jessica', 'de')).body.entries).toEqual([]);
    const event = await t.copy.events(FAMILY, 'L-0', ...week);
    expect((await t.calendarEvent('jessica', event[0]?.id ?? '')).status).toBe(404);
  });

  it('[RF-TAR-AGENDA-003] C03 De quem é a agenda: os eventos dela aparecem como do membro escolhido', async () => {
    for (const [ownerMemberId, memberIds] of [['maya', ['maya']], [null, []]] as const) {
      const t = await setup(connection('L', [{ ownerMemberId }]));
      await t.copied('L-0', 'Reunião', timed('2026-12-24T13:00:00Z'));
      expect((await t.calendar('jessica', ...week)).body.entries.map((e) => e.memberIds)).toEqual([memberIds]);
    }
  });

  it('[RF-TAR-AGENDA-003] C04 Só quem conectou muda: os outros veem só as ligadas, sem o e-mail da conta', async () => {
    const t = await setup(connection('G', [{ name: 'Trabalho' }, { name: 'Pessoal', enabled: false }], { provider: 'google', accountLabel: 'conta@example.com' }), connection('L', [{ name: 'Escola' }]));
    await t.synced('G-0');
    const mine = (await t.connections('jessica')).body;
    expect(mine).toMatchObject({
      accounts: [{ connectionId: 'G', connectedBy: 'jessica', accountLabel: 'conta@example.com', canChange: true, problem: null, lastSyncedAt: '2026-12-23T14:00:00.000Z', calendars: [{ name: 'Pessoal', enabled: false, lastSyncedAt: null }, { name: 'Trabalho', enabled: true }] }],
      links: [{ calendarId: 'L-0', name: 'Escola', canChange: true }],
      enabledCount: 2,
      enabledLimit: 20,
    });
    const theirs = (await t.connections('guilherme')).body;
    expect(theirs.accounts).toMatchObject([{ accountLabel: null, canChange: false, calendars: [{ name: 'Trabalho' }] }]);
    expect(theirs.accounts[0]?.calendars).toHaveLength(1);
    expect((await t.connections('theo')).status).toBe(403);
    expect((await t.connections('outsider')).status).toBe(403);
  });

  it('a dependent sees the calendars of everyone and their own, not those of another member', async () => {
    const t = await setup(connection('L', [{}]), connection('M', [{ ownerMemberId: 'theo' }]), connection('N', [{ ownerMemberId: 'jessica' }]));
    for (const id of ['L-0', 'M-0', 'N-0']) await t.copied(id, id, timed('2026-12-24T13:00:00Z'));
    expect((await t.calendar('theo', ...week)).body.entries.map((e) => e.title)).toEqual(['L-0', 'M-0']);
    const [hidden] = await t.copy.events(FAMILY, 'N-0', ...week);
    expect((await t.calendarEvent('theo', hidden?.id ?? '')).status).toBe(403);
    expect((await t.searchCalendar('theo', 'n-0')).body.entries).toEqual([]);
  });
});

describe('[RF-TAR-AGENDA-005] Avisar e reconectar quando a conexão cai', () => {
  it('[RF-TAR-AGENDA-005] C01 Aviso para quem conectou: um por conta, e ninguém mais recebe', async () => {
    const t = await setup(connection('G', [{}, {}], { provider: 'google', accountLabel: 'conta@example.com' }));
    for (const id of ['G-0', 'G-1']) await t.synced(id, { reauthRequired: true, failingSince: '2026-12-23T14:00:00.000Z' });
    expect((await t.calendar('jessica', ...week)).body.problems).toEqual([{ connectionId: 'G', calendarId: null, problem: 'reauthRequired' }]);
    expect((await t.calendar('guilherme', ...week)).body.problems).toEqual([]);
    expect((await t.connections('jessica')).body.accounts[0]?.problem).toBe('reauthRequired');
  });

  it('[RF-TAR-AGENDA-005] C03 Link que parou de funcionar: só depois de 24 horas, e os eventos continuam', async () => {
    const t = await setup(connection('L', [{}]), connection('M', [{}]));
    await t.copied('L-0', 'Reunião', timed('2026-12-24T13:00:00Z'));
    await t.synced('L-0', { failingSince: BROKEN });
    await t.synced('M-0', { failingSince: '2026-12-22T15:00:00.000Z' });
    const { body } = await t.calendar('jessica', ...week);
    expect(body.problems).toEqual([{ connectionId: null, calendarId: 'L-0', problem: 'notUpdating' }]);
    expect(body.entries).toHaveLength(1);
    expect((await t.connections('jessica')).body.links.map(({ calendarId, problem }) => [calendarId, problem])).toEqual([['L-0', 'notUpdating'], ['M-0', null]]);
  });
});

it('the projector copies the connection and never the credential (RNF-SEG-021)', async () => {
  const t = await setup();
  t.source.put(connection('L', [{ name: 'Escola' }]));
  t.source.put({ kind: 'CREDENTIAL', id: 'L', familyId: FAMILY, version: 1, cipher: 'secret' });
  expect(await t.container.project(event('mfp.planner.ExternalCalendarAdded.v1', { calendarId: 'L-0', kind: 'link' }, { aggregateid: 'L' }))).toBe('applied');
  expect((await t.connections('jessica')).body.links).toMatchObject([{ name: 'Escola' }]);
  expect(await t.read.get(FAMILY, 'CREDENTIAL' as never, 'L')).toBeUndefined();
  t.source.put(connection('L', [{ name: 'Escola' }], { version: 2, deleted: true }));
  await t.container.project(event('mfp.planner.ExternalCalendarRemoved.v1', { calendarId: 'L-0' }, { aggregateid: 'L' }));
  expect((await t.connections('jessica')).body.links).toEqual([]);
});

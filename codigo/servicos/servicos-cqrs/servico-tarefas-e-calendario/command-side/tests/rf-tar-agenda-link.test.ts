import { MemoryExternalCopy } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { createLocalFieldCipher } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { calendarSyncOf, createCalendarSyncEntry } from '../src/adapters/inbound/sqs/calendar-sync-handler.ts';
import { syncMessage } from '../src/adapters/outbound/sqs/sync-message.ts';
import { LinkCalendarSource } from '../src/adapters/outbound/calendars/link-source.ts';
import { MAX_COPIED } from '../src/application/calendar-sync.ts';
import { SourceError } from '../src/ports/calendar-source.ts';
import { FAMILY, setup as commands, type Person } from './helpers.ts';
import { network } from './network.ts';

const SCHOOL = 'https://escola.example/publica-7f3a.ics';
const event = (uid: string, title: string, day = '20261228', extra: string[] = []) =>
  ['BEGIN:VEVENT', `UID:${uid}`, `SUMMARY:${title}`, `DTSTART:${day}T130000Z`, `DTEND:${day}T140000Z`, 'LOCATION:Sala 3', 'DESCRIPTION:Levar <b>caderno</b>', ...extra, 'END:VEVENT'].join('\r\n');
const calendar = (...events: string[]) => `BEGIN:VCALENDAR\r\n${events.join('\r\n')}\r\nEND:VCALENDAR\r\n`;

const setup = async () => {
  const pages: Parameters<typeof network>[0] = { [SCHOOL]: { body: calendar(event('1', 'Reunião')) } };
  const net = network(pages, { 'interno.example': ['10.0.0.8'] });
  const copy = new MemoryExternalCopy();
  const asked: string[][] = [];
  const t = await commands({ copy, links: new LinkCalendarSource(net.options), cipher: createLocalFieldCipher(Buffer.alloc(32, 7).toString('base64')), sync: { request: (_family, ids, reason) => Promise.resolve(void asked.push([reason, ...ids])) } });
  const handle = calendarSyncOf(t.calendars);
  let read = 0;
  /** Delivers the events of the outbox to the synchronization, as the bus does. */
  const deliver = async () => {
    while (read < t.repo.outbox.length) await handle(t.repo.outbox[read++] as never);
  };
  const subscribe = async (person: Person = 'jessica', body: object = {}) => {
    const reply = await t.send<{ calendarId: string }>(person, 'SubscribeCalendarLink', { url: SCHOOL, name: 'Escola', ownerMemberId: null, detail: 'full', ...body });
    await deliver();
    return reply;
  };
  const id = async (body: object = {}) => (await subscribe('jessica', body)).body.result.calendarId;
  return {
    ...t,
    pages,
    opened: net.opened,
    copyOf: copy,
    asked,
    handle,
    deliver,
    subscribe,
    id,
    sync: (calendarId: string, reason: 'asked' | 'due' = 'due') => handle(syncMessage('m', FAMILY, calendarId, reason, new Date()) as never),
    shown: (calendarId: string) => copy.events(FAMILY, calendarId, '2020-01-01', '2030-01-01'),
    update: (person: Person, calendarId: string, body: object = {}) => t.send(person, 'UpdateExternalCalendar', { calendarId, enabled: true, name: 'Escola', ownerMemberId: null, detail: 'full', ...body }),
  };
};

describe('[RF-TAR-AGENDA-002] Assinar uma agenda por link', () => {
  it('[RF-TAR-AGENDA-002] C01 Link válido', async () => {
    const t = await setup();
    const reply = await t.subscribe('jessica', { name: 'Escola', ownerMemberId: 'maya' });
    expect(reply.status).toBe(200);
    const { calendarId } = reply.body.result;
    expect(await t.shown(calendarId)).toMatchObject([{ title: 'Reunião', location: 'Sala 3', notes: 'Levar caderno', when: { start: '2026-12-28T13:00:00Z', end: '2026-12-28T14:00:00Z' } }]);
    expect(await t.repo.connections(FAMILY)).toMatchObject([{ provider: 'link', connectedBy: 'jessica', calendars: [{ calendarId, name: 'Escola', enabled: true, ownerMemberId: 'maya' }] }]);
    expect(t.events('ExternalCalendarAdded').map((e) => e.data)).toEqual([{ calendarId, kind: 'link' }]);
    expect(t.events('ExternalCalendarSynced').map((e) => e.data)).toEqual([{ calendarId, added: 1, updated: 0, removed: 0 }]);
  });

  it('[RF-TAR-AGENDA-002] C01 Link válido: webcal também', async () => {
    const t = await setup();
    expect((await t.subscribe('jessica', { url: SCHOOL.replace('https', 'webcal') })).status).toBe(200);
    expect(t.opened[0]).toBe(SCHOOL);
  });

  it('[RF-TAR-AGENDA-002] C02 Link que não é de agenda', async () => {
    const t = await setup();
    t.pages['https://escola.example/'] = { body: '<html>Escola</html>' };
    const reply = await t.subscribe('jessica', { url: 'https://escola.example/' });
    expect(reply).toMatchObject({ status: 422, body: { code: 'link-not-a-calendar', errors: [{ pointer: '/url' }] } });
    expect(await t.repo.connections(FAMILY)).toEqual([]);
    expect(t.repo.outbox).toEqual([]);
  });

  it('[RF-TAR-AGENDA-002] C03 Endereço não permitido', async () => {
    const t = await setup();
    for (const url of ['https://192.168.0.10/a.ics', 'https://interno.example/a.ics']) expect(await t.subscribe('jessica', { url })).toMatchObject({ status: 422, body: { code: 'link-not-allowed' } });
    // Without HTTPS the contract itself refuses it.
    expect((await t.subscribe('jessica', { url: 'http://escola.example/a.ics' })).status).toBe(400);
    expect(t.opened).toEqual([]);
  });

  it('[RF-TAR-AGENDA-002] C05 Aviso sobre o link: ele fica cifrado e não sai em resposta nem evento', async () => {
    const t = await setup();
    const reply = await t.subscribe();
    const secret = 'publica-7f3a';
    expect(JSON.stringify([reply.body, t.repo.outbox, [...t.repo.docs.values()]])).not.toContain(secret);
    expect([...t.repo.docs.values()].find((d) => d.kind === 'CREDENTIAL')).toMatchObject({ cipher: expect.stringMatching(/^\S{40,}$/) });
    expect(reply.body.versions).toHaveLength(1);
  });

  it('only an adult connects, and nothing is opened for whoever may not', async () => {
    const t = await setup();
    expect(await t.subscribe('theo')).toMatchObject({ status: 403, body: { code: 'adult-required' } });
    expect((await t.subscribe('outsider')).status).toBe(403);
    expect(t.opened).toEqual([]);
  });

  it('the family has at most 20 calendars on, links included', async () => {
    const t = await setup();
    const ids: string[] = [];
    for (let i = 0; i < 20; i += 1) ids.push(await t.id({ name: `Agenda ${i}` }));
    expect(await t.subscribe()).toMatchObject({ status: 422, body: { code: 'calendar-limit' } });
    expect((await t.send('jessica', 'RemoveExternalCalendar', { calendarId: ids[0] })).status).toBe(200);
    expect((await t.subscribe()).status).toBe(200);
  });

  it('a file that is too large and an address that does not answer say so', async () => {
    const t = await setup();
    t.pages['https://a.example/big.ics'] = { headers: { 'content-length': '99999999' } };
    expect(await t.subscribe('jessica', { url: 'https://a.example/big.ics' })).toMatchObject({ status: 422, body: { code: 'link-too-large' } });
    expect(await t.subscribe('jessica', { url: 'https://a.example/gone.ics' })).toMatchObject({ status: 422, body: { code: 'link-unreachable' } });
  });
});

describe('[RF-TAR-AGENDA-003] Escolher agendas, donos e o que mostrar', () => {
  it('[RF-TAR-AGENDA-003] C02 Mostrar só "Ocupado": título, local e notas não são guardados', async () => {
    const t = await setup();
    const id = await t.id({ detail: 'busyOnly' });
    expect(await t.shown(id)).toMatchObject([{ title: null, location: null, notes: null, when: { start: '2026-12-28T13:00:00Z' } }]);
  });

  it('[RF-TAR-AGENDA-003] C02 Mostrar só "Ocupado": o texto já guardado é apagado, e volta com "Tudo"', async () => {
    const t = await setup();
    t.pages[SCHOOL] = (headers) => (headers['if-none-match'] ? { status: 304 } : { headers: { etag: '"1"' }, body: calendar(event('1', 'Reunião')) });
    const id = await t.id();
    await t.update('jessica', id, { detail: 'busyOnly' });
    await t.deliver();
    expect(await t.shown(id)).toMatchObject([{ title: null, location: null, notes: null }]);
    await t.update('jessica', id);
    await t.deliver();
    expect(await t.shown(id)).toMatchObject([{ title: 'Reunião' }]);
    expect(t.events('ExternalCalendarUpdated').map((e) => e.data)).toEqual([{ calendarId: id, enabled: true, detail: 'busyOnly' }, { calendarId: id, enabled: true, detail: 'full' }]);
  });

  it('[RF-TAR-AGENDA-003] C01 Ligar uma agenda: desligada, os eventos saem; ligada, voltam', async () => {
    const t = await setup();
    const id = await t.id();
    await t.update('jessica', id, { enabled: false });
    await t.deliver();
    expect(await t.shown(id)).toEqual([]);
    await t.update('jessica', id);
    await t.deliver();
    expect(await t.shown(id)).toHaveLength(1);
  });

  it('[RF-TAR-AGENDA-003] C04 Só quem conectou muda', async () => {
    const t = await setup();
    const id = await t.id();
    expect(await t.update('guilherme', id, { name: 'Outra' })).toMatchObject({ status: 403, body: { code: 'only-who-connected' } });
    expect(await t.subscribe('guilherme', { calendarId: id })).toMatchObject({ status: 403, body: { code: 'only-who-connected' } });
    expect(await t.update('jessica', 'X-0')).toMatchObject({ status: 404, body: { code: 'calendar-not-found' } });
    expect(await t.update('jessica', id, { ownerMemberId: 'nobody' })).toMatchObject({ status: 404, body: { code: 'member-not-found' } });
  });
});

describe('[RF-TAR-AGENDA-004] Manter as agendas atualizadas', () => {
  it('[RF-TAR-AGENDA-004] C01 Mudança na agenda de fora e C02 evento apagado', async () => {
    const t = await setup();
    t.pages[SCHOOL] = { body: calendar(event('1', 'Reunião'), event('2', 'Festa'), event('3', 'Prova')) };
    const id = await t.id();
    t.pages[SCHOOL] = { body: calendar(event('1', 'Reunião', '20261229'), event('3', 'Prova'), event('4', 'Passeio')) };
    expect(await t.sync(id)).toBe('synced');
    expect((await t.shown(id)).map((e) => [e.title, e.when.allDay ? '' : e.when.start.slice(0, 10)]).sort()).toEqual([['Passeio', '2026-12-28'], ['Prova', '2026-12-28'], ['Reunião', '2026-12-29']]);
    expect(t.events('ExternalCalendarSynced').at(-1)?.data).toEqual({ calendarId: id, added: 1, updated: 1, removed: 1 });
    expect(await t.sync(id)).toBe('unchanged');
  });

  it('[RF-TAR-AGENDA-004] C03 Pedir uma atualização: as ligadas, no máximo uma vez por minuto', async () => {
    const t = await setup();
    const [a, b] = [await t.id(), await t.id({ name: 'Time' })];
    await t.update('jessica', b, { enabled: false });
    expect((await t.send('guilherme', 'RefreshExternalCalendar', {})).status).toBe(200);
    expect(t.asked).toEqual([['asked', a]]);
    expect((await t.send('theo', 'RefreshExternalCalendar', {})).status).toBe(403);
    expect(await t.sync(a, 'asked')).toBe('too-soon');
    t.after({ minutes: 1 });
    expect(await t.sync(a, 'asked')).toBe('unchanged');
  });

  it('[RF-TAR-AGENDA-004] C04 Agenda de fora indisponível: os eventos ficam e o serviço tenta de novo mais tarde', async () => {
    const t = await setup();
    const id = await t.id();
    t.pages[SCHOOL] = { status: 503 };
    t.after({ minutes: 60 });
    const waits: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      expect(await t.sync(id)).toBe('failed');
      const state = await t.copyOf.state({ familyId: FAMILY, calendarId: id });
      waits.push((Date.parse(state?.nextAt ?? '') - t.now().getTime()) / 60_000);
    }
    expect(waits).toEqual([5, 10, 20, 40, 60, 60]);
    expect(await t.shown(id)).toHaveLength(1);
    expect(t.events('CalendarConnectionBroken')).toEqual([]);
  });

  it('each calendar is read when its time comes: after 60 minutes, and up to 100 while nothing changes', async () => {
    const t = await setup();
    const id = await t.id();
    expect(await t.calendars.sweep()).toBe(0);
    t.after({ minutes: 60 });
    expect(await t.calendars.sweep()).toBe(1);
    expect(t.asked).toEqual([['due', id]]);
    const next = async () => {
      await t.sync(id);
      return (Date.parse((await t.copyOf.state({ familyId: FAMILY, calendarId: id }))?.nextAt ?? '') - t.now().getTime()) / 60_000;
    };
    expect([await next(), await next(), await next(), await next(), await next()]).toEqual([70, 80, 90, 100, 100]);
  });

  it('a reading that dies in the middle counts as an attempt, and does not fill the queue', async () => {
    const t = await setup();
    const id = await t.id();
    const state = () => t.copyOf.state({ familyId: FAMILY, calendarId: id });
    t.after({ minutes: 60 });
    // The function stops: nothing after the reading runs, not even the error.
    const digests = t.copyOf.digests;
    t.copyOf.digests = () => new Promise(() => {});
    t.pages[SCHOOL] = { body: calendar(event('2', 'Festa')) };
    void t.sync(id);
    await expect.poll(async () => (await state())?.reading).toBe(true);
    const sweeps = async (minutes: number) => {
      let due = 0;
      for (let i = 0; i < minutes; i += 1) {
        t.after({ minutes: 1 });
        due += await t.calendars.sweep();
      }
      return due;
    };
    expect(await sweeps(4)).toBe(0);
    expect(await t.sync(id)).toBe('too-soon');
    expect(await sweeps(1)).toBe(1);
    void t.sync(id);
    await expect.poll(async () => (await state())?.failures).toBe(2);
    expect(await sweeps(9)).toBe(0);
    expect(await sweeps(1)).toBe(1);
    t.copyOf.digests = digests;
    expect(await t.sync(id)).toBe('synced');
    expect(await state()).toMatchObject({ failures: 0, reading: false, failingSince: null });
  });

  it('a first reading that dies is tried again by the sweep', async () => {
    const t = await setup();
    const digests = t.copyOf.digests;
    t.copyOf.digests = () => new Promise(() => {});
    const { calendarId } = (await t.send<{ calendarId: string }>('jessica', 'SubscribeCalendarLink', { url: SCHOOL, name: 'Escola', ownerMemberId: null, detail: 'full' })).body.result;
    const added = t.events('ExternalCalendarAdded')[0] as never;
    void t.handle(added);
    await expect.poll(async () => (await t.copyOf.state({ familyId: FAMILY, calendarId }))?.reading).toBe(true);
    t.copyOf.digests = digests;
    expect(await t.handle(added)).toBe('too-soon');
    t.after({ minutes: 5 });
    expect(await t.calendars.sweep()).toBe(1);
    expect(await t.sync(calendarId)).toBe('synced');
  });

  it('the period moves on: after a day everything is read again, even without a change', async () => {
    const t = await setup();
    const weekly = calendar(event('1', 'Aula', '20261202', ['RRULE:FREQ=DAILY']));
    t.pages[SCHOOL] = (headers) => (headers['if-none-match'] ? { status: 304 } : { headers: { etag: '"1"' }, body: weekly });
    const id = await t.id();
    const days = async () => (await t.shown(id)).map((e) => (e.when.allDay ? '' : e.when.start.slice(0, 10))).sort();
    const last = (await days()).at(-1);
    t.after({ minutes: 60 });
    expect(await t.sync(id)).toBe('unchanged');
    t.after({ minutes: 24 * 60 });
    expect(await t.sync(id)).toBe('synced');
    expect((await days()).at(-1)).toBe(new Date(Date.parse(last ?? '') + 86_400_000).toISOString().slice(0, 10));
  });

  it('a calendar with too many days keeps the nearest ones', async () => {
    const t = await setup();
    t.pages[SCHOOL] = { body: calendar(...Array.from({ length: 20 }, (_, i) => event(`${i}`, `Aula ${i}`, '20261201', ['RRULE:FREQ=DAILY']))) };
    const id = await t.id();
    const found = await t.shown(id);
    expect(found).toHaveLength(MAX_COPIED);
    expect(found.some((e) => !e.when.allDay && e.when.start.startsWith('2026-12-24'))).toBe(true);
  });

  it('a long text in an event of every day is read once, not once per day', async () => {
    const t = await setup();
    const long = `DESCRIPTION:${'<b>a\\n</b>'.repeat(200_000)}`;
    t.pages[SCHOOL] = { body: calendar(event('1', 'Aula', '20261201', ['RRULE:FREQ=DAILY']).replace(/DESCRIPTION:.*/, () => long)) };
    const started = performance.now();
    const found = await t.shown(await t.id());
    expect(found.length).toBeGreaterThan(300);
    expect(found.every((e) => e.notes?.length === 8000)).toBe(true);
    // It took more than 30 seconds, and more memory than the function has.
    expect(performance.now() - started).toBeLessThan(4000);
  });

  it('a choice that changes while the calendar is read is followed', async () => {
    const t = await setup();
    const id = await t.id();
    let once = true;
    t.pages[SCHOOL] = () => {
      if (once) void t.update('jessica', id, { detail: 'busyOnly' });
      once = false;
      return { body: calendar(event('1', 'Segredo')) };
    };
    t.copyOf.write = ((write) => async (...args: Parameters<typeof write>) => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return write.apply(t.copyOf, args);
    })(t.copyOf.write);
    await t.sync(id);
    expect(await t.shown(id)).toMatchObject([{ title: null }]);
  });
});

describe('[RF-TAR-AGENDA-005] Avisar e reconectar quando a conexão cai', () => {
  it('[RF-TAR-AGENDA-005] C03 Link que parou de funcionar: avisa depois de 24 horas, uma vez, e trocar o link resolve', async () => {
    const t = await setup();
    const id = await t.id({ ownerMemberId: 'maya' });
    t.pages[SCHOOL] = { status: 404 };
    t.after({ minutes: 60 });
    await t.sync(id);
    t.after({ minutes: 24 * 60 });
    await t.sync(id);
    expect(t.events('CalendarConnectionBroken')).toEqual([]);
    t.after({ minutes: 1 });
    await t.sync(id);
    await t.sync(id);
    expect(t.events('CalendarConnectionBroken').map((e) => e.data)).toEqual([{ calendarId: id, reason: 'notUpdating' }]);
    expect(await t.shown(id)).toHaveLength(1);

    t.pages['https://escola.example/nova.ics'] = { body: calendar(event('9', 'Matrícula')) };
    expect((await t.subscribe('jessica', { calendarId: id, url: 'https://escola.example/nova.ics', ownerMemberId: 'maya' })).body.result).toEqual({ calendarId: id });
    expect(await t.shown(id)).toMatchObject([{ title: 'Matrícula' }]);
    expect(await t.copyOf.state({ familyId: FAMILY, calendarId: id })).toMatchObject({ failingSince: null, announced: false });
  });
});

describe('[RF-TAR-AGENDA-006] Desconectar uma agenda ou conta', () => {
  it('[RF-TAR-AGENDA-006] C03 Tirar um link: os eventos e o link são apagados', async () => {
    const t = await setup();
    const id = await t.id();
    expect((await t.send('jessica', 'RemoveExternalCalendar', { calendarId: id })).status).toBe(200);
    expect(await t.repo.connections(FAMILY)).toEqual([]);
    await t.deliver();
    expect(await t.shown(id)).toEqual([]);
    expect(await t.copyOf.statuses(FAMILY)).toEqual([]);
    expect([...t.repo.docs.values()].find((d) => d.kind === 'CREDENTIAL')).toMatchObject({ cipher: null });
    expect(t.events('ExternalCalendarRemoved').map((e) => e.data)).toEqual([{ calendarId: id }]);
    // Late or again, it finds nothing to do.
    await t.sync(id);
    await t.handle(t.events('ExternalCalendarRemoved')[0] as never);
    await t.handle(t.events('ExternalCalendarAdded')[0] as never);
    expect(await t.shown(id)).toEqual([]);
    expect(await t.send('jessica', 'RemoveExternalCalendar', { calendarId: id })).toMatchObject({ status: 404, body: { code: 'calendar-not-found' } });
  });

  it('an administrator also removes it; another adult does not', async () => {
    const t = await setup();
    const mine = (await t.subscribe('guilherme')).body.result.calendarId;
    expect((await t.send('jessica', 'RemoveExternalCalendar', { calendarId: mine })).status).toBe(403);
    expect((await t.send('guilherme', 'RemoveExternalCalendar', { calendarId: await t.id() })).status).toBe(200);
  });

  it('[RF-TAR-AGENDA-006] C02 Sair da família: as agendas que a pessoa conectou saem junto', async () => {
    const t = await setup();
    const [hers, his] = [await t.id(), (await t.subscribe('guilherme')).body.result.calendarId];
    const left = { type: 'mfp.family.MemberLeft.v1', familyid: FAMILY, data: { memberId: 'jessica', kind: 'adult' } } as never;
    await t.handle(left);
    await t.handle(left);
    await t.deliver();
    expect((await t.repo.connections(FAMILY)).map((c) => c.connectedBy)).toEqual(['guilherme']);
    expect([await t.shown(hers), (await t.shown(his)).length]).toEqual([[], 1]);
    await t.handle({ type: 'mfp.family.FamilyDeleted.v1', familyid: FAMILY, data: { familyId: FAMILY } } as never);
    await t.deliver();
    expect([await t.repo.connections(FAMILY), await t.shown(his)]).toEqual([[], []]);
  });
});

it('a failure of the service itself goes back to the queue instead of counting against the calendar', async () => {
  const t = await setup();
  const id = await t.id();
  t.copyOf.digests = () => Promise.reject(new Error('throttled'));
  await expect(t.sync(id)).rejects.toThrow('throttled');
  expect(new SourceError('unreachable').message).not.toContain('http');
});

it('the entry takes messages of the queue and the schedule', async () => {
  const t = await setup();
  await t.subscribe();
  const entry = createCalendarSyncEntry(t.calendars, { env: 'test', version: 'test', logLevel: 'silent', pseudonymSecret: undefined });
  expect(await entry({ Records: [{ messageId: 'm1', body: JSON.stringify({ detail: t.events('ExternalCalendarAdded')[0] }) }, { messageId: 'm2', body: '{}' }] } as never)).toEqual({ batchItemFailures: [{ itemIdentifier: 'm2' }] });
  t.after({ minutes: 100 });
  expect(await entry({})).toEqual({ due: 1 });
});

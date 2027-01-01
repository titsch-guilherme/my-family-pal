import type { CloudEvent } from '@mfp/contracts';
import { applyFamilyEvent } from '@mfp/servico-tarefas-e-calendario-shared';
import { createLocalFieldCipher } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { leaveShared, withoutMember } from '../src/application/member-erasure.ts';
import { createRemindersEntry, remindersOf } from '../src/adapters/inbound/sqs/reminders-handler.ts';
import { MemoryReminderPlans } from '../src/adapters/outbound/memory/memory-reminder-plans.ts';
import { planMessage } from '../src/adapters/outbound/sqs/plan-message.ts';
import { createReminders, ProjectionBehindError, reminderContext } from '../src/application/reminders.ts';
import type { PlanRef } from '../src/ports/reminder-plans.ts';
import { daily, FAMILY, members, setup as commands, weekly, WED } from './helpers.ts';

const NY = 'America/New_York';
const timed = (start: string) => ({ allDay: false, start });

interface Asked {
  readonly reminderId: string;
  readonly fireAt: string;
  readonly itemAt: string | null;
  readonly recipientMemberIds: string[];
  readonly category: string;
  readonly target: object;
  readonly encryptedTitle: string;
}

/** The commands, with the reminders that follow their events as the bus delivers them. It is 15:00 UTC of Wednesday, 23. */
const setup = async () => {
  const t = await commands();
  const cipher = createLocalFieldCipher(Buffer.alloc(32, 9).toString('base64'));
  const queued: PlanRef[] = [];
  const ids = { n: 0 };
  /** What happens each time it waits for the projection of the members. */
  const waits: Array<() => Promise<unknown>> = [];
  const reminders = createReminders({
    repo: t.repo,
    directory: t.members,
    plans: new MemoryReminderPlans(t.repo),
    cipher,
    clock: { now: t.now },
    ids: { next: () => `R${(ids.n += 1)}` },
    requests: { request: (refs) => Promise.resolve(void queued.push(...refs)) },
    wait: () => (waits.shift() ?? (() => Promise.resolve()))(),
  });
  const handle = remindersOf(reminders);
  let read = 0;
  const waiting = new Map<string, Asked>();
  /** What the notifications service keeps from the events. */
  const deliver = async () => {
    while (read < t.repo.outbox.length) {
      const event = t.repo.outbox[read++] as CloudEvent;
      const data = event.data as Asked;
      if (event.type === 'mfp.planner.ReminderScheduled.v1') waiting.set(data.reminderId, data);
      else if (event.type === 'mfp.planner.ReminderCancelled.v1') waiting.delete(data.reminderId);
      else await handle(event);
    }
  };
  /** The reminders asked for and not gone off nor cancelled, in order: time and people. */
  const shown = async () => {
    await deliver();
    return [...waiting.values()].filter((r) => Date.parse(r.fireAt) > t.now().getTime()).sort((a, b) => (a.fireAt < b.fireAt ? -1 : 1));
  };
  const familyEvent = (name: string, data: object, at = '2026-12-23T15:00:00.000Z') =>
    ({ specversion: '1.0', id: 'E', source: 'mfp/x', type: `mfp.family.${name}.v1`, time: at, familyid: FAMILY, data }) as unknown as CloudEvent;
  /** The projection of the members gets the event. */
  const project = async (name: string, data: object, at = '2026-12-23T15:00:00.000Z') => {
    const known = t.members.families.get(FAMILY);
    const next = name === 'FamilyDeleted' || !known ? undefined : applyFamilyEvent(known, name, data as Record<string, unknown>, at);
    if (!next) t.members.families.delete(FAMILY);
    else if (next !== 'unchanged') t.members.families.set(FAMILY, next);
  };
  return {
    ...t,
    reminders,
    waits,
    project,
    handle,
    queued,
    shown,
    list: async () => (await shown()).map((r) => `${r.fireAt} ${r.recipientMemberIds.join(',')}`),
    title: async ({ reminderId, encryptedTitle }: Asked) => cipher.decrypt(Buffer.from(encryptedTitle, 'base64').toString(), reminderContext(FAMILY, reminderId)),
    /** The schedule runs and the queue delivers. */
    sweep: async () => {
      await deliver();
      await reminders.sweep();
      for (const ref of queued.splice(0)) await handle(planMessage('m', ref, t.now()) as CloudEvent);
      await deliver();
    },
    /** Only this service gets it. */
    family: (name: string, data: object, at?: string) => handle(familyEvent(name, data, at)),
    /** The projection got it first, as it almost always does. */
    known: async (name: string, data: object, at?: string) => {
      await project(name, data, at);
      return handle(familyEvent(name, data, at));
    },
    trash: (body: object = {}) => t.chore('guilherme', { title: 'Levar o lixo', date: WED, time: `${WED}T21:30:00Z`, ...body }),
    event: async (body: object = {}) =>
      (await t.send<{ eventId: string }>('jessica', 'CreateEvent', { title: 'Consulta da Maya', when: timed('2026-12-24T13:00:00Z'), memberIds: ['jessica'], reminders: ['1hour'], timeZone: NY, ...body })).body.result.eventId,
  };
};

describe('[RF-TAR-LEMBRETE-002] Lembrar de uma tarefa doméstica com hora', () => {
  it('[RF-TAR-LEMBRETE-002] C01 Lembrete na hora', async () => {
    const t = await setup();
    const seriesId = await t.trash();
    const [asked, ...others] = await t.shown();
    const occurrenceKey = `${seriesId}~${WED}~guilherme`;
    expect(asked).toMatchObject({ reminderId: occurrenceKey, fireAt: `${WED}T21:30:00Z`, itemAt: `${WED}T21:30:00Z`, recipientMemberIds: ['guilherme'], category: 'chore', target: { kind: 'task', seriesId, occurrenceKey } });
    expect(others).toEqual([]);
    expect(await t.title(asked as Asked)).toBe('Levar o lixo');
    expect(JSON.stringify(t.repo.outbox)).not.toContain('lixo');
  });

  it('[RF-TAR-LEMBRETE-002] C01 Lembrete na hora: sem hora ou desligado não há', async () => {
    const t = await setup();
    await t.trash({ time: undefined });
    await t.trash({ reminder: false });
    await t.trash({ time: `${WED}T14:00:00Z` });
    expect(await t.list()).toEqual([]);
  });

  it('[RF-TAR-LEMBRETE-002] C01 Lembrete na hora: cada responsável tem o seu', async () => {
    const t = await setup();
    const seriesId = await t.trash({ assignment: members('guilherme', 'jessica') });
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme`, `${WED}T21:30:00Z jessica`]);
    await t.mark('jessica', `${seriesId}~${WED}~jessica`);
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme`]);
  });

  it('[RF-TAR-LEMBRETE-002] C02 Já foi feita', async () => {
    const t = await setup();
    const seriesId = await t.trash();
    const key = `${seriesId}~${WED}~guilherme`;
    await t.shown();
    await t.mark('guilherme', key);
    expect(await t.list()).toEqual([]);
    expect(t.events('ReminderCancelled').map((e) => e.data)).toEqual([{ reminderId: key }]);
    await t.act('guilherme', 'Reopen', key);
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme`]);
    await t.remove('guilherme', seriesId, 'all');
    expect(await t.list()).toEqual([]);
  });

  it('[RF-TAR-LEMBRETE-002] C03 Mudou de hora', async () => {
    const t = await setup();
    const seriesId = await t.trash();
    await t.shown();
    await t.update('guilherme', seriesId, { time: `${WED}T23:00:00Z` });
    expect(await t.list()).toEqual([`${WED}T23:00:00Z guilherme`]);
    await t.update('guilherme', seriesId, { title: 'Levar o lixo e o vidro' });
    expect(await t.title((await t.shown())[0] as Asked)).toBe('Levar o lixo e o vidro');
  });

  it('[RF-TAR-LEMBRETE-002] C04 Tarefa livre', async () => {
    const t = await setup();
    const seriesId = await t.trash({ assignment: { kind: 'open' } });
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme,jessica`]);
    await t.act('jessica', 'Claim', `${seriesId}~${WED}~open`);
    expect(await t.list()).toEqual([`${WED}T21:30:00Z jessica`]);
  });

  it('a chore of somebody without an account calls the adults who do it too or, without any, who created it', async () => {
    const t = await setup();
    await t.trash({ assignment: members('maya') });
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme`]);
    await t.trash({ time: `${WED}T22:00:00Z`, assignment: members('maya', 'jessica') });
    expect((await t.list()).slice(1)).toEqual([`${WED}T22:00:00Z jessica`, `${WED}T22:00:00Z jessica`]);
  });

  it('of a series only the next one waits, and it is asked for when the one before goes off, at the same local time', async () => {
    const t = await setup();
    t.goTo('2027-03-12');
    await t.chore('guilherme', { title: 'Regar', date: '2027-03-12', time: '2027-03-12T22:00:00Z', recurrence: { ...daily, timeZone: NY } });
    expect(await t.list()).toEqual(['2027-03-12T22:00:00Z guilherme']);
    t.after({ minutes: 7 * 60 + 1 });
    await t.sweep();
    expect(await t.list()).toEqual(['2027-03-13T22:00:00Z guilherme']);
    // Daylight saving starts on the 14th: 17:00 there is 21:00 UTC from then on.
    t.after({ minutes: 24 * 60 });
    await t.sweep();
    expect(await t.list()).toEqual(['2027-03-14T21:00:00Z guilherme']);
    // What went off is not cancelled: it may still be on its way.
    expect(t.events('ReminderCancelled')).toEqual([]);
  });

  it('in a rotation it goes to whose turn it is', async () => {
    const t = await setup();
    await t.trash({ assignment: { kind: 'rotation', memberIds: ['jessica', 'guilherme'] }, recurrence: { ...weekly('WE'), timeZone: NY } });
    expect(await t.list()).toEqual([`${WED}T21:30:00Z jessica`]);
    t.after({ minutes: 7 * 60 });
    await t.sweep();
    expect(await t.list()).toEqual(['2026-12-30T21:30:00Z guilherme']);
  });

  it('done early or deleted only that time, the following one waits', async () => {
    const t = await setup();
    const seriesId = await t.trash({ recurrence: { ...daily, timeZone: NY } });
    await t.mark('guilherme', `${seriesId}~${WED}~guilherme`);
    expect(await t.list()).toEqual(['2026-12-24T21:30:00Z guilherme']);
    await t.act('guilherme', 'Skip', `${seriesId}~2026-12-24~guilherme`);
    expect(await t.list()).toEqual(['2026-12-25T21:30:00Z guilherme']);
    await t.act('guilherme', 'Unskip', `${seriesId}~2026-12-24~guilherme`);
    expect(await t.list()).toEqual(['2026-12-24T21:30:00Z guilherme']);
    for (let day = 24; day <= 30; day += 1) await t.remove('guilherme', seriesId, 'this', `${seriesId}~2026-12-${day}~guilherme`);
    expect(await t.list()).toEqual(['2026-12-31T21:30:00Z guilherme']);
  });

  it('a message delivered again asks for nothing new', async () => {
    const t = await setup();
    await t.trash();
    await t.shown();
    const before = t.repo.outbox.length;
    await t.handle(t.repo.outbox[0] as CloudEvent);
    await t.sweep();
    expect(t.repo.outbox).toHaveLength(before);
  });

  it('two runs at the same time leave one plan', async () => {
    const t = await setup();
    const seriesId = await t.trash();
    const again = () => t.reminders.plan({ familyId: FAMILY, planId: `task~${seriesId}` });
    t.repo.beforeNextCommit = again;
    await again();
    expect(t.events('ReminderScheduled')).toHaveLength(1);
  });

  it('whoever leaves stops being called, whoever gets an account starts', async () => {
    const t = await setup();
    await t.trash({ assignment: { kind: 'open' } });
    await t.event({ memberIds: [], when: timed('2026-12-26T13:00:00Z') });
    await t.shown();
    await t.known('MemberLeft', { memberId: 'jessica' });
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme`, '2026-12-26T12:00:00Z guilherme,theo']);
    await t.known('AccountLinkedToMember', { memberId: 'maya', userId: 'U-maya' });
    expect((await t.list())[1]).toBe('2026-12-26T12:00:00Z guilherme,theo,maya');
    await t.known('FamilyDeleted', {});
    expect(await t.list()).toEqual([]);
  });

  it('two changes of the family with the projection behind: each one waits for it, and nobody is left out', async () => {
    const t = await setup();
    await t.event({ memberIds: ['jessica', 'maya'], when: timed('2026-12-26T13:00:00Z') });
    await t.shown();
    const linked = ['AccountLinkedToMember', { memberId: 'maya', userId: 'U-maya' }] as const;
    const left = ['MemberLeft', { memberId: 'theo' }] as const;
    // It does not plan with members it knows to be old: the queue keeps the message.
    await expect(t.family(...linked)).rejects.toThrow(ProjectionBehindError);
    await expect(t.family(...left)).rejects.toThrow(ProjectionBehindError);
    // In the meantime somebody changes the event, still without the account of Maya.
    const eventId = (t.events('CalendarEventCreated').at(-1)?.data as { eventId: string }).eventId;
    const version = t.repo.docs.get(`${FAMILY}|CALEVENT|${eventId}`)?.version;
    expect((await t.send('jessica', 'UpdateEvent', { eventId, scope: 'all', expectedVersion: version, changes: { title: 'Consulta' } })).status).toBe(200);
    expect(await t.list()).toEqual(['2026-12-26T12:00:00Z jessica']);
    // The projection catches up while the first one waits.
    t.waits.push(() => t.project(...linked), () => t.project(...left));
    await t.family(...linked);
    expect(await t.list()).toEqual(['2026-12-26T12:00:00Z jessica,maya']);
    await t.project(...left);
    await t.family(...left);
    expect(await t.list()).toEqual(['2026-12-26T12:00:00Z jessica,maya']);
  });

  it('an older change that writes last does not undo the newer one', async () => {
    const t = await setup();
    await t.event({ memberIds: ['jessica', 'maya'], when: timed('2026-12-26T13:00:00Z') });
    await t.shown();
    const link = { memberId: 'maya', userId: 'U-maya' };
    // Planned with the account of Maya; before it writes, she no longer has one, and that change finds nothing to do.
    t.repo.beforeNextCommit = () => t.known('AccountUnlinkedFromMember', { memberId: 'maya' }, '2026-12-23T15:00:01.000Z');
    await t.known('AccountLinkedToMember', link);
    expect(await t.list()).toEqual(['2026-12-26T12:00:00Z jessica']);
  });

  it('a mark undone while the plan of the finished chore is being written leaves the reminder', async () => {
    const t = await setup();
    const seriesId = await t.trash();
    const key = `${seriesId}~${WED}~guilherme`;
    await t.shown();
    const before = t.repo.outbox.length;
    await t.mark('guilherme', key);
    const completed = t.repo.outbox.slice(before)[0] as CloudEvent;
    t.repo.beforeNextCommit = async () => {
      await t.act('guilherme', 'Reopen', key);
      await t.reminders.plan({ familyId: FAMILY, planId: `task~${seriesId}` });
    };
    await t.handle(completed);
    expect(await t.list()).toEqual([`${WED}T21:30:00Z guilherme`]);
  });

  it('the function takes messages of the queue and, on its schedule, queues what is due', async () => {
    const t = await setup();
    const seriesId = await t.trash({ recurrence: { ...daily, timeZone: NY } });
    const entry = createRemindersEntry(t.reminders, { env: 'test', version: 'test', logLevel: 'silent', pseudonymSecret: undefined });
    expect(await entry({ Records: [{ messageId: '1', body: JSON.stringify({ detail: t.repo.outbox[0] }) }, { messageId: '2', body: '{}' }] })).toMatchObject({ batchItemFailures: [{ itemIdentifier: '2' }] });
    expect(await entry({})).toEqual({ due: 0 });
    t.after({ minutes: 7 * 60 });
    expect(await entry({})).toEqual({ due: 1 });
    expect(t.queued).toEqual([{ familyId: FAMILY, planId: `task~${seriesId}` }]);
  });
});

describe('[RF-TAR-LEMBRETE-003] Lembrar de um evento', () => {
  it('[RF-TAR-LEMBRETE-003] C01 Antes do evento', async () => {
    const t = await setup();
    const eventId = await t.event({ memberIds: ['jessica', 'guilherme'], reminders: ['1hour', 'atStart'] });
    const [first, second] = await t.shown();
    expect(first).toMatchObject({ reminderId: `${eventId}~once~1hour`, fireAt: '2026-12-24T12:00:00Z', itemAt: '2026-12-24T13:00:00Z', recipientMemberIds: ['guilherme', 'jessica'], category: 'event', target: { kind: 'event', eventId, occurrenceDate: null } });
    expect(second).toMatchObject({ reminderId: `${eventId}~once~atStart`, fireAt: '2026-12-24T13:00:00Z' });
    expect(await t.title(first as Asked)).toBe('Consulta da Maya');
  });

  it('[RF-TAR-LEMBRETE-003] C01 Antes do evento: 10 e 30 minutos, 1 dia e, em dia inteiro, 9h do dia anterior de lá', async () => {
    const t = await setup();
    await t.event({ when: timed('2026-12-25T13:00:00Z'), reminders: ['10min', '30min'] });
    await t.event({ when: timed('2026-12-26T13:00:00Z'), reminders: ['1day'] });
    await t.event({ when: { allDay: true, startDate: '2026-12-28', endDate: '2026-12-29' }, reminders: undefined });
    expect((await t.shown()).map((r) => [r.fireAt, r.itemAt])).toEqual([
      ['2026-12-25T12:30:00Z', '2026-12-25T13:00:00Z'],
      ['2026-12-25T12:50:00Z', '2026-12-25T13:00:00Z'],
      ['2026-12-25T13:00:00Z', '2026-12-26T13:00:00Z'],
      ['2026-12-27T14:00:00Z', null],
    ]);
  });

  it('[RF-TAR-LEMBRETE-003] C02 Participante sem conta', async () => {
    const t = await setup();
    await t.event({ memberIds: ['maya'] });
    expect(await t.list()).toEqual(['2026-12-24T12:00:00Z jessica']);
    await t.event({ memberIds: ['maya', 'guilherme'], when: timed('2026-12-24T15:00:00Z') });
    expect((await t.list())[1]).toBe('2026-12-24T14:00:00Z guilherme');
    await t.event({ memberIds: ['maya', 'theo'], when: timed('2026-12-24T17:00:00Z') });
    expect((await t.list())[2]).toBe('2026-12-24T16:00:00Z theo,jessica');
  });

  it('[RF-TAR-LEMBRETE-003] C03 Evento cancelado', async () => {
    const t = await setup();
    const eventId = await t.event();
    await t.shown();
    await t.send('jessica', 'DeleteEvent', { eventId, scope: 'all' });
    expect(await t.list()).toEqual([]);
    expect(t.events('ReminderCancelled').map((e) => e.data)).toEqual([{ reminderId: `${eventId}~once~1hour` }]);
  });

  it('[RF-TAR-LEMBRETE-003] C04 Agenda conectada', async () => {
    const t = await setup();
    expect(await t.handle({ type: 'mfp.planner.ExternalCalendarSynced.v1', familyid: FAMILY, data: { calendarId: 'c', added: 3, updated: 0, removed: 0 } } as unknown as CloudEvent)).toBe('ignored');
    expect(await t.list()).toEqual([]);
  });

  it('of a repeating event the next one waits, with what was changed or deleted only that time', async () => {
    const t = await setup();
    const eventId = await t.event({ recurrence: { ...weekly('TH'), timeZone: NY } });
    expect(await t.list()).toEqual(['2026-12-24T12:00:00Z jessica']);
    await t.send('jessica', 'DeleteEvent', { eventId, occurrenceDate: '2026-12-24', scope: 'this' });
    expect((await t.shown()).map((r) => r.reminderId)).toEqual([`${eventId}~2026-12-31~1hour`]);
    const version = t.repo.docs.get(`${FAMILY}|CALEVENT|${eventId}`)?.version;
    const changes = { when: timed('2026-12-29T18:00:00Z') };
    expect((await t.send('jessica', 'UpdateEvent', { eventId, occurrenceDate: '2027-01-07', scope: 'this', expectedVersion: version, changes })).status).toBe(200);
    expect(await t.list()).toEqual(['2026-12-29T17:00:00Z jessica']);
  });

  it('nobody but the notifications service can use the titles: they are bound to the family and to the reminder', async () => {
    const t = await setup();
    await t.event();
    const [asked] = await t.shown();
    await expect(t.title({ ...(asked as Asked), reminderId: 'other' })).rejects.toThrow();
  });

  it.each(['theo', 'jessica'])('[RNF-PRIV-006] the reminders of %s, asked for and cancelled, leave the outbox with them', async (gone) => {
    for (const assignment of [members(gone), members(gone, 'maya'), { kind: 'rotation', memberIds: [gone, 'maya'] }]) {
      const t = await setup();
      await t.trash({ assignment, recurrence: { ...daily, timeZone: NY } });
      await t.shown();
      await t.known('MemberRemoved', { memberId: gone });
      let n = 0;
      await leaveShared({ repo: t.repo, directory: t.members, clock: { now: t.now }, ids: { next: () => `N${(n += 1)}` } })(FAMILY, gone);
      await t.shown();
      expect(t.events('ReminderCancelled')).not.toEqual([]);
      const left = t.repo.outbox.filter((e) => withoutMember({ PK: `FAMILY#${FAMILY}`, SK: `EVENT#${e.id}`, detail: e } as never, gone));
      expect(JSON.stringify(left)).not.toContain(gone);
    }
  });

  it('[RNF-PRIV-006] the reminder of a turn of who left, given to who stays, is theirs all along', async () => {
    const t = await setup();
    const seriesId = await t.trash({ assignment: members('theo'), recurrence: { ...daily, timeZone: NY } });
    const [asked] = await t.shown();
    await t.send('jessica', 'UpdateTask', { seriesId, occurrenceKey: asked?.reminderId, scope: 'this', changes: { assignment: members('jessica') }, today: WED, expectedVersion: 1 });
    expect(await t.list()).toEqual([`${WED}T21:30:00Z jessica`]);
    await t.known('MemberRemoved', { memberId: 'theo' });
    // The erasure comes 15 minutes later: until then the turn is still on, and nothing is taken back to be asked for again.
    expect(await t.list()).toEqual([`${WED}T21:30:00Z jessica`]);
    expect(t.events('ReminderCancelled')).toEqual([]);
    const before = t.repo.outbox.length;
    let n = 0;
    await leaveShared({ repo: t.repo, directory: t.members, clock: { now: t.now }, ids: { next: () => `N${(n += 1)}` } })(FAMILY, 'theo');
    expect(await t.list()).toContain(`${WED}T21:30:00Z jessica`);
    expect(JSON.stringify(t.repo.outbox.slice(before))).not.toContain('theo');
  });
});

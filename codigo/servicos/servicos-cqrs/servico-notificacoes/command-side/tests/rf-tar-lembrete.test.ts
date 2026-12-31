// RF-TAR-LEMBRETE-001 to -005 on this service: devices, who is reminded, when, and what the notification says.
import { describe, expect, it } from 'vitest';
import { FAMILY, setup } from './helpers.ts';

const AT = '2026-12-24T18:30:00.000Z';
const LATER = '2026-12-24T20:00:00.000Z';

describe('RF-TAR-LEMBRETE-001 turning reminders on in the device', () => {
  it('[RF-TAR-LEMBRETE-001] C03 Sair da conta: the device no longer gets the reminders of who left', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.device('guilherme', 'tablet-001');
    const left = await t.run('UnregisterDevice', 'guilherme', { deviceId: 'phone-0001' });
    expect(left.statusCode, left.body).toBe(200);
    await t.remind('r1', AT, ['guilherme']);
    await t.at(AT);
    expect(t.got()).toEqual(['tablet-001']);
  });

  it('[RF-TAR-LEMBRETE-001] C03 Sair da conta: signing in with another account takes the device from the previous one', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.device('jessica', 'phone-0001');
    await t.remind('r1', AT, ['guilherme']);
    await t.remind('r2', LATER, ['jessica']);
    await t.at(LATER);
    expect(t.sent.map((s) => s.notification.reminderId)).toEqual(['r2']);
    // The first account asking to leave now does not touch the device of the second.
    await t.run('UnregisterDevice', 'guilherme', { deviceId: 'phone-0001' });
    expect((await t.accounts.account('U-jessica')).devices).toHaveLength(1);
    expect(await t.accounts.ownerOf('phone-0001')).toBe('U-jessica');
  });
});

describe('RF-TAR-LEMBRETE-002 reminder of a chore', () => {
  it('[RF-TAR-LEMBRETE-002] C01 Lembrete na hora: every device of whoever has the chore gets it, once', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.device('guilherme', 'tablet-001', { platform: 'ios' });
    await t.device('jessica', 'phone-0002');
    await t.remind('r1', AT, ['guilherme']);
    await t.at('2026-12-24T18:29:59.000Z');
    expect(t.sent).toEqual([]);
    expect(await t.at(AT)).toEqual(['sent']);
    expect(t.got()).toEqual(['phone-0001', 'tablet-001']);
    expect(t.sent[0]?.notification).toMatchObject({ familyId: FAMILY, category: 'chore', target: { kind: 'task', seriesId: 'S1' }, details: { title: 'Levar o lixo', itemAt: AT } });
    // The same message delivered twice.
    await t.deliver({ familyId: FAMILY, reminderId: 'r1', fireAt: AT, attempt: 0 });
    expect(t.sent).toHaveLength(2);
  });

  it('[RF-TAR-LEMBRETE-002] C02 Já foi feita: cancelled before, nothing is sent, even if the call still comes', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.remind('r1', AT, ['guilherme']);
    t.set('2026-12-24T18:00:00.000Z');
    expect(await t.cancel('r1')).toBe('cancelled');
    expect(t.waiting.size).toBe(0);
    expect(await t.deliver({ familyId: FAMILY, reminderId: 'r1', fireAt: AT, attempt: 0 })).toBe('early');
    // It waits in the queue in two steps, and finds the reminder cancelled.
    expect(await t.at(AT)).toEqual(['early', 'stale']);
    expect(t.sent).toEqual([]);
  });

  it('[RF-TAR-LEMBRETE-002] C03 Mudou de hora: it goes out at the new time and not at the old one', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.remind('r1', AT, ['guilherme']);
    const old = [...t.waiting.values()][0];
    await t.remind('r1', LATER, ['guilherme']);
    expect([...t.waiting.values()].map((d) => d.fireAt)).toEqual([LATER]);
    // Even when the old schedule could not be deleted.
    t.set(AT);
    expect(await t.deliver(old as never)).toBe('stale');
    await t.at(LATER);
    expect(t.sent.map((s) => s.notification.details?.itemAt)).toEqual([LATER]);
  });

  it('[RF-TAR-LEMBRETE-002] C04 Tarefa livre: every adult asked for gets it, except who turned chores off', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.device('jessica', 'phone-0002');
    await t.remind('r1', AT, ['guilherme', 'jessica']);
    await t.at(AT);
    expect(t.got()).toEqual(['phone-0001', 'phone-0002']);
    await t.run('UpdateReminderPreferences', 'jessica', { chores: false });
    await t.remind('r2', LATER, ['guilherme', 'jessica']);
    await t.at(LATER);
    expect(t.got()).toEqual(['phone-0001', 'phone-0001', 'phone-0002']);
  });
});

describe('RF-TAR-LEMBRETE-003 reminder of an event', () => {
  const event = { category: 'event', title: 'Consulta da Maya', itemAt: '2026-12-24T19:30:00.000Z' };

  it('[RF-TAR-LEMBRETE-003] C01 Antes do evento: goes out at the time asked for, with the time of the event', async () => {
    const t = await setup();
    await t.device('jessica', 'phone-0002');
    await t.remind('e1', AT, ['jessica'], event);
    await t.at(AT);
    expect(t.sent[0]?.notification).toMatchObject({ category: 'event', details: { title: 'Consulta da Maya', itemAt: '2026-12-24T19:30:00.000Z' } });
  });

  it('[RF-TAR-LEMBRETE-003] C02 Participante sem conta: who has no account gets nothing, and the adults asked for do', async () => {
    const t = await setup();
    await t.device('jessica', 'phone-0002');
    await t.remind('e1', AT, ['maya', 'jessica'], event);
    await t.remind('e2', LATER, ['maya'], event);
    expect(await t.at(LATER)).toEqual(['sent', 'nobody']);
    expect(t.got()).toEqual(['phone-0002']);
  });

  it('[RF-TAR-LEMBRETE-003] C03 Evento cancelado: nothing is sent, in whatever order the events arrive', async () => {
    const t = await setup();
    await t.device('jessica', 'phone-0002');
    expect(await t.cancel('e1', { id: '01B' })).toBe('cancelled');
    expect(await t.remind('e1', AT, ['jessica'], { ...event, id: '01A' })).toBe('older');
    expect(await t.at(AT)).toEqual([]);
    expect(await t.deliver({ familyId: FAMILY, reminderId: 'e1', fireAt: AT, attempt: 0 })).toBe('stale');
    expect(t.sent).toEqual([]);
  });

  it('[RF-TAR-LEMBRETE-003] C04 Agenda conectada: an event of a connected calendar asks for nothing here', async () => {
    const t = await setup();
    await t.device('jessica', 'phone-0002');
    expect(await t.tell('planner.ExternalCalendarAdded', { calendarId: 'C1' })).toBe('ignored');
    expect(t.waiting.size).toBe(0);
  });
});

describe('RF-TAR-LEMBRETE-004 what the notification says', () => {
  it('[RF-TAR-LEMBRETE-004] C03 Esconder detalhes: neither the title nor the time leaves the service', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.device('jessica', 'phone-0002');
    await t.run('UpdateReminderPreferences', 'guilherme', { hideDetails: true });
    await t.remind('r1', AT, ['guilherme', 'jessica']);
    await t.at(AT);
    const of = (id: string) => t.sent.find((s) => s.device.deviceId === id)?.notification;
    expect(of('phone-0001')?.details).toBeNull();
    expect(JSON.stringify(of('phone-0001'))).not.toContain('lixo');
    expect(of('phone-0002')?.details?.title).toBe('Levar o lixo');
  });
});

describe('RF-TAR-LEMBRETE-005 choosing the reminders', () => {
  it('[RF-TAR-LEMBRETE-005] C01 Desligar um tipo: the other type goes on, and so do the other people', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.device('jessica', 'phone-0002');
    const saved = await t.run('UpdateReminderPreferences', 'jessica', { chores: false });
    expect(saved.statusCode, saved.body).toBe(200);
    await t.remind('r1', AT, ['guilherme', 'jessica']);
    await t.remind('e1', AT, ['jessica'], { category: 'event' });
    await t.at(AT);
    expect(t.sent.map((s) => [s.device.deviceId, s.notification.category]).sort()).toEqual([['phone-0001', 'chore'], ['phone-0002', 'event']]);
  });

  it('[RF-TAR-LEMBRETE-005] C02 Mesma escolha em todos os aparelhos: it belongs to the person, also on a device added later', async () => {
    const t = await setup();
    await t.device('jessica', 'phone-0002');
    await t.run('UpdateReminderPreferences', 'jessica', { events: false });
    await t.device('jessica', 'tablet-002');
    await t.remind('e1', AT, ['jessica'], { category: 'event' });
    expect(await t.at(AT)).toEqual(['nobody']);
    // Turning one back on leaves the others as they were.
    await t.run('UpdateReminderPreferences', 'jessica', { hideDetails: true });
    expect((await t.accounts.account('U-jessica')).choices).toEqual({ chores: true, events: false, hideDetails: true });
  });
});

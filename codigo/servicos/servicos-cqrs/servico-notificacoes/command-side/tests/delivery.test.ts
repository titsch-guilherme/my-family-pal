// RNF-DISP-010 and RNF-PRIV-019: at most once on each device, retries, tokens that are no longer good, accounts that leave.
import { createFamilyErasure } from '@mfp/service-kit/data-erasure';
import { describe, expect, it } from 'vitest';
import { FAMILY, setup } from './helpers.ts';

const AT = '2026-12-24T18:30:00.000Z';
const ready = async () => {
  const t = await setup();
  await t.device('guilherme', 'phone-0001');
  await t.device('guilherme', 'tablet-001');
  await t.remind('r1', AT, ['guilherme']);
  return t;
};

describe('[RNF-DISP-010] delivery', () => {
  it('tries again only the device that failed, soon, and at least a minute later when FCM is busy', async () => {
    const t = await ready();
    t.answers.set('token-phone-0001', ['failed', 'busy']);
    expect(await t.at('2026-12-24T18:30:05.000Z')).toEqual(['retrying', 'retrying']);
    expect(t.got()).toEqual(['tablet-001']);
    expect(t.queued.map((q) => new Date(q.dueAt).toISOString())).toEqual(['2026-12-24T18:31:05.000Z']);
    expect(await t.at('2026-12-24T18:32:00.000Z')).toEqual(['sent']);
    expect(t.got()).toEqual(['phone-0001', 'tablet-001']);
    expect(t.measured.map((m) => m.outcome).sort()).toEqual(['accepted', 'accepted', 'busy', 'failed']);
  });

  it('hands over to the dead-letter queue after the last try', async () => {
    const t = await ready();
    t.answers.set('token-phone-0001', Array(9).fill('failed'));
    await expect(t.at('2026-12-24T18:40:00.000Z')).rejects.toThrow('could not be reached');
    expect(t.got()).toEqual(['tablet-001']);
  });

  it('waits in the queue when it is called early, for 15 minutes at most', async () => {
    const t = await ready();
    const delivery = { familyId: FAMILY, reminderId: 'r1', fireAt: AT, attempt: 0 };
    expect(await t.deliver(delivery)).toBe('early');
    expect(t.queued[0]?.dueAt).toBe(Date.parse('2026-12-24T12:15:00.000Z'));
    t.set('2026-12-24T18:29:58.500Z');
    t.queued.length = 0;
    await t.deliver(delivery);
    expect(t.queued[0]?.dueAt).toBe(Date.parse('2026-12-24T18:30:00.500Z'));
  });

  it('does not remind of something long over, nor schedule it', async () => {
    const t = await ready();
    t.set('2026-12-24T19:31:00.000Z');
    expect(await t.deliver({ familyId: FAMILY, reminderId: 'r1', fireAt: AT, attempt: 0 })).toBe('late');
    expect(await t.remind('r2', AT, ['guilherme'])).toBe('late');
    expect(t.sent).toEqual([]);
  });

  it('the same event delivered twice leaves one schedule and one notification', async () => {
    const t = await setup();
    await t.device('guilherme', 'phone-0001');
    await t.remind('r1', AT, ['guilherme'], { id: '01X' });
    expect(await t.remind('r1', AT, ['guilherme'], { id: '01X' })).toBe('scheduled');
    expect(t.waiting.size).toBe(1);
    await t.at(AT);
    expect(t.sent).toHaveLength(1);
  });
});

describe('events handled at the same time', () => {
  it('a reminder asked for again while the cancelling was undoing its schedule keeps it', async () => {
    const t = await ready();
    const { unschedule } = t.schedules;
    t.schedules.unschedule = async (delivery) => {
      t.schedules.unschedule = unschedule;
      await t.remind('r1', AT, ['guilherme']);
      await unschedule(delivery);
    };
    expect(await t.cancel('r1')).toBe('cancelled');
    expect(t.waiting.size).toBe(1);
    expect(await t.at(AT)).toEqual(['sent']);
  });
});

describe('[RNF-PRIV-019] devices and accounts', () => {
  it('forgets a device whose token was refused, but not one that has another token by now', async () => {
    const t = await ready();
    t.answers.set('token-phone-0001', ['refused']);
    await t.at(AT);
    expect((await t.accounts.account('U-guilherme')).devices.map((d) => d.deviceId)).toEqual(['tablet-001']);
    expect(await t.accounts.ownerOf('phone-0001')).toBeUndefined();
    const [old] = (await t.accounts.account('U-guilherme')).devices;
    await t.device('guilherme', 'tablet-001', { pushToken: 'renewed' });
    await t.accounts.dropRefused('U-guilherme', old as never);
    expect((await t.accounts.account('U-guilherme')).devices[0]?.pushToken).toBe('renewed');
  });

  /** The token is renewed, or the write fails, while the device is being taken out: it must never end up half there. */
  const orphans = (t: Awaited<ReturnType<typeof setup>>) => {
    const items = [...t.table.items.values()];
    const owners = items.filter((i) => i.entity === 'DeviceOwner').map((i) => `${String(i.userId)} ${String(i.PK)}`).sort();
    const devices = items.filter((i) => i.entity === 'Device').map((i) => `${String(i.PK).slice('USER#'.length)} ${String(i.SK)}`).sort();
    return { owners, devices };
  };

  it('a device leaves whole or not at all, so the next account on it gets nothing of the previous one', async () => {
    const t = await ready();
    t.table.beforeNextWrite = async () => Promise.reject(new Error('down'));
    await expect(t.accounts.unregister('U-guilherme', 'phone-0001')).rejects.toThrow('down');
    let { owners, devices } = orphans(t);
    expect(devices).toEqual(owners);
    const [old] = (await t.accounts.account('U-guilherme')).devices;
    t.table.beforeNextWrite = () => t.device('guilherme', 'phone-0001', { pushToken: 'renewed' });
    await t.accounts.dropRefused('U-guilherme', old as never);
    ({ owners, devices } = orphans(t));
    expect(devices).toEqual(owners);
    await t.device('jessica', 'phone-0001', { pushToken: 'renewed' });
    await t.at(AT);
    expect(t.got()).toEqual(['tablet-001']);
  });

  it('the oldest device making room does not take the owner away from another account', async () => {
    const t = await setup();
    for (let i = 0; i < 20; i += 1) {
      t.set(new Date(Date.parse('2026-12-24T12:00:00.000Z') + i * 1000).toISOString());
      await t.device('guilherme', `phone-${String(i).padStart(4, '0')}`);
    }
    t.table.beforeNextWrite = () => t.device('jessica', 'phone-0000');
    expect((await t.device('guilherme', 'phone-9999')).statusCode).toBe(200);
    expect(await t.accounts.ownerOf('phone-0000')).toBe('U-jessica');
    const { owners, devices } = orphans(t);
    expect(devices).toEqual(owners);
  });

  it('[RF-BKO-ACAO-003] C01 the sessions ended: the lost phone gets nothing, the choices stay, and signing in brings it back', async () => {
    const t = await ready();
    await t.run('UpdateReminderPreferences', 'guilherme', { hideDetails: true });
    t.set('2026-12-24T13:00:00.000Z');
    await t.device('guilherme', 'phone-new1');
    expect(await t.tell('family.UserSessionsEnded', { userId: 'U-guilherme' }, { familyid: 'none', time: '2026-12-24T12:30:00.000Z' })).toBe('signed-out');
    expect((await t.accounts.account('U-guilherme')).devices.map((d) => d.deviceId)).toEqual(['phone-new1']);
    expect(await t.accounts.ownerOf('phone-0001')).toBeUndefined();
    await t.device('guilherme', 'tablet-001');
    await t.at(AT);
    expect(t.got()).toEqual(['phone-new1', 'tablet-001']);
    expect(t.sent.every((s) => s.notification.details === null)).toBe(true);
  });

  it('who left the family gets no more reminders of it; who deleted the account leaves nothing here', async () => {
    const t = await ready();
    await t.tell('family.MemberLeft', { memberId: 'guilherme', kind: 'adult' });
    expect(await t.at(AT)).toEqual(['nobody']);
    await t.run('UpdateReminderPreferences', 'jessica', { events: false });
    await t.device('jessica', 'phone-0002');
    expect(await t.tell('family.UserAccountDeleted', { userId: 'U-jessica' }, { familyid: 'none' })).toBe('erased');
    expect([...t.table.items.values()].filter((i) => ['Choices', 'Device', 'DeviceOwner'].includes(String(i.entity)) && JSON.stringify(i).includes('U-jessica'))).toEqual([]);
  });

  it('an older event about a member changes nothing', async () => {
    const t = await setup();
    await t.tell('family.MemberRemoved', { memberId: 'guilherme', kind: 'adult' });
    await t.tell('family.MemberJoined', { memberId: 'guilherme', kind: 'adult', userId: 'U-guilherme' }, { time: '2026-12-24T11:00:00.000Z' });
    expect((await t.reminders.members(FAMILY)).find((m) => m.memberId === 'guilherme')).toEqual({ memberId: 'guilherme', userId: null, active: false });
  });

  it('[RN-IDF-FAMILIA-009] DIV-2740: of a deleted family nobody is left, and a member who arrives late does not come back', async () => {
    const t = await ready();
    for (let again = 0; again < 2; again += 1) {
      expect(await t.tell('family.FamilyDeleted', { familyId: FAMILY })).toBe('member');
      expect(await t.tell('family.MemberJoined', { memberId: 'guilherme', kind: 'adult', userId: 'U-guilherme' })).toBe('member');
      expect(await t.reminders.members(FAMILY)).toEqual([]);
    }
    expect(await t.at(AT)).toEqual(['nobody']);
  });

  it('[RNF-PRIV-006] the erasure of a deleted family takes its reminders and what was sent, and nothing of another one', async () => {
    const t = await ready();
    await t.tell('family.MemberJoined', { memberId: 'rafa', kind: 'adult', userId: 'U-rafa' }, { familyid: 'FAMILY-2' });
    await t.at(AT);
    const of = (prefix: string) => [...t.table.items.keys()].filter((key) => key.startsWith(prefix));
    expect(of(`FAMILY#${FAMILY}|SENT#`)).not.toEqual([]);
    const people = of('USER#');
    const erase = createFamilyErasure(t.table, { tables: ['memory'], directoryTable: 'memory' });
    expect(await erase({ type: 'mfp.family.FamilyDeleted.v1', familyid: FAMILY, data: { familyId: FAMILY } })).toBe('erased');
    expect(of('FAMILY#')).toEqual(['FAMILY#FAMILY-2|MEMBER#rafa', `FAMILY#${FAMILY}|DIRECTORY#DELETED`]);
    expect(of('USER#')).toEqual(people);
  });
});

describe('[RN-BKO-ACAO-003] blocked by an operator', () => {
  const user = (t: Awaited<ReturnType<typeof setup>>, name: string, time: string) => t.tell(`family.${name}`, { userId: 'U-guilherme', familyId: FAMILY, memberId: 'guilherme' }, { familyid: 'none', time });

  it('[RF-BKO-ACAO-001] a blocked account gets no reminder and is refused, and only it; the block stays until it is lifted', async () => {
    const t = await ready();
    await t.device('jessica', 'phone-0002');
    await t.remind('r2', AT, ['guilherme', 'jessica']);
    expect(await user(t, 'UserBlocked', '2026-12-24T12:10:00.000Z')).toBe('access');
    await user(t, 'UserUnblocked', '2026-12-24T12:05:00.000Z');
    for (const res of [await t.device('guilherme', 'phone-0003'), await t.run('UpdateReminderPreferences', 'guilherme', { chores: false })]) {
      expect(res.statusCode).toBe(403);
      expect(res.json()).toMatchObject({ code: 'account-blocked' });
    }
    // Leaving the account takes the device out all the same.
    expect((await t.run('UnregisterDevice', 'guilherme', { deviceId: 'tablet-001' })).statusCode).toBe(200);
    expect(await t.at(AT)).toEqual(['nobody', 'sent']);
    expect(t.got()).toEqual(['phone-0002']);
    await user(t, 'UserUnblocked', '2026-12-24T18:31:00.000Z');
    // Blocking ended the sessions: nobody signed in on the phone again, so it stays quiet until then.
    await t.remind('r3', '2026-12-24T19:00:00.000Z', ['guilherme']);
    expect(await t.at('2026-12-24T19:00:00.000Z')).toEqual(['nobody']);
    await t.device('guilherme', 'phone-0001');
    await t.remind('r4', '2026-12-24T19:30:00.000Z', ['guilherme']);
    await t.at('2026-12-24T19:30:00.000Z');
    expect(t.got()).toEqual(['phone-0001', 'phone-0002']);
  });

  it('[RF-BKO-ACAO-002] a blocked family gets none, until it is unblocked', async () => {
    const t = await ready();
    await t.tell('family.FamilyBlocked', { familyId: FAMILY });
    expect((await t.device('jessica', 'phone-0002')).json()).toMatchObject({ code: 'account-blocked' });
    expect(await t.at(AT)).toEqual(['nobody']);
    await t.tell('family.FamilyUnblocked', { familyId: FAMILY });
    expect((await t.accounts.account('U-guilherme')).devices).toEqual([]);
    expect((await t.device('jessica', 'phone-0002')).statusCode).toBe(200);
  });
});

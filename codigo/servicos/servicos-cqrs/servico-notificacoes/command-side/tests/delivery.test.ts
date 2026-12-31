// RNF-DISP-010 and RNF-PRIV-019: at most once on each device, retries, tokens that are no longer good, accounts that leave.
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
    await t.tell('family.FamilyDeleted', { familyId: FAMILY });
    t.set('2026-12-24T12:00:01.000Z');
    await t.tell('family.FamilyDeleted', { familyId: FAMILY });
    expect((await t.reminders.members(FAMILY)).some((m) => m.active)).toBe(false);
  });
});

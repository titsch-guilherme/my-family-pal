import DeviceRegistered from '@mfp/contracts/notifications/events/DeviceRegistered.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { setup } from './helpers.ts';

const events = (t: Awaited<ReturnType<typeof setup>>) => [...t.table.items.values()].filter((i) => i.entity === 'Event').map((i) => i.detail as { type: string; data: unknown });

describe('commands', () => {
  it('RegisterDevice publishes the event of the contract once, without the token, and renewing the token publishes nothing', async () => {
    const t = await setup();
    expect((await t.device('guilherme', 'phone-0001')).json()).toMatchObject({ status: 'completed', aggregateId: 'phone-0001' });
    await t.device('guilherme', 'phone-0001');
    await t.device('guilherme', 'phone-0001', { pushToken: 'renewed' });
    expect(events(t)).toHaveLength(1);
    const [event] = events(t);
    expect(event?.type).toBe('mfp.notifications.DeviceRegistered.v1');
    expect(new Ajv2020({ strict: false }).validate(DeviceRegistered, event?.data)).toBe(true);
    expect(JSON.stringify(event)).not.toContain('token-');
    expect((await t.accounts.account('U-guilherme')).devices[0]?.pushToken).toBe('renewed');
  });

  it('repeats the answer of the same Idempotency-Key, and refuses it with another body', async () => {
    const t = await setup();
    const first = await t.run('UpdateReminderPreferences', 'jessica', { chores: false }, 'key-00000001');
    const again = await t.run('UpdateReminderPreferences', 'jessica', { chores: false }, 'key-00000001');
    expect(again.headers['idempotent-replayed']).toBe('true');
    expect(again.json()).toEqual(first.json());
    expect((await t.accounts.account('U-jessica')).version).toBe(1);
    expect((await t.run('UpdateReminderPreferences', 'jessica', { chores: true }, 'key-00000001')).statusCode).toBe(409);
  });

  it('refuses who is not in the family, an empty change and a field that is not in the contract', async () => {
    const t = await setup();
    expect((await t.device('U-stranger' as never, 'phone-0001')).statusCode).toBe(403);
    expect((await t.run('UpdateReminderPreferences', 'U-stranger', { chores: false })).statusCode).toBe(403);
    expect((await t.run('UpdateReminderPreferences', 'jessica', {})).statusCode).toBe(400);
    expect((await t.device('jessica', 'phone-0001', { platform: 'web' })).statusCode).toBe(400);
    // Who already left the family can still turn off the device.
    expect((await t.run('UnregisterDevice', 'U-stranger', { deviceId: 'phone-0001' })).statusCode).toBe(200);
  });

  it('keeps 20 devices: the oldest one leaves', async () => {
    const t = await setup();
    for (let i = 0; i < 21; i += 1) {
      t.set(new Date(Date.UTC(2026, 11, 24, 12, i)).toISOString());
      await t.device('jessica', `device-${String(i).padStart(3, '0')}`);
    }
    const { devices } = await t.accounts.account('U-jessica');
    expect(devices).toHaveLength(20);
    expect(devices.some((d) => d.deviceId === 'device-000')).toBe(false);
    expect(await t.accounts.ownerOf('device-000')).toBeUndefined();
  });

  it('two changes at the same moment are both kept', async () => {
    const t = await setup();
    t.table.beforeNextWrite = () => t.run('UpdateReminderPreferences', 'jessica', { events: false });
    expect((await t.run('UpdateReminderPreferences', 'jessica', { chores: false })).statusCode).toBe(200);
    expect((await t.accounts.account('U-jessica')).choices).toEqual({ chores: false, events: false, hideDetails: false });
    // The device goes to the last account that asked for it, and is in one only.
    t.table.beforeNextWrite = () => t.device('guilherme', 'phone-0001');
    await t.device('jessica', 'phone-0001');
    expect(await t.accounts.ownerOf('phone-0001')).toBe('U-jessica');
    expect((await t.accounts.account('U-guilherme')).devices).toEqual([]);
  });
});
